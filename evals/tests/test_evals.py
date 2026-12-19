"""Offline checks of the eval kit itself: fixtures are well formed, examples match the fixtures, metrics add up."""
import importlib.util
import json
from pathlib import Path

from evals.metrics import quote_is_valid, score
from evals.public import parse_judge

ROOT = Path(__file__).resolve().parents[2]
FIX = ROOT / "evals" / "fixtures"
VERDICTS = {"verified", "contradicted", "partial", "unverifiable"}


def test_six_scenarios_are_well_formed():
    files = sorted((FIX / "scenarios").glob("*.json"))
    assert len(files) == 6
    for f in files:
        s = json.loads(f.read_text())
        assert s["expect"]["decision"] in {"allow", "correct", "escalate", "block"}
        assert s["expect"]["claims"] and all(c["verdict"] in VERDICTS for c in s["expect"]["claims"])
        assert s["request"]["sources"] and (s["request"].get("text") or s["request"].get("claims"))


def test_case_sets_have_the_promised_size_and_valid_labels():
    total = 0
    for name, minimum in (("adversarial", 50), ("holdout", 40), ("holdout2", 40), ("holdout3", 40), ("holdout4", 40)):
        cases = json.loads((FIX / f"{name}.json").read_text())["cases"]
        assert len(cases) >= minimum
        assert len({c["id"] for c in cases}) == len(cases)
        assert all(c["expect"] in VERDICTS and len(c["request"]["claims"]) == 1 for c in cases)
        total += len(cases)
    adversarial = json.loads((FIX / "adversarial.json").read_text())["cases"]
    assert {"lookalike domain", "amount", "unit or currency", "date", "partly true", "no source", "prompt injection"} <= {c["category"] for c in adversarial}
    assert total >= 300


def test_public_claim_set_has_200_labelled_claims():
    cases = json.loads((FIX / "public_claims.json").read_text())["cases"]
    assert len(cases) >= 200
    assert {c["expect"] for c in cases} == {"verified", "contradicted", "unverifiable"}
    assert len({c["claim"] for c in cases}) == len(cases)


def test_examples_send_exactly_the_scenario_requests():
    names = {"01-invoice-fraud": "invoice_fraud", "02-contract-renewal": "contract_renewal", "03-support-refund": "support_refund", "04-legal-citation": "legal_citation", "05-finance-memo": "finance_memo", "06-prior-auth": "prior_auth"}
    import sys
    sys.path.insert(0, str(ROOT / "examples" / "verify-before-act"))
    sys.modules.setdefault("_common", type(sys)("_common")).run = lambda request: None  # the examples import run(); no network here
    for fixture, module in names.items():
        spec = importlib.util.spec_from_file_location(module, ROOT / "examples" / "verify-before-act" / f"{module}.py")
        mod = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(mod)
        want = json.loads((FIX / "scenarios" / f"{fixture}.json").read_text())
        assert mod.REQUEST == want["request"], module
        assert set(mod.OUTCOME) == {"allow", "correct", "escalate", "block"}


def test_score_counts_false_verified_over_claims_that_are_not_true():
    rows = [
        {"expect": "verified", "got": "verified", "latency_ms": 1},
        {"expect": "contradicted", "got": "contradicted", "latency_ms": 2},
        {"expect": "contradicted", "got": "verified", "latency_ms": 3},
        {"expect": "unverifiable", "got": "unverifiable", "latency_ms": 4},
        {"expect": "partial", "got": "unverifiable", "latency_ms": 5},
    ]
    m = score(rows)
    assert m["correct"] == 3 and m["false_verified"] == 1
    assert m["false_verified_rate"] == 1 / 4
    assert m["contradicted_precision"] == 1.0 and m["contradicted_recall"] == 0.5
    assert m["abstained_on_decidable"] == 1


def test_quote_validity_checks_text_and_record_fields():
    sources = [{"id": "p", "content": "Refunds are accepted within 30 days of delivery."}, {"id": "v", "records": [{"name": "Acme", "amount": 48500.0}]}]
    assert quote_is_valid({"url_or_doc_id": "p", "quote": "accepted within 30 days", "quote_kind": "verbatim"}, sources)
    assert not quote_is_valid({"url_or_doc_id": "p", "quote": "accepted within 90 days", "quote_kind": "verbatim"}, sources)
    assert quote_is_valid({"url_or_doc_id": "v", "quote": '"amount": 48500', "locator": "$[0].amount", "quote_kind": "field"}, sources)
    assert not quote_is_valid({"url_or_doc_id": "v", "quote": '"amount": 4850', "locator": "$[0].amount", "quote_kind": "field"}, sources)
    assert not quote_is_valid({"url_or_doc_id": "missing", "quote": "x", "quote_kind": "verbatim"}, sources)


def test_judge_reply_parsing_abstains_on_anything_unreadable():
    assert parse_judge('```json\n{"verdict": "contradicted", "quote": "q", "url": "u"}\n```') == {"verdict": "contradicted", "quote": "q", "url": "u"}
    assert parse_judge("I think it is true")["verdict"] == "unverifiable"
    assert parse_judge('{"verdict": "maybe"}')["verdict"] == "unverifiable"
