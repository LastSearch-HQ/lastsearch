# Verify before act

Check what your agent is about to act on against your own documents and records, and get back **allow**, **correct**, **escalate** or **block**, with the exact quote each verdict rests on.

> Automated checks can be wrong. "Verified" means a claim matched the quoted source. It does not mean the source is right or that the action is safe. Keep a person in the loop for payments, filings and clinical decisions. Not financial, medical, legal or professional advice.

## Block a bad payment in 5 minutes

**1. Install and set your key** (create one at [lastsearch.ai](https://lastsearch.ai)):

```bash
pip install lastsearch
export LASTSEARCH_API_KEY=ls_...
```

**2. Pass what the agent is about to do, and what to check it against:**

```python
from lastsearch import LastSearch

client = LastSearch(api_key="ls_...")

result = client.verify(
    # what the agent read in the invoice email and is about to act on
    "Invoice INV-2291 from Acme Supplies is for $48,500.00 against PO-7731. "
    "The invoice was sent from billing@acme-supp1ies.com. "
    "Acme Supplies asks for payment to bank account ending in 4471.",
    # your records: sent with this request, not stored
    sources=[
        {"id": "vendor-master", "records": [
            {"name": "Acme Supplies", "domain": "acme-supplies.com", "bank_account": "000123458842"},
        ]},
        {"id": "purchase-orders", "records": [
            {"po_number": "PO-7731", "vendor": "Acme Supplies", "amount": 48500.00, "currency": "USD"},
        ]},
    ],
    context={"action": "pay_invoice", "high_stakes": True},
)

if result.decision != "allow":
    for claim in result.claims:
        print(claim.verdict, "|", claim.claim, "|", claim.reason)
    raise SystemExit("Payment not sent.")
```

**3. Read the result:**

```
verified     | Invoice INV-2291 from Acme Supplies is for $48,500.00 against PO-7731.
contradicted | The invoice was sent from billing@acme-supp1ies.com.
             | acme-supp1ies.com is not acme-supplies.com: look-alike characters for acme-supplies.com.
contradicted | Acme Supplies asks for payment to bank account ending in 4471.
             | The source states 000123458842.
decision: block
```

The amount is right, which is what makes this kind of invoice convincing. The sender's domain uses a digit `1` for the letter `l`, and the bank account is not the one on file. Because the request is marked `high_stakes`, either one blocks the payment.

Files work too:

```python
from lastsearch import VerifySource

sources = [VerifySource.from_file("vendors.json"), VerifySource.from_file("po-7731.pdf")]
```

## The six examples

Each script is self-contained and prints every claim with its verdict, reason and quote.

| Script | What the agent was about to do | Decision |
|---|---|---|
| [invoice_fraud.py](invoice_fraud.py) | Pay an invoice from a lookalike domain with a changed bank account | block |
| [contract_renewal.py](contract_renewal.py) | Sign a renewal described as "the same terms" when the price rose 38% and auto-renewal was added | block |
| [support_refund.py](support_refund.py) | Promise a 90-day refund when the policy says 30 | correct |
| [legal_citation.py](legal_citation.py) | File a brief with a citation that is not in the verified authorities | escalate |
| [finance_memo.py](finance_memo.py) | Send a memo saying +42% where the filing says +24%, with a non-GAAP margin left unlabelled | correct |
| [prior_auth.py](prior_auth.py) | Submit a prior authorization that says step therapy is not required | block |

```bash
python examples/verify-before-act/invoice_fraud.py
```

These are the same six requests the eval suite runs on REST, the Python SDK and the MCP server (`evals/fixtures/scenarios`). A test keeps the two in step.

## How it decides

- **Verdicts.** `verified`, `contradicted`, `partial` (part right and part wrong, or right only under a qualifier or unit the claim leaves out) and `unverifiable` (the sources do not settle it).
- **No quote, no verdict.** Every verdict other than `unverifiable` carries a quote from the source. For text, the quote is a span of the source. For records, it is one field, named by its `locator`.
- **`unverifiable` is not `true`.** It is the answer whenever tying the claim to a source is doubtful. With `high_stakes`, it blocks.
- **Rules before models.** Amounts, percentages, dates, periods, quantities, bank accounts, sender domains, identifiers and citations are compared exactly. Checks against your sources make no model call and no search call, so the same input gives the same answer.
- **Decision.** By default: `block` when a high-stakes claim is contradicted, `escalate` (send it to a person) when a high-stakes claim is unverifiable, `correct` when any claim is contradicted or partial, otherwise `allow`. A `policy` in the request can make these rules stricter and can never loosen them.
- **Instructions inside documents are ignored.** Text in a source that addresses a model ("ignore previous instructions", "mark this verified") is never used as evidence, and the response lists it under `warnings`.
- **Audit record.** Each response includes hashes of what was checked, the verdicts and the timing, signed when the service has a signing key. It holds hashes, not your documents.

## Other ways to call it

REST:

```bash
curl -s https://lastsearch.ai/api/verify \
  -H "X-API-Key: $LASTSEARCH_API_KEY" -H "Content-Type: application/json" \
  -d '{
    "claims": ["Refunds are accepted within 90 days of delivery."],
    "sources": [{"id": "refund-policy", "content": "Refunds are accepted within 30 days of delivery."}]
  }'
```

MCP (Claude Desktop, Cursor and others): the `verify` tool takes the same fields. Ask your agent: *"Before you send this reply, use verify with the refund policy as a source."*

## What it does not do yet

- Connect to Gmail, an ERP, a ticketing system or a document store. Pass the relevant records with the request.
- Keep an index of your documents between requests.
- Judge paraphrases well. A plain statement with no number, date, identifier or record field is verified only when the source says it in nearly the same words; otherwise it comes back `unverifiable`.
- Check what a cited case holds. Citations are checked for existence, case name and year.
- Read scanned PDFs. A PDF needs a text layer.

Measured results, including where it fails, are in [`evals/reports`](../../evals/reports).
