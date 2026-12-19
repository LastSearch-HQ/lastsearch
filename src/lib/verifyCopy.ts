/** Copy shared by the verify page and the home page, so the two cannot drift apart. */

export const VERIFY_REPORT_URL = "https://github.com/lastsearch-hq/lastsearch/blob/main/evals/reports/2026-11-24.md";

export const VERIFY_ORDER = [
  { title: "Exact values first", body: "Amounts, percentages, dates, periods, account numbers, domains, ids and legal citations are read as typed values and compared exactly. A lookalike domain such as acme-supp1ies.com is named as one." },
  { title: "Then your records", body: "Yes/no and status fields in JSON or CSV records are checked against what the text says about them." },
  { title: "Then plain statements", body: "Sentences are matched to your documents by a strict wording rule. If nothing in the sources states it, the answer is \"not found\", never a guess." },
  { title: "Then the decision", body: "Fixed rules turn the verdicts into allow, correct, escalate or block. For high-stakes actions the default blocks on anything contradicted, and sends anything not found to a person." },
];

/** Numbers from evals/reports; change them only when a new report says so. */
export const VERIFY_MEASURED = {
  right: 189,
  total: 257,
  percent: 74,
  falseVerified: 3,
  headline: "On four sets of documents the engine had never been run on, its first run got 189 of 257 verdicts right (74%). It marked 3 claims as verified that should not have been.",
  misses: "Most of the misses were the engine answering \"not found\" when the source did hold the answer. It leans towards stopping over guessing. Those sets have since been used to improve the rules, so they no longer count as unseen.",
  method: "Measured on 22 November 2026 with our own test sets, against attached documents only. Your documents will differ, and your results may too.",
};

/** Rows for the results table. From evals/reports/2026-11-24.md and the first-contact run. */
export const VERIFY_RESULTS: Array<{ when: string; note: string; rows: Array<{ set: string; right: string; wrong: string }> }> = [
  {
    when: "22 Nov 2026",
    note: "First run, on sets the engine had never seen",
    rows: [{ set: "Four holdout sets together", right: "189 of 257", wrong: "3" }],
  },
  {
    when: "24 Nov 2026",
    note: "Latest report, after those sets were used to improve the rules",
    rows: [
      { set: "Six scenarios, on REST, SDK and MCP", right: "6 of 6 on each", wrong: "0" },
      { set: "Adversarial set", right: "94 of 95", wrong: "0" },
      { set: "Holdout set 1", right: "71 of 74", wrong: "0" },
      { set: "Holdout set 2", right: "64 of 67", wrong: "0" },
      { set: "Holdout set 3", right: "59 of 61", wrong: "0" },
      { set: "Holdout set 4", right: "35 of 55", wrong: "0" },
      { set: "Claims checked against the web", right: "Not measured yet", wrong: "Not measured yet" },
    ],
  },
];

export type VerifyDecision = "allow" | "correct" | "escalate" | "block";

/** One line per decision, used wherever a decision is shown. */
export const DECISIONS: Record<VerifyDecision, { label: string; detail: string; block: string }> = {
  allow: { label: "Allow", detail: "Every claim matched a quoted source.", block: "bg-accent text-accent-foreground" },
  correct: { label: "Correct", detail: "Fix the values, then go ahead.", block: "bg-amber-400 text-black" },
  escalate: { label: "Escalate", detail: "Not confirmed. Send it to a person first.", block: "bg-orange-400 text-black" },
  block: { label: "Block", detail: "Stop. A claim contradicts your sources.", block: "bg-red-600 text-white" },
};
