import type { ReactNode } from "react";
import { DECISIONS } from "@/lib/verifyCopy";
import type { Case, Claim } from "./cases";

/** The value a verdict is about, when the engine names it at the start of its reason. */
function valueOf(c: Claim): string | null {
  const head = c.reason.split(": ")[0];
  return head && head.length <= 40 && c.claim.includes(head) ? head : null;
}

function marked(c: Claim, key: number): ReactNode {
  const value = valueOf(c);
  const cls = c.verdict === "verified" ? "mark-ok" : c.verdict === "partial" ? "mark-part" : c.verdict === "unverifiable" ? "mark-none" : "mark-bad";
  if (!value) {
    return <span key={key} className={cls}>{c.claim}{c.verdict === "unverifiable" && <span className="mark-q" aria-label="not found in the sources">?</span>}</span>;
  }
  const at = c.claim.indexOf(value);
  const fix = c.verdict === "contradicted" && c.correct_value && c.correct_value.length <= 24 ? c.correct_value : null;
  return (
    <span key={key}>
      {c.claim.slice(0, at)}
      {fix ? (<><del>{value}</del><ins>{fix}</ins></>) : <span className={cls}>{value}</span>}
      {c.verdict === "unverifiable" && <span className="mark-q" aria-label="not found in the sources">?</span>}
      {c.claim.slice(at + value.length)}
    </span>
  );
}

/** The agent's draft with each claim marked where it stands in the text. */
function MarkedText({ item }: { item: Case }) {
  const text = item.request.text;
  const spans = item.result.claims
    .map((c) => ({ c, at: text.indexOf(c.claim) }))
    .filter((s) => s.at >= 0)
    .sort((a, b) => a.at - b.at);
  const out: ReactNode[] = [];
  let pos = 0;
  spans.forEach((s, i) => {
    if (s.at < pos) return;
    if (s.at > pos) out.push(text.slice(pos, s.at));
    out.push(marked(s.c, i));
    pos = s.at + s.c.claim.length;
  });
  if (pos < text.length) out.push(text.slice(pos));
  return <p className="whitespace-pre-line leading-relaxed">{out}</p>;
}

/** One case as a sheet of paper: who is acting, the marked draft and the decision stamped on it. */
export function Sheet({ item, size = "md", className = "", live = false }: { item: Case; size?: "md" | "lg"; className?: string; live?: boolean }) {
  const d = DECISIONS[item.result.decision];
  return (
    <div data-ui className={`sheet rounded-xl flex flex-col ${size === "lg" ? "p-6 sm:p-8" : "p-5 sm:p-6"} text-base ${className}`}>
      <p className="soft text-sm mb-4 flex flex-wrap gap-x-2">
        <span className="font-semibold text-paper-ink">{item.agent}</span>
        <span>is about to {item.label.charAt(0).toLowerCase() + item.label.slice(1)}</span>
      </p>
      <MarkedText item={item} />
      <p className="mt-auto pt-6 flex justify-end">
        <span className={`stamp stamp-${item.result.decision} ${live ? "stamp-live" : ""} text-xl`}>{d.label}</span>
      </p>
    </div>
  );
}
