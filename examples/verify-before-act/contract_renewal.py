"""Catch a renewal that is not "the same terms".

The agent is about to sign a renewal it describes as unchanged. Compare the renewal quote with the
current contract first.

Run:
    pip install lastsearch
    export LASTSEARCH_API_KEY=ls_...
    python examples/verify-before-act/contract_renewal.py

Expected decision: block.
This check is automated and can be wrong. Keep a person in the loop for the final decision.
"""
from _common import run

# What the agent is about to act on (text) and what to check it against (sources).
# Sources are sent with this one request and are not stored.
REQUEST = {'text': 'The renewal quote is on the same terms as last year. The annual subscription fee is $120,000.',
 'context': {'action': 'sign_renewal', 'high_stakes': True},
 'sources': [{'id': 'contract-2025',
              'title': 'Current contract (2025)',
              'type': 'text',
              'content': 'Master Services Agreement between Northwind Logistics and Brightline Software.\n'
                         'Annual subscription fee: $120,000.\n'
                         'Initial term: 12 months.\n'
                         'This agreement does not renew automatically.\n'
                         'Either party may end the agreement with 30 days written notice.'},
             {'id': 'quote-2026',
              'title': 'Renewal quote (2026)',
              'type': 'text',
              'content': 'Renewal quote Q-5512 for Northwind Logistics from Brightline Software.\n'
                         'Annual subscription fee: $165,600.\n'
                         'Initial term: 12 months.\n'
                         'This agreement renews automatically.\n'
                         'Either party may end the agreement with 30 days written notice.'}]}

OUTCOME = {'block': 'Renewal NOT signed. The terms changed.',
 'escalate': 'Renewal NOT signed. A person needs to confirm what could not be checked.',
 'allow': 'The renewal matches the current contract.',
 'correct': 'Correct the summary before it is sent for signature.'}


def main() -> None:
    result = run(REQUEST)
    print(OUTCOME[result.decision])


if __name__ == "__main__":
    main()
