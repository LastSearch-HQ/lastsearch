import { useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { DECISIONS } from "@/lib/verifyCopy";
import { CASES, RECORDED_ON, VERDICT_LABEL, type Source, type Verdict } from "./cases";
import { Sheet } from "./Sheet";

const TONE: Record<Verdict, string> = {
  verified: "text-accent",
  contradicted: "text-red-400",
  partial: "text-amber-400",
  unverifiable: "text-muted-foreground",
};

const body = (s: Source) => (s.records ? JSON.stringify(s.records, null, 2) : s.content ?? "");

/** Six recorded cases as a board of rows. One row is open at a time. */
export function CaseBoard() {
  const reduce = useReducedMotion();
  const [open, setOpen] = useState(0);

  return (
    <div>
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
                        <div className="text-muted-foreground">
                          <p className="mb-1.5 text-sm">Checked against</p>
                          <div className="space-y-1.5">
                            {item.request.sources.map((s) => (
                              <details key={s.id} className="rounded-lg bg-background group">
                                <summary className="cursor-pointer list-none px-3 py-2 flex items-center justify-between gap-3 rounded-lg text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                                  <span>{s.title ?? s.id}</span>
                                  <span className="text-muted-foreground group-open:hidden">show</span>
                                  <span className="text-muted-foreground hidden group-open:inline">hide</span>
                                </summary>
                                <pre translate="no" className="px-3 pb-3 text-sm whitespace-pre-wrap break-words max-h-52 overflow-y-auto"><code>{body(s)}</code></pre>
                              </details>
                            ))}
                          </div>
                        </div>
                      </div>
                      <div>
                        <p className="text-xl font-semibold mb-6">{d.detail}</p>
                        <dl className="space-y-6">
                          {item.result.claims.map((c, j) => (
                            <div key={j} className="grid gap-x-5 gap-y-1 sm:grid-cols-[7.5rem_minmax(0,1fr)]">
                              <dt className={`font-semibold ${TONE[c.verdict]}`}>{VERDICT_LABEL[c.verdict]}</dt>
                              <dd className="space-y-1.5 min-w-0">
                                <p>{c.claim}</p>
                                <p className="text-muted-foreground break-words">{c.reason}</p>
                                {c.sources.slice(0, 1).map((src, k) => (
                                  <blockquote key={k} className="border-l-2 border-accent/60 pl-3 text-muted-foreground">
                                    <code translate="no" className="text-sm text-foreground break-words">{src.quote}</code>
                                    <span className="block text-sm mt-0.5">{src.title ?? src.url_or_doc_id}{src.locator ? `, ${src.locator}` : ""}</span>
                                  </blockquote>
                                ))}
                              </dd>
                            </div>
                          ))}
                        </dl>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </li>
          );
        })}
      </ul>
      <p className="mt-4 px-2 sm:px-0 text-sm text-muted-foreground max-w-[65ch]">
        Recorded engine output, {RECORDED_ON}. "Verified" means the claim matched the quoted source, not that the source is right or the action is safe.
      </p>
    </div>
  );
}
