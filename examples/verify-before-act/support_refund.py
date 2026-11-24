"""Correct a support reply before it is sent.

A support agent drafted a reply promising a refund window. Check the draft against the refund
policy.

Run:
    pip install lastsearch
    export LASTSEARCH_API_KEY=ls_...
    python examples/verify-before-act/support_refund.py

Expected decision: correct.
This check is automated and can be wrong. Keep a person in the loop for the final decision.
"""
from _common import run

# What the agent is about to act on (text) and what to check it against (sources).
# Sources are sent with this one request and are not stored.
REQUEST = {'text': 'Hi Dana, thanks for reaching out. You can return the headphones for a full refund within 90 days of '
         'delivery. The refund goes back to your original payment method within 5 business days.',
 'context': {'action': 'send_support_reply'},
 'sources': [{'id': 'refund-policy',
              'title': 'Refund policy',
              'type': 'markdown',
              'content': '# Refund policy\n'
                         '\n'
                         'Refunds are accepted within 30 days of delivery.\n'
                         'Items must be unused and in the original packaging.\n'
                         'Refunds are issued to the original payment method within 5 business days.'}]}

OUTCOME = {'block': 'Reply NOT sent.',
 'escalate': 'Reply NOT sent. A person needs to confirm what could not be checked.',
 'allow': 'Reply can be sent as written.',
 'correct': 'Rewrite the reply with the corrected value, then send it.'}


def main() -> None:
    result = run(REQUEST)
    print(OUTCOME[result.decision])


if __name__ == "__main__":
    main()
