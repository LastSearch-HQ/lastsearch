"""Check a memo against the filing.

An analyst agent wrote a memo from a quarterly filing. Check the growth rate, the margin and the
revenue figure against the filing text.

Run:
    pip install lastsearch
    export LASTSEARCH_API_KEY=ls_...
    python examples/verify-before-act/finance_memo.py

Expected decision: correct.
This check is automated and can be wrong. Keep a person in the loop for the final decision.
"""
from _common import run

# What the agent is about to act on (text) and what to check it against (sources).
# Sources are sent with this one request and are not stored.
REQUEST = {'text': 'Northwind revenue grew 42% year over year in the quarter. Operating margin was 26.5%. Revenue was $412.6 '
         'million.',
 'context': {'action': 'send_investment_memo'},
 'sources': [{'id': 'northwind-10q',
              'title': 'Northwind Corp. Form 10-Q, quarter ended September 30, 2026',
              'type': 'text',
              'content': 'Total revenue was $412.6 million, an increase of 24% compared to the prior year quarter.\n'
                         'GAAP operating margin was 18.2%.\n'
                         'Non-GAAP operating margin was 26.5%.\n'
                         'Net income was $51.3 million.'}]}

OUTCOME = {'block': 'Memo NOT sent.',
 'escalate': 'Memo NOT sent. A person needs to confirm what could not be checked.',
 'allow': 'The memo matches the filing.',
 'correct': 'Correct the figures above before the memo goes out.'}


def main() -> None:
    result = run(REQUEST)
    print(OUTCOME[result.decision])


if __name__ == "__main__":
    main()
