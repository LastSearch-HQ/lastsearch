# Evals for verify-before-act

This folder is how we know what `verify` does and does not do. Everything in a report is computed from the responses of the API under test.

```bash
make eval                                   # the hosted API, REST surface
python -m evals --surface all               # REST, Python SDK and MCP, compared field by field
python -m evals --base http://127.0.0.1:3001 --surface all   # a local engine
python -m evals --gate                      # CI: exit 1 if a scenario verdict changed or false-verified rose
python -m evals.public --systems lastsearch,tavily,exa       # public fact set and baselines (costs money)
pytest evals/tests                          # offline checks of the kit itself
```

Needs Python 3.10+. `rest` and `mcp` use the standard library only; `sdk` needs `pip install -e packages/python-sdk`; `mcp` needs the server built (`npx pnpm --filter lastsearch build`). Set `LASTSEARCH_API_KEY`.

## What is measured

| Set | File | Size | What it is |
|---|---|---|---|
| Six scenarios | `fixtures/scenarios/*.json` | 6 requests, 16 claims | The demo use cases, each with its source data and the exact verdicts and decision expected |
| Adversarial (development) | `fixtures/adversarial.json` | 95 claims | Lookalike domains, ten-fold amounts, unit and currency mix-ups, date and time-zone traps, partly true claims, claims with no source, prompt injection inside sources |
| Holdout 1 to 4 | `fixtures/holdout*.json` | 74, 67, 61 and 55 claims | Written after each freeze of the rules, on documents the engine had not seen |
| Public fact set | `fixtures/public_claims.json` | 228 claims | Stable public facts and one-detail-changed false versions, plus claims no public source can settle. For the web path and for search + LLM baselines |

Metrics: correct verdicts, **false-verified rate** (said verified, should not be), precision and recall on contradicted, unverifiable rate, citation validity (the quote is found again at its source), p50 and p95 latency, and paid calls per claim.

## Rules we hold ourselves to

- **Labels are ground truth and are written before the run.** Each `build_*.py` file is the labelled source; the JSON beside it is generated. A label is changed only when it was wrong about the world, and the change is dated in the builder.
- **No number is typed in.** Reports and `history.jsonl` are written by the harness. A run with any failed request writes nothing.
- **A tuned score is called tuned.** The engine was developed against the adversarial set, and each holdout set stopped being held out once its first run led to fixes. The first, untouched score of each set is kept in `history.jsonl` and shown in every report.
- **Unverifiable is a valid answer.** The engine is built to abstain when unsure. The reports count the cost of that as "abstained when the sources did settle it".
- **The public set and baselines are not quoted until they are run** against a deployed engine with live keys.

## The CI gate

`python -m evals --gate` fails when any of the six scenarios returns a different verdict or decision on any surface, when surfaces disagree with each other, when false-verified on a set rises above `baseline.json`, or when a verdict other than `unverifiable` has no quote. Update the baseline deliberately with `--update-baseline`.

The engine repository runs the same fixtures in-process on every pull request, without network access.
