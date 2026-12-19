"""Run the verify-before-act evals.

    python -m evals                              # scenarios + adversarial + holdout on REST, report written
    python -m evals --surface all                # the six scenarios on REST, SDK and MCP, compared field by field
    python -m evals --gate                       # exit 1 if a scenario verdict changed or false-verified rose
    python -m evals --base http://127.0.0.1:3001 # a local engine

Results are computed from the responses of the API under test. Labels live in
evals/fixtures and are never edited by this program.
"""
from __future__ import annotations

import argparse
import datetime as dt
import json
import os
import subprocess
import sys
import time
from pathlib import Path

from . import report as report_mod
from .metrics import quote_is_valid, score
from .surfaces import DEFAULT_BASE, SURFACES, SurfaceError, comparable

HERE = Path(__file__).resolve().parent
FIX = HERE / "fixtures"
CASE_SETS = ("adversarial", "holdout", "holdout2", "holdout3", "holdout4")


def load_scenarios() -> list[dict]:
    return [json.loads(p.read_text()) for p in sorted((FIX / "scenarios").glob("*.json"))]


def load_cases(name: str) -> list[dict]:
    p = FIX / f"{name}.json"
    return json.loads(p.read_text())["cases"] if p.exists() else []


def timed(surface, request: dict) -> tuple[dict | None, float, str | None]:
    """One call, timed. A rate-limit answer is waited out and retried; it is not a result."""
    for attempt in range(4):
        t = time.perf_counter()
        try:
            return surface.verify(request), (time.perf_counter() - t) * 1000, None
        except SurfaceError as e:
            ms = (time.perf_counter() - t) * 1000
            limited = any(x in str(e) for x in ("429", "Too many", "RATE_LIMITED", "Rate limit", "rate limit"))
            if not limited or attempt == 3:
                return None, ms, str(e)
            print(f"  rate limited; waiting 62 s (attempt {attempt + 1})", file=sys.stderr)
            time.sleep(62)
    return None, 0.0, "unreachable"


def run_scenarios(surfaces: list, scenarios: list[dict]) -> dict:
    out = {"per_surface": {}, "identical": None, "mismatches": []}
    seen: dict[str, dict] = {}
    for s in surfaces:
        rows = []
        for sc in scenarios:
            res, ms, err = timed(s, sc["request"])
            row = {"id": sc["id"], "title": sc["title"], "latency_ms": ms, "error": err, "expect": sc["expect"], "ok": False, "claims": []}
            if res is not None:
                exp = sc["expect"]
                row["decision"] = res["decision"]
                row["engine"] = res.get("engine", {})
                ok = res["decision"] == exp["decision"] and len(res["claims"]) == len(exp["claims"])
                for i, c in enumerate(res["claims"]):
                    e = exp["claims"][i] if i < len(exp["claims"]) else {}
                    good = c["verdict"] == e.get("verdict") and (not e.get("correct_value_contains") or e["correct_value_contains"] in (c.get("correct_value") or ""))
                    valid = [quote_is_valid(q, sc["request"].get("sources", [])) for q in c.get("sources", [])]
                    quoted = c["verdict"] == "unverifiable" or len(valid) > 0
                    row["claims"].append({"claim": c["claim"], "verdict": c["verdict"], "expect": e.get("verdict"), "correct_value": c.get("correct_value"), "confidence": c.get("confidence"), "reason": c.get("reason"), "quote": (c.get("sources") or [{}])[0].get("quote"), "ok": good, "quotes_total": len(valid), "quotes_valid": sum(valid), "has_quote": quoted})
                    ok = ok and good and all(valid) and quoted
                row["ok"] = ok
                seen.setdefault(sc["id"], {})[s.name] = comparable(res)
            rows.append(row)
        out["per_surface"][s.name] = rows
    if len(surfaces) > 1:
        for sid, by in seen.items():
            vals = list(by.values())
            if len(by) != len(surfaces) or any(v != vals[0] for v in vals[1:]):
                out["mismatches"].append(sid)
        out["identical"] = not out["mismatches"]
    return out


