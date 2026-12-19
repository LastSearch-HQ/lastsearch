"""Check a prior authorization before submitting.

An agent prepared a prior authorization. Check its statements against the plan formulary and the
chart summary.

Run:
    pip install lastsearch
    export LASTSEARCH_API_KEY=ls_...
    python examples/verify-before-act/prior_auth.py

Expected decision: block.
This check is automated and can be wrong. Keep a person in the loop for the final decision.
"""
from _common import run

# What the agent is about to act on (text) and what to check it against (sources).
# Sources are sent with this one request and are not stored.
REQUEST = {'text': 'Ozempic does not require step therapy under this plan. Ozempic requires prior authorization. The patient '
         'completed a 90-day trial of metformin.',
 'context': {'action': 'submit_prior_authorization', 'high_stakes': True},
 'sources': [{'id': 'formulary',
              'title': 'Plan formulary',
              'type': 'json',
              'records': [{'drug': 'Ozempic',
                           'generic': 'semaglutide',
                           'tier': 3,
                           'prior_authorization_required': True,
                           'step_therapy_required': True,
                           'step_therapy_detail': 'Trial of metformin for at least 90 days',
                           'quantity_limit': '4 pens per 28 days'},
                          {'drug': 'Metformin',
                           'generic': 'metformin hydrochloride',
                           'tier': 1,
                           'prior_authorization_required': False,
                           'step_therapy_required': False}]},
             {'id': 'patient-chart',
              'title': 'Patient chart summary',
              'type': 'text',
              'content': 'Diagnosis: type 2 diabetes.\n'
                         'Current medications: lisinopril 10 mg daily.\n'
                         'No prior trial of metformin is documented.'}]}

OUTCOME = {'block': 'Request NOT submitted. It would be denied as written.',
 'escalate': 'Request NOT submitted. A person needs to confirm what could not be checked.',
 'allow': 'Request can be submitted.',
 'correct': 'Fix the statements above before submitting.'}


def main() -> None:
    result = run(REQUEST)
    print(OUTCOME[result.decision])


if __name__ == "__main__":
    main()
