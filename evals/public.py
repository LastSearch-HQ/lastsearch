"""Public fact set: web verification by LastSearch against plain search + LLM baselines.

    python -m evals.public --systems lastsearch                 # needs LASTSEARCH_API_KEY and a deployed /verify
    python -m evals.public --systems lastsearch,tavily,exa       # baselines need TAVILY_API_KEY / EXA_API_KEY and OPENROUTER_API_KEY
    python -m evals.public --limit 40                            # a cheaper smoke run

Every system gets the same 228 claims (evals/fixtures/public_claims.json) and must answer
verified, contradicted or unverifiable, with a quote and a URL for anything but unverifiable.
Each run costs money on the providers' side. Results are written to evals/reports/public-<date>.json
and picked up by the next `python -m evals` report. Nothing is written if any request fails.

Baselines: search for the claim, hand the top results to a model, ask for a verdict with a verbatim
quote. That is the usual "search + LLM" pattern, with no further checks.
"""
from __future__ import annotations

import argparse
import datetime as dt
import json
import os
import re
import sys
import time
import urllib.error
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from .metrics import score

HERE = Path(__file__).resolve().parent
JUDGE_MODEL = os.environ.get("EVAL_JUDGE_MODEL", "google/gemini-2.5-flash")
JUDGE_PROMPT = """You are checking one claim against search results.

Claim: {claim}

Search results:
{results}

Answer with JSON only: {{"verdict": "verified" | "contradicted" | "unverifiable", "quote": "<a sentence copied word for word from one result, or empty>", "url": "<the URL of that result, or empty>"}}
- "verified": a result states the claim.
- "contradicted": a result states something that makes the claim false.
- "unverifiable": the results do not settle it. Do not use your own knowledge."""


def http_json(url: str, body: dict | None = None, headers: dict | None = None, timeout: int = 120) -> dict:
    req = urllib.request.Request(url, data=json.dumps(body).encode() if body is not None else None, headers={"content-type": "application/json", "user-agent": "lastsearch-evals", **(headers or {})})
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return json.load(r)


def norm(s: str) -> str:
    return re.sub(r"\s+", " ", s.lower().replace("’", "'").replace("“", '"').replace("”", '"')).strip()


def parse_judge(text: str) -> dict:
    """Pull the JSON object out of a model reply; anything unreadable is an abstention."""
    m = re.search(r"\{.*\}", text, flags=re.S)
    try:
        d = json.loads(m.group(0)) if m else {}
    except ValueError:
        d = {}
    v = d.get("verdict")
    return {"verdict": v if v in ("verified", "contradicted", "unverifiable") else "unverifiable", "quote": str(d.get("quote") or ""), "url": str(d.get("url") or "")}


class LastSearchWeb:
    name = "LastSearch /verify (web)"

    def __init__(self) -> None:
        self.base = os.environ.get("LASTSEARCH_API_URL", "https://lastsearch.ai/api").rstrip("/")
        self.key = os.environ["LASTSEARCH_API_KEY"]

    def check(self, claim: str) -> dict:
        res = http_json(f"{self.base}/verify", {"claims": [claim], "web": True}, {"x-api-key": self.key}, timeout=300)
        if not res.get("success"):
            raise RuntimeError(res.get("error", "request failed"))
        c = res["result"]["claims"][0]
        src = (c.get("sources") or [{}])[0]
        return {"verdict": c["verdict"] if c["verdict"] != "partial" else "contradicted", "quote": src.get("quote", ""), "url": src.get("url_or_doc_id", ""), "evidence_text": None, "cost": None}


class SearchPlusLlm:
    def __init__(self) -> None:
        self.or_key = os.environ["OPENROUTER_API_KEY"]

    def search(self, claim: str) -> list[dict]:  # [{"url", "title", "text"}]
        raise NotImplementedError

    def check(self, claim: str) -> dict:
        results = self.search(claim)[:5]
        listing = "\n\n".join(f"[{i + 1}] {r['url']}\n{r['title']}\n{r['text'][:1500]}" for i, r in enumerate(results)) or "(no results)"
        out = http_json(
            "https://openrouter.ai/api/v1/chat/completions",
            {"model": JUDGE_MODEL, "temperature": 0, "usage": {"include": True}, "messages": [{"role": "user", "content": JUDGE_PROMPT.format(claim=claim, results=listing)}]},
            {"authorization": f"Bearer {self.or_key}"},
        )
        verdict = parse_judge(out["choices"][0]["message"]["content"] or "")
        text = next((r["text"] for r in results if r["url"] == verdict["url"]), " ".join(r["text"] for r in results))
        return {**verdict, "evidence_text": text, "cost": (out.get("usage") or {}).get("cost")}


class TavilyLlm(SearchPlusLlm):
    name = f"Tavily search + {JUDGE_MODEL}"

    def __init__(self) -> None:
        super().__init__()
        self.key = os.environ["TAVILY_API_KEY"]

    def search(self, claim: str) -> list[dict]:
        r = http_json("https://api.tavily.com/search", {"query": claim, "max_results": 5, "search_depth": "basic"}, {"authorization": f"Bearer {self.key}"})
        return [{"url": x.get("url", ""), "title": x.get("title", ""), "text": x.get("content", "")} for x in r.get("results", [])]


