import { useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { Check, CircleDashed, CircleHelp, ChevronDown, X } from "lucide-react";
import { DECISIONS } from "@/lib/verifyCopy";
import { CASES, RECORDED_ON, VERDICT_LABEL, type Source, type Verdict } from "./cases";
import { Sheet } from "./Sheet";

const ICON: Record<Verdict, { icon: typeof Check; tone: string }> = {
  verified: { icon: Check, tone: "text-accent" },
  contradicted: { icon: X, tone: "text-red-400" },
  partial: { icon: CircleDashed, tone: "text-amber-400" },
  unverifiable: { icon: CircleHelp, tone: "text-muted-foreground" },
};

const body = (s: Source) => (s.records ? JSON.stringify(s.records, null, 2) : s.content ?? "");

/** Six recorded cases as a board of rows. One row is open at a time. */
export function CaseBoard() {
  const reduce = useReducedMotion();
  const [open, setOpen] = useState(0);

  return (
    <div data-ui>
      <ul className="space-y-1">
        {CASES.map((item, i) => {
          const d = DECISIONS[item.result.decision];
          const isOpen = i === open;
          const wrong = item.result.claims.filter((c) => c.verdict !== "verified").length;
          return (
            <li key={item.id} className="rounded-xl bg-card overflow-hidden">
              <h3>
                <button
                  type="button" aria-expanded={isOpen} aria-controls={`case-${item.id}`} onClick={() => setOpen(i)}
                  className="w-full grid grid-cols-[1fr_auto] md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_minmax(0,0.9fr)_auto] items-center gap-4 pl-5 pr-3 sm:pl-6 h-16 md:h-[72px] text-left transition-colors hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
                >
                  <span className="text-xl md:text-2xl font-semibold tracking-tight truncate">{item.label}</span>
                  <span className="hidden md:block text-muted-foreground truncate">{item.agent}</span>
                  <span className="hidden md:block text-muted-foreground tabular-nums">{item.result.claims.length} claims, {wrong} flagged</span>
                  <span className="flex items-center gap-2">
                    <span className={`w-28 text-center rounded-lg py-2 text-sm font-bold uppercase tracking-wider ${d.block}`}>{d.label}</span>
                    <ChevronDown aria-hidden="true" className={`w-4 h-4 text-muted-foreground transition-transform ${isOpen ? "rotate-180" : ""}`} />
                  </span>
                </button>
              </h3>
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    id={`case-${item.id}`} key="panel"
                    initial={reduce ? false : { height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={reduce ? undefined : { height: 0, opacity: 0 }}
                    transition={{ duration: 0.3, ease: [0.25, 0.46, 0.45, 0.94] }} className="overflow-hidden"
                  >
                    <div className="grid gap-6 lg:grid-cols-2 lg:gap-10 px-5 sm:px-6 pb-6 pt-2">
                      <div className="space-y-3">
                        <Sheet item={item} className="min-h-[15rem]" />
                        <div className="text-sm text-muted-foreground">
                          <p className="mb-1.5">Checked against</p>
                          <div className="space-y-1.5">
                            {item.request.sources.map((s) => (
                              <details key={s.id} className="rounded-lg bg-background group">
                                <summary className="cursor-pointer list-none px-3 py-2 flex items-center justify-between gap-3 rounded-lg text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                                  <span>{s.title ?? s.id}</span>
                                  <span className="text-muted-foreground group-open:hidden">show</span>
                                  <span className="text-muted-foreground hidden group-open:inline">hide</span>
                                </summary>
                                <pre translate="no" className="px-3 pb-3 text-[13px] font-mono whitespace-pre-wrap break-words max-h-52 overflow-y-auto">{body(s)}</pre>
                              </details>
                            ))}
                          </div>
                        </div>
                      </div>
                      <div>
                        <p className="text-lg mb-5">{d.detail}</p>
                        <ul className="space-y-5">
                          {item.result.claims.map((c, j) => {
                            const v = ICON[c.verdict];
                            return (
                              <li key={j} className="space-y-1.5">
                                <p className={`flex items-center gap-1.5 text-sm font-semibold ${v.tone}`}>
                                  <v.icon aria-hidden="true" className="w-4 h-4 shrink-0" /> {VERDICT_LABEL[c.verdict]}
                                </p>
                                <p>{c.claim}</p>
                                <p className="text-sm text-muted-foreground break-words">{c.reason}</p>
                                {c.sources.slice(0, 1).map((s, k) => (
                                  <blockquote key={k} className="border-l-2 border-accent/60 pl-3 text-sm text-muted-foreground">
                                    <span translate="no" className="font-mono text-[13px] text-foreground break-words">{s.quote}</span>
                                    <span className="block mt-0.5">{s.title ?? s.url_or_doc_id}{s.locator ? `, ${s.locator}` : ""}</span>
                                  </blockquote>
                                ))}
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </li>
          );
        })}
      </ul>
      <p className="mt-4 text-sm text-muted-foreground max-w-3xl">
        Recorded engine output, {RECORDED_ON}. "Verified" means the claim matched the quoted source, not that the source is right or the action is safe.
      </p>
    </div>
  );
}
