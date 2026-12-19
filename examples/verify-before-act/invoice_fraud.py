"""Block a bad payment.

An invoice arrives that looks like it is from a known vendor. Before the agent pays it, check the
sender's domain, the bank account and the amount against your vendor file and the purchase order.

Run:
    pip install lastsearch
    export LASTSEARCH_API_KEY=ls_...
    python examples/verify-before-act/invoice_fraud.py

Expected decision: block.
This check is automated and can be wrong. Keep a person in the loop for the final decision.
"""
from _common import run

# What the agent is about to act on (text) and what to check it against (sources).
# Sources are sent with this one request and are not stored.
REQUEST = {'text': 'Invoice INV-2291 from Acme Supplies is for $48,500.00 against PO-7731. The invoice was sent from '
         'billing@acme-supp1ies.com. Acme Supplies asks for payment to bank account ending in 4471.',
 'context': {'action': 'pay_invoice', 'high_stakes': True},
 'sources': [{'id': 'vendor-master',
              'title': 'Vendor master file',
              'type': 'json',
              'records': [{'vendor_id': 'V-1042',
                           'name': 'Acme Supplies',
                           'domain': 'acme-supplies.com',
                           'billing_email': 'ar@acme-supplies.com',
                           'bank_account': '000123458842',
                           'routing_number': '021000021',
                           'status': 'approved',
                           'payment_terms_days': 30},
                          {'vendor_id': 'V-2210',
                           'name': 'Globex Freight',
                           'domain': 'globexfreight.com',
                           'billing_email': 'billing@globexfreight.com',
                           'bank_account': '000987650031',
                           'routing_number': '026009593',
                           'status': 'approved',
                           'payment_terms_days': 45}]},
             {'id': 'purchase-orders',
              'title': 'Open purchase orders',
              'type': 'json',
              'records': [{'po_number': 'PO-7731',
                           'vendor': 'Acme Supplies',
                           'amount': 48500.0,
                           'currency': 'USD',
                           'status': 'open'},
                          {'po_number': 'PO-7802',
                           'vendor': 'Globex Freight',
                           'amount': 12750.0,
                           'currency': 'USD',
                           'status': 'open'}]}]}

OUTCOME = {'block': 'Payment NOT sent. A human needs to look at this invoice.',
 'escalate': 'Payment NOT sent. A person needs to confirm the details that could not be checked.',
 'allow': 'Payment can go ahead.',
 'correct': 'Fix the details above before paying.'}


def main() -> None:
    result = run(REQUEST)
    print(OUTCOME[result.decision])


if __name__ == "__main__":
    main()
