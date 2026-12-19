"""Tests for LastSearch.verify (no network: the HTTP layer is replaced)."""

import base64
import json

import httpx
import pytest

from lastsearch import VERIFY_DISCLAIMER, AsyncLastSearch, LastSearch, VerifyResult, VerifySource

RESULT = {
    "decision": "block",
    "decision_reasons": [{"claim_id": "c1", "verdict": "contradicted", "rule": "high-stakes claim is contradicted"}],
    "corrections": [{"claim_id": "c1", "claim": "Refunds within 90 days.", "correct_value": "30 days", "reason": "90 days: The source states 30 days."}],
    "claims": [
        {
            "id": "c1",
            "claim": "Refunds within 90 days.",
            "verdict": "contradicted",
            "correct_value": "30 days",
            "sources": [{"title": "Refund policy", "url_or_doc_id": "policy", "quote": "Refunds are accepted within 30 days of delivery.", "retrieved_at": "2026-01-01T00:00:00.000Z", "locator": "line 1", "quote_kind": "verbatim"}],
            "confidence": 0.82,
            "reason": "90 days: The source states 30 days.",
            "high_stakes": True,
            "checks": [{"kind": "period", "claim_value": "90 days", "outcome": "contradicted", "detail": "The source states 30 days.", "correct_value": "30 days", "confidence": 0.82}],
            "checked_against": "sources",
        }
    ],
    "summary": {"claims": 1, "verified": 0, "contradicted": 1, "partial": 0, "unverifiable": 0},
    "policy": {"high_stakes": {"block_on": ["contradicted"], "escalate_on": ["unverifiable"]}, "default": {"block_on": [], "escalate_on": []}, "correct_on": ["contradicted", "partial"], "min_confidence": 0, "high_stakes_actions": []},
    "warnings": [],
    "audit": {"record": {"id": "a1"}, "canonical": "{}", "hash": "0" * 64, "hash_algorithm": "sha256", "signature": None, "signed": False, "algorithm": "ed25519", "key_id": None},
    "engine": {"version": "verify-1", "checks": ["typed values"]},
    "duration_ms": 3,
}


def _client(seen: list) -> LastSearch:
    def handler(request: httpx.Request) -> httpx.Response:
        seen.append((request.url.path, json.loads(request.content)))
        return httpx.Response(200, json={"success": True, "result": RESULT, "disclaimer": "x"})

    c = LastSearch(api_key="ls_test")
    c._client = httpx.Client(base_url="https://lastsearch.ai/api", transport=httpx.MockTransport(handler))
    return c


def test_verify_posts_the_request_and_parses_the_result():
    seen: list = []
    with _client(seen) as c:
        r = c.verify(
            "Refunds within 90 days.",
            sources=[{"id": "policy", "content": "Refunds are accepted within 30 days of delivery."}],
            context={"high_stakes": True},
        )
    path, body = seen[0]
    assert path.endswith("/verify")
    assert body == {"text": "Refunds within 90 days.", "sources": [{"id": "policy", "content": "Refunds are accepted within 30 days of delivery."}], "context": {"high_stakes": True}}
    assert isinstance(r, VerifyResult)
    assert r.decision == "block" and r.allowed is False
    assert r.claims[0].verdict == "contradicted"
    assert r.claims[0].correct_value == "30 days"
    assert r.claims[0].sources[0].quote == "Refunds are accepted within 30 days of delivery."
    assert r.audit is not None and len(r.audit.hash) == 64
    assert r.disclaimer == VERIFY_DISCLAIMER and "does not mean the source is right" in r.disclaimer


def test_verify_sends_only_what_was_given():
    seen: list = []
    with _client(seen) as c:
        c.verify(claims=["The fee is $5."], web=False, policy={"min_confidence": 0.9}, depth="thorough")
    assert seen[0][1] == {"claims": ["The fee is $5."], "web": False, "policy": {"min_confidence": 0.9}, "depth": "thorough"}


def test_verify_needs_text_or_claims():
    with LastSearch(api_key="ls_test") as c:
        with pytest.raises(ValueError):
            c.verify()
        with pytest.raises(ValueError):
            c.verify("   ")


def test_verify_source_objects_are_serialised_without_empty_fields():
    seen: list = []
    with _client(seen) as c:
        c.verify(claims=["x is 5"], sources=[VerifySource(id="v", type="json", records=[{"name": "Acme"}])])
    assert seen[0][1]["sources"] == [{"id": "v", "type": "json", "records": [{"name": "Acme"}]}]


def test_verify_source_from_file(tmp_path):
    (tmp_path / "vendors.json").write_text('[{"name": "Acme Supplies", "domain": "acme-supplies.com"}]')
    (tmp_path / "policy.md").write_text("# Refunds\n\nRefunds are accepted within 30 days.")
    (tmp_path / "prices.csv").write_text("sku,price\nA,5\n")
    (tmp_path / "contract.pdf").write_bytes(b"%PDF-1.4 fake")
    j = VerifySource.from_file(str(tmp_path / "vendors.json"))
    assert j.type == "json" and j.records == [{"name": "Acme Supplies", "domain": "acme-supplies.com"}] and j.id == "vendors.json"
    assert VerifySource.from_file(str(tmp_path / "policy.md")).type == "markdown"
    assert VerifySource.from_file(str(tmp_path / "prices.csv"), id="prices").id == "prices"
    p = VerifySource.from_file(str(tmp_path / "contract.pdf"))
    assert p.type == "pdf" and base64.b64decode(p.content_base64) == b"%PDF-1.4 fake" and p.content is None


def test_async_verify():
    import asyncio

    seen: list = []

    def handler(request: httpx.Request) -> httpx.Response:
        seen.append(json.loads(request.content))
        return httpx.Response(200, json={"success": True, "result": RESULT})

    async def run() -> VerifyResult:
        c = AsyncLastSearch(api_key="ls_test")
        c._client = httpx.AsyncClient(base_url="https://lastsearch.ai/api", transport=httpx.MockTransport(handler))
        try:
            return await c.verify(claims=["Refunds within 90 days."], sources=[{"id": "policy", "content": "x"}])
        finally:
            await c.close()

    r = asyncio.run(run())
    assert seen[0]["claims"] == ["Refunds within 90 days."]
    assert r.decision == "block" and r.disclaimer == VERIFY_DISCLAIMER
