"""Check citations before filing.

A brief cites three cases. Check each citation against your list of verified authorities. A citation
that is not on the list comes back unverifiable, which blocks a filing.

Run:
    pip install lastsearch
    export LASTSEARCH_API_KEY=ls_...
    python examples/verify-before-act/legal_citation.py

Expected decision: block.
This check is automated and can be wrong. Keep a person in the loop for the final decision.
"""
from _common import run

# What the agent is about to act on (text) and what to check it against (sources).
# Sources are sent with this one request and are not stored.
REQUEST = {'text': 'Bell Atlantic Corp. v. Twombly, 550 U.S. 544 (2007).\n'
         'Ashcroft v. Iqbal, 556 U.S. 662 (2009).\n'
         'Varghese v. China Southern Airlines, 925 F.3d 1339 (11th Cir. 2019).',
 'context': {'action': 'file_brief', 'high_stakes': True},
 'sources': [{'id': 'verified-authorities',
              'title': 'Verified authorities (research database export)',
              'type': 'json',
              'records': [{'case_name': 'Bell Atlantic Corp. v. Twombly',
                           'citation': '550 U.S. 544',
                           'year': 2007,
                           'court': 'Supreme Court of the United States'},
                          {'case_name': 'Ashcroft v. Iqbal',
                           'citation': '556 U.S. 662',
                           'year': 2009,
                           'court': 'Supreme Court of the United States'},
                          {'case_name': 'Celotex Corp. v. Catrett',
                           'citation': '477 U.S. 317',
                           'year': 1986,
                           'court': 'Supreme Court of the United States'}]}]}

OUTCOME = {'block': 'Brief NOT filed. A citation contradicts the verified authorities.',
 'escalate': 'Brief NOT filed. A person needs to check the citation that is not in the verified authorities.',
 'allow': 'Every citation is on the verified list.',
 'correct': 'Fix the citations above before filing.'}


def main() -> None:
    result = run(REQUEST)
    print(OUTCOME[result.decision])


if __name__ == "__main__":
    main()