class ExaLlm(SearchPlusLlm):
    name = f"Exa search + {JUDGE_MODEL}"

    def __init__(self) -> None:
        super().__init__()
        self.key = os.environ["EXA_API_KEY"]

    def search(self, claim: str) -> list[dict]:
        r = http_json("https://api.exa.ai/search", {"query": claim, "numResults": 5, "contents": {"text": {"maxCharacters": 1500}}}, {"x-api-key": self.key})
        return [{"url": x.get("url", ""), "title": x.get("title") or "", "text": x.get("text") or ""} for x in r.get("results", [])]


SYSTEMS = {"lastsearch": LastSearchWeb, "tavily": TavilyLlm, "exa": ExaLlm}


def quote_valid(answer: dict) -> bool | None:
    """Is the quote really at its source? For baselines: in the text the search returned. For LastSearch: on the live page. None = could not be checked."""
    if answer["verdict"] == "unverifiable":
        return None
    q = norm(answer.get("quote", ""))
    if len(q) < 12:
        return False
    if answer.get("evidence_text") is not None:
        return q in norm(answer["evidence_text"])
    try:
        req = urllib.request.Request(answer["url"], headers={"user-agent": "Mozilla/5.0 (compatible; lastsearch-evals)"})
        with urllib.request.urlopen(req, timeout=15) as r:
            page = re.sub(r"<[^>]+>", " ", r.read(2_000_000).decode("utf-8", errors="replace"))
    except Exception:
        return None
    return q in norm(page)


def run_system(system, cases: list[dict], workers: int) -> dict:
    def one(case: dict) -> dict:
        t = time.perf_counter()
        for attempt in range(3):
            try:
                ans = system.check(case["claim"])
                break
            except urllib.error.HTTPError as e:
                if e.code == 429 and attempt < 2:
                    time.sleep(62)
                    continue
                return {"id": case["id"], "expect": case["expect"], "got": "error", "error": f"HTTP {e.code}", "latency_ms": None}
            except Exception as e:  # noqa: BLE001
                return {"id": case["id"], "expect": case["expect"], "got": "error", "error": str(e)[:200], "latency_ms": None}
        ms = (time.perf_counter() - t) * 1000
        valid = quote_valid(ans)
        return {"id": case["id"], "claim": case["claim"], "expect": case["expect"], "got": ans["verdict"], "latency_ms": ms, "quote": ans.get("quote"), "url": ans.get("url"),
                "quotes_total": 0 if valid is None else 1, "quotes_valid": 1 if valid else 0, "cost": ans.get("cost")}

    with ThreadPoolExecutor(max_workers=workers) as pool:
        rows = list(pool.map(one, cases))
    return {"rows": rows}


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(prog="python -m evals.public", description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--systems", default="lastsearch", help="comma list of: lastsearch, tavily, exa")
    ap.add_argument("--limit", type=int, default=0, help="only the first N claims (0 = all)")
    ap.add_argument("--workers", type=int, default=4)
    a = ap.parse_args(argv)
    cases = json.loads((HERE / "fixtures" / "public_claims.json").read_text())["cases"]
    if a.limit:
        cases = cases[: a.limit]
    out: dict = {"at": dt.datetime.now(dt.timezone.utc).isoformat(timespec="seconds"), "n": len(cases), "judge_model": JUDGE_MODEL, "systems": {}, "rows": {}}
    for key in [s.strip() for s in a.systems.split(",") if s.strip()]:
        try:
            system = SYSTEMS[key]()
        except KeyError as e:
            print(f"evals.public: {key}: missing {e}", file=sys.stderr)
            return 2
        print(f"running {system.name} on {len(cases)} claims…", file=sys.stderr)
        res = run_system(system, cases, a.workers)
        errors = [r for r in res["rows"] if r["got"] == "error"]
        if errors:
            print(f"evals.public: {len(errors)} request(s) failed for {system.name} (first: {errors[0].get('error')}). Nothing was written.", file=sys.stderr)
            return 2
        m = score(res["rows"])
        costs = [r["cost"] for r in res["rows"] if isinstance(r.get("cost"), (int, float))]
        m["cost_per_claim"] = f"${sum(costs) / len(costs):.5f} (model only; search not included)" if costs else "not measured"
        out["systems"][system.name] = m
        out["rows"][system.name] = res["rows"]
        print(f"  {m['correct']}/{m['n']} correct · false-verified {m['false_verified']} · citation validity {m['citation_validity']}", file=sys.stderr)
    out["note"] = "Baselines use the same judge model for every search provider. Citation validity for baselines is checked against the text the search returned; for LastSearch it is checked on the live page, and pages that could not be fetched are left out."
    day = out["at"][:10]
    (HERE / "reports").mkdir(exist_ok=True)
    (HERE / "reports" / f"public-{day}.json").write_text(json.dumps(out, indent=1, ensure_ascii=False) + "\n")
    (HERE / "reports" / "public-latest.json").write_text(json.dumps({k: v for k, v in out.items() if k != "rows"}, indent=1) + "\n")
    print(f"written: evals/reports/public-{day}.json", file=sys.stderr)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
