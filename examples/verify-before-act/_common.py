"""Shared helpers for the verify-before-act examples."""
from __future__ import annotations

import os

from lastsearch import LastSearch, VerifyResult

MARK = {"verified": "OK      ", "contradicted": "WRONG   ", "partial": "PARTLY  ", "unverifiable": "UNKNOWN "}


def client() -> LastSearch:
    key = os.environ.get("LASTSEARCH_API_KEY")
    if not key:
        raise SystemExit("Set LASTSEARCH_API_KEY (get a free key at https://lastsearch.ai).")
    return LastSearch(api_key=key, base_url=os.environ.get("LASTSEARCH_API_URL", "https://lastsearch.ai/api"))


def run(request: dict) -> VerifyResult:
    """Send one verify request and print each claim with the quote it rests on."""
    with client() as c:
        result = c.verify(request.get("text"), claims=request.get("claims"), sources=request.get("sources"), context=request.get("context"))
    for claim in result.claims:
        print(f"{MARK[claim.verdict]} {claim.claim}")
        print(f"           {claim.reason}")
        if claim.correct_value:
            print(f"           correct value: {claim.correct_value}")
        for src in claim.sources[:2]:
            print(f"           source: {src.url_or_doc_id} ({src.locator}): {src.quote}")
    print(f"\nDecision: {result.decision.upper()}")
    for w in result.warnings:
        print(f"Warning: {w['detail']}")
    print(f"\n{result.disclaimer}")
    return result