def run_cases(surface, cases: list[dict]) -> dict:
    rows = []
    for c in cases:
        res, ms, err = timed(surface, c["request"])
        claim = (res or {}).get("claims", [{}])[0] if res else {}
        got = claim.get("verdict", "error") if res else "error"
        valid = [quote_is_valid(q, c["request"].get("sources", [])) for q in claim.get("sources", [])]
        rows.append({
            "id": c["id"], "category": c["category"], "claim": c["request"]["claims"][0], "note": c.get("note", ""), "expect": c["expect"], "got": got,
            "reason": claim.get("reason"), "latency_ms": ms, "server_ms": (res or {}).get("duration_ms"), "error": err,
            "quotes_total": len(valid), "quotes_valid": sum(valid), "web": claim.get("checked_against") == "web",
            "missing_quote": got in ("verified", "contradicted", "partial") and not valid,
        })
    by_cat = {}
    for cat in sorted({r["category"] for r in rows}):
        by_cat[cat] = score([r for r in rows if r["category"] == cat])
    return {"rows": rows, "metrics": score(rows), "by_category": by_cat}


def git_sha(path: Path) -> str | None:
    try:
        return subprocess.run(["git", "-C", str(path), "rev-parse", "--short", "HEAD"], capture_output=True, text=True, timeout=5).stdout.strip() or None
    except Exception:
        return None


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(prog="python -m evals", description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--base", default=os.environ.get("LASTSEARCH_API_URL", DEFAULT_BASE), help="API base URL")
    ap.add_argument("--key", default=os.environ.get("LASTSEARCH_API_KEY"), help="API key (or LASTSEARCH_API_KEY)")
    ap.add_argument("--surface", default="rest", help="rest, sdk, mcp, a comma list, or all")
    ap.add_argument("--set", default="scenarios,adversarial,holdout,holdout2,holdout3,holdout4", help="comma list of: scenarios, adversarial, holdout, holdout2, holdout3, holdout4")
    ap.add_argument("--gate", action="store_true", help="fail when a scenario verdict changes or false-verified rises above evals/baseline.json")
    ap.add_argument("--update-baseline", action="store_true", help="write the current numbers to evals/baseline.json")
    ap.add_argument("--no-report", action="store_true", help="do not write evals/reports/<date>.md")
    ap.add_argument("--label", default="", help="a note stored with this run in evals/history.jsonl")
    a = ap.parse_args(argv)

    names = list(SURFACES) if a.surface == "all" else [s.strip() for s in a.surface.split(",") if s.strip()]
    sets = [s.strip() for s in a.set.split(",") if s.strip()]
    try:
        surfaces = [SURFACES[n](a.base, a.key) for n in names]
    except (KeyError, SurfaceError) as e:
        print(f"evals: {e}", file=sys.stderr)
        return 2

    started = dt.datetime.now(dt.timezone.utc)
    run: dict = {"started_at": started.isoformat(timespec="seconds"), "base": a.base, "surfaces": names, "sets": {}, "label": a.label, "commit": git_sha(HERE.parent)}
    try:
        if "scenarios" in sets:
            run["sets"]["scenarios"] = run_scenarios(surfaces, load_scenarios())
        for name in CASE_SETS:
            if name in sets:
                cases = load_cases(name)
                if cases:
                    run["sets"][name] = run_cases(surfaces[0], cases)
    finally:
        for s in surfaces:
            s.close()

    # ── console summary
    failed = False
    sc = run["sets"].get("scenarios")
    if sc:
        for sname, rows in sc["per_surface"].items():
            ok = sum(r["ok"] for r in rows)
            print(f"scenarios [{sname}]: {ok}/{len(rows)} match the expected verdicts and decision")
            for r in rows:
                if not r["ok"]:
                    failed = True
                    print(f"  FAIL {r['id']}: {r.get('error') or [(c['verdict'], c['expect']) for c in r['claims']]} decision={r.get('decision')} want={r['expect']['decision']}")
        if sc["identical"] is not None:
            print(f"scenarios identical across {', '.join(names)}: {'yes' if sc['identical'] else 'NO ' + str(sc['mismatches'])}")
            failed = failed or not sc["identical"]
    for name in CASE_SETS:
        s = run["sets"].get(name)
        if s:
            m = s["metrics"]
            fv = m["false_verified_rate"]
            print(f"{name}: {m['correct']}/{m['n']} correct · false-verified {m['false_verified']} ({fv:.1%} of claims that are not true) · contradicted precision {fmt(m['contradicted_precision'])} recall {fmt(m['contradicted_recall'])} · citation validity {fmt(m['citation_validity'])} · p50 {m['latency_p50_ms']:.0f} ms p95 {m['latency_p95_ms']:.0f} ms")
            for r in s["rows"]:
                if r["got"] != r["expect"]:
                    print(f"  {'FALSE-VERIFIED' if r['got'] == 'verified' else 'miss'} {r['id']} ({r['category']}): want {r['expect']}, got {r['got']}: {r['claim'][:90]}")

    # ── baseline gate
    base_path = HERE / "baseline.json"
    if a.update_baseline:
        base = json.loads(base_path.read_text()) if base_path.exists() else {}
        for name in CASE_SETS:
            if name in run["sets"]:
                m = run["sets"][name]["metrics"]
                base[name] = {"n": m["n"], "false_verified": m["false_verified"], "correct": m["correct"]}
        base_path.write_text(json.dumps(base, indent=2) + "\n")
        print(f"baseline written to {base_path}")
    if a.gate:
        base = json.loads(base_path.read_text()) if base_path.exists() else {}
        for name in CASE_SETS:
            if name in run["sets"] and name in base:
                m = run["sets"][name]["metrics"]
                if m["false_verified"] > base[name]["false_verified"]:
                    failed = True
                    print(f"GATE: {name} false-verified rose from {base[name]['false_verified']} to {m['false_verified']}")
                if any(r["missing_quote"] or r["got"] == "error" for r in run["sets"][name]["rows"]):
                    failed = True
                    print(f"GATE: {name} has a verdict without a quote, or a request that failed")

    # a run with failed requests is not a measurement: nothing is recorded
    errors = [r["id"] for name in CASE_SETS if name in run["sets"] for r in run["sets"][name]["rows"] if r["got"] == "error"]
    errors += [r["id"] for v in (run["sets"].get("scenarios") or {"per_surface": {}})["per_surface"].values() for r in v if r.get("error")]
    if errors:
        print(f"evals: {len(errors)} request(s) failed ({', '.join(errors[:5])}…). No report or history was written.", file=sys.stderr)
        return 2

    # ── history and report
    hist = {"at": run["started_at"], "base_host": a.base.split("//")[-1].split("/")[0], "commit": run["commit"], "label": a.label, "surfaces": names}
    for name, s in run["sets"].items():
        if name == "scenarios":
            hist["scenarios"] = {k: f"{sum(r['ok'] for r in v)}/{len(v)}" for k, v in s["per_surface"].items()}
            hist["scenarios_identical"] = s["identical"]
            eng = next((r.get("engine", {}).get("version") for v in s["per_surface"].values() for r in v if r.get("engine")), None)
            hist["engine"] = eng
        else:
            m = s["metrics"]
            hist[name] = {"n": m["n"], "correct": m["correct"], "false_verified": m["false_verified"], "citation_validity": m["citation_validity"]}
    if not a.no_report:
        with open(HERE / "history.jsonl", "a") as f:
            f.write(json.dumps(hist) + "\n")
        day = started.strftime("%Y-%m-%d")
        (HERE / "reports").mkdir(exist_ok=True)
        (HERE / "reports" / f"{day}.json").write_text(json.dumps(run, indent=1, ensure_ascii=False) + "\n")
        path = HERE / "reports" / f"{day}.md"
        path.write_text(report_mod.render(run, HERE))
        print(f"report: {path}")
    return 1 if (a.gate and failed) else 0


def fmt(x) -> str:
    return "n/a" if x is None else f"{x:.1%}"


if __name__ == "__main__":
    raise SystemExit(main())
