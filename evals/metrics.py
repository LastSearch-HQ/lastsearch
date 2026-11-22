"""Metrics for verify results. Everything here is computed from recorded runs; nothing is typed in by hand."""
from __future__ import annotations

import json
from collections import Counter

VERDICTS = ["verified", "contradicted", "partial", "unverifiable"]


def percentile(values: list[float], p: float) -> float | None:
    if not values:
        return None
    s = sorted(values)
    k = (len(s) - 1) * p
    lo, hi = int(k), min(int(k) + 1, len(s) - 1)
    return s[lo] + (s[hi] - s[lo]) * (k - lo)


def _resolve(records, locator: str):
    """Follow a locator such as $[0].amount into JSON records."""
    cur = records
    for part in __import__("re").findall(r"\[(\d+)\]|\.([^.\[]+)", locator.lstrip("$")):
        idx, key = part
        cur = cur[int(idx)] if idx else cur[key]
    return cur


def quote_is_valid(source_ref: dict, sources: list[dict]) -> bool:
    """Does the quote really appear in the source it names?

    verbatim: the quote is a substring of the source text.
    field:    the locator resolves in the source's records and the quoted value is that field's value.
    """
    src = next((s for s in sources if s.get("id") == source_ref.get("url_or_doc_id")), None)
    if src is None:
        return False
    quote = source_ref.get("quote", "")
    if source_ref.get("quote_kind") == "field":
        records = src.get("records")
        if records is None and src.get("content"):
            try:
                records = json.loads(src["content"])
            except ValueError:
                return False
        try:
            value = _resolve(records, source_ref.get("locator", ""))
        except (KeyError, IndexError, TypeError, ValueError):
            return False
        key = source_ref.get("locator", "").rsplit(".", 1)[-1]
        prefix = f"{json.dumps(key)}: "
        if not quote.startswith(prefix):
            return False
        try:
            # compare as values, so 48500 and 48500.0 are the same number
            return json.loads(quote[len(prefix):]) == value
        except ValueError:
            return False
    return bool(quote) and quote in (src.get("content") or "")


def score(rows: list[dict]) -> dict:
    """rows: one per judged claim with keys expect, got, latency_ms, quotes_total, quotes_valid."""
    n = len(rows)
    conf = Counter((r["expect"], r["got"]) for r in rows)
    correct = sum(v for (e, g), v in conf.items() if e == g)
    pred_contra = sum(v for (e, g), v in conf.items() if g == "contradicted")
    true_contra = sum(v for (e, g), v in conf.items() if e == "contradicted")
    tp_contra = conf[("contradicted", "contradicted")]
    not_verified_truth = sum(v for (e, g), v in conf.items() if e != "verified")
    false_verified = sum(v for (e, g), v in conf.items() if g == "verified" and e != "verified")
    pred_verified = sum(v for (e, g), v in conf.items() if g == "verified")
    decidable = sum(v for (e, g), v in conf.items() if e != "unverifiable")
    abstained = sum(v for (e, g), v in conf.items() if g == "unverifiable" and e != "unverifiable")
    q_total = sum(r.get("quotes_total", 0) for r in rows)
    q_valid = sum(r.get("quotes_valid", 0) for r in rows)
    lat = [r["latency_ms"] for r in rows if r.get("latency_ms") is not None]
    return {
        "n": n,
        "correct": correct,
        "accuracy": correct / n if n else None,
        "confusion": {f"{e} -> {g}": v for (e, g), v in sorted(conf.items())},
        "contradicted_precision": tp_contra / pred_contra if pred_contra else None,
        "contradicted_recall": tp_contra / true_contra if true_contra else None,
        "false_verified": false_verified,
        "false_verified_rate": false_verified / not_verified_truth if not_verified_truth else None,
        "false_verified_share_of_verified": false_verified / pred_verified if pred_verified else None,
        "unverifiable_rate": sum(v for (e, g), v in conf.items() if g == "unverifiable") / n if n else None,
        "abstained_on_decidable": abstained,
        "abstained_on_decidable_rate": abstained / decidable if decidable else None,
        "quotes_total": q_total,
        "quotes_valid": q_valid,
        "citation_validity": q_valid / q_total if q_total else None,
        "latency_p50_ms": percentile(lat, 0.5),
        "latency_p95_ms": percentile(lat, 0.95),
    }
