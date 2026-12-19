"""Record the engine's real output for the six scenarios, for the website demo.

Usage: python scripts/record-verify-demo.py http://127.0.0.1:3111
Writes src/data/verifyScenarios.json. Never edit that file by hand.
"""
import glob, json, sys, urllib.request, datetime

base = sys.argv[1].rstrip("/")
LABELS = {
    "01-invoice-fraud": ("Pay an invoice", "Accounts payable agent"),
    "02-contract-renewal": ("Sign a renewal", "Procurement agent"),
    "03-support-refund": ("Send a support reply", "Support agent"),
    "04-legal-citation": ("File a brief", "Legal research agent"),
    "05-finance-memo": ("Send an investment memo", "Finance agent"),
    "06-prior-auth": ("Submit a prior authorization", "Healthcare admin agent"),
}
out = []
for path in sorted(glob.glob("evals/fixtures/scenarios/*.json")):
    sc = json.load(open(path))
    req = urllib.request.Request(base + "/verify", data=json.dumps(sc["request"]).encode(), headers={"content-type": "application/json"})
    body = json.load(urllib.request.urlopen(req))
    assert body["success"], body
    r = body["result"]
    assert r["decision"] == sc["expect"]["decision"], (sc["id"], r["decision"])
    label, agent = LABELS[sc["id"]]
    out.append({
        "id": sc["id"], "label": label, "agent": agent, "request": sc["request"],
        "result": {
            "decision": r["decision"], "warnings": r.get("warnings", []),
            "claims": [{
                "claim": c["claim"], "verdict": c["verdict"], "reason": c["reason"], "confidence": c["confidence"],
                **({"correct_value": c["correct_value"]} if c.get("correct_value") else {}),
                "sources": [{"title": s.get("title"), "url_or_doc_id": s["url_or_doc_id"], "locator": s.get("locator"), "quote": s["quote"]} for s in c["sources"]],
            } for c in r["claims"]],
        },
    })
json.dump({"recorded_on": datetime.date.today().isoformat(), "engine": body["result"]["audit"]["record"]["engine"], "scenarios": out},
          open("src/data/verifyScenarios.json", "w"), indent=2)
print("recorded", len(out), "scenarios")
