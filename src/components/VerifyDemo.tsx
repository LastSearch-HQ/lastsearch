import { useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { Check, X, CircleHelp, CircleDashed, Loader2, Play, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import recorded from "@/data/verifyScenarios.json";

// The six scenarios and their recorded results come from the engine itself
// (scripts/record-verify-demo.py). "Run check" sends the text on screen to
// POST /verify and shows the live result instead.

type Verdict = "verified" | "contradicted" | "partial" | "unverifiable";
type Decision = "allow" | "correct" | "escalate" | "block";
type Claim = {
  claim: string; verdict: Verdict; reason: string; confidence: number; correct_value?: string;
  sources: Array<{ title?: string | null; url_or_doc_id: string; locator?: string | null; quote: string }>;
};
type Result = { decision: Decision; claims: Claim[]; warnings?: Array<{ detail: string }> };
type Source = { id: string; title?: string; type?: string; content?: string; records?: unknown[] };
type Scenario = { id: string; label: string; agent: string; request: { text: string; context?: { action?: string; high_stakes?: boolean }; sources: Source[] }; result: Result };

const DATA = recorded as unknown as { recorded_on: string; engine: string; scenarios: Scenario[] };
const API_BASE = import.meta.env.VITE_API_URL || "/api";

const VERDICT: Record<Verdict, { label: string; icon: typeof Check; tone: string }> = {
  verified: { label: "Verified", icon: Check, tone: "text-accent" },
  contradicted: { label: "Contradicted", icon: X, tone: "text-destructive" },
  partial: { label: "Partly right", icon: CircleDashed, tone: "text-amber-400" },
  unverifiable: { label: "Not found", icon: CircleHelp, tone: "text-muted-foreground" },
};

const DECISION: Record<Decision, { label: string; detail: string; tone: string }> = {
  allow: { label: "Allow", detail: "Every claim matched a quoted source.", tone: "bg-accent/15 text-accent" },
  correct: { label: "Correct", detail: "Fix the values below, then go ahead.", tone: "bg-amber-400/15 text-amber-400" },
  escalate: { label: "Escalate", detail: "Not confirmed. Send it to a person before acting.", tone: "bg-orange-400/15 text-orange-400" },
  block: { label: "Block", detail: "Stop. A claim contradicts your sources.", tone: "bg-destructive/15 text-destructive" },
};

function sourceBody(s: Source): string {
  if (s.records) return JSON.stringify(s.records, null, 2);
  return s.content ?? "";
}

export function VerifyDemo() {
  const reduce = useReducedMotion();
  const [index, setIndex] = useState(0);
  const scenario = DATA.scenarios[index];
  const [text, setText] = useState(scenario.request.text);
  const [result, setResult] = useState<Result>(scenario.result);
  const [live, setLive] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const pick = (i: number) => {
    const s = DATA.scenarios[i];
    setIndex(i); setText(s.request.text); setResult(s.result); setLive(false); setError(null);
  };

  const run = async () => {
    setBusy(true); setError(null);
    try {
      const res = await fetch(`${API_BASE}/verify`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, context: scenario.request.context, sources: scenario.request.sources }),
      });
      const body = await res.json().catch(() => null);
      if (!res.ok || !body?.success) {
        setError(res.status === 429 ? "The free demo limit was reached. Try again later, or use a free API key." : body?.error || "The live check is not available right now.");
        return;
      }
      setResult(body.result as Result); setLive(true);
    } catch {
      setError("The live check is not available right now.");
    } finally {
      setBusy(false);
    }
  };

  const edited = text !== scenario.request.text;
  const decision = DECISION[result.decision];
  const fade = reduce ? {} : { initial: { opacity: 0, y: 8 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0 } };

  return (
    <div className="rounded-2xl bg-card overflow-hidden text-left">
      <div role="tablist" aria-label="Scenario" className="flex gap-1 overflow-x-auto p-2 border-b border-border/60">
        {DATA.scenarios.map((s, i) => (
          <button
            key={s.id} type="button" role="tab" aria-selected={i === index} onClick={() => pick(i)}
            className={`shrink-0 rounded-lg px-3 py-2 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${i === index ? "bg-accent/15 text-foreground" : "text-muted-foreground hover:text-foreground hover:bg-muted/50"}`}
          >
            {s.label}
          </button>
        ))}
      </div>

      <div className="grid md:grid-cols-2">
        <div className="p-5 md:p-6 space-y-4 md:border-r border-border/60">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
            <span className="text-foreground font-medium">{scenario.agent}</span>
            <code translate="no" className="font-mono text-xs">{scenario.request.context?.action}</code>
            {scenario.request.context?.high_stakes && <span className="text-xs">high stakes</span>}
          </div>

          <div>
            <label htmlFor="verify-demo-text" className="block text-sm font-medium mb-2">What the agent is about to act on</label>
            <textarea
              id="verify-demo-text" value={text} onChange={(e) => setText(e.target.value)} rows={6} maxLength={2000} spellCheck={false}
              className="w-full resize-y rounded-lg bg-background p-3 text-sm leading-relaxed border border-border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
            <p className="mt-1.5 text-xs text-muted-foreground">Edit it, then run the check. Change a number and watch the verdict change.</p>
          </div>

          <div>
            <p className="text-sm font-medium mb-2">Checked against your sources</p>
            <div className="space-y-2">
              {scenario.request.sources.map((s) => (
                <details key={s.id} className="rounded-lg bg-background border border-border group">
                  <summary className="cursor-pointer list-none px-3 py-2 text-sm flex items-center justify-between gap-3 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                    <span>{s.title ?? s.id}</span>
                    <span className="text-xs text-muted-foreground group-open:hidden">show</span>
                    <span className="text-xs text-muted-foreground hidden group-open:inline">hide</span>
                  </summary>
                  <pre translate="no" className="px-3 pb-3 text-xs font-mono text-muted-foreground whitespace-pre-wrap break-words max-h-56 overflow-y-auto">{sourceBody(s)}</pre>
                </details>
              ))}
            </div>
            <p className="mt-1.5 text-xs text-muted-foreground">Sources travel with the request and are not stored.</p>
          </div>

          <div className="flex items-center gap-2">
            <Button onClick={run} disabled={busy || !text.trim()} className="gap-1.5">
              {busy ? <Loader2 aria-hidden="true" className="w-4 h-4 animate-spin" /> : <Play aria-hidden="true" className="w-4 h-4" />}
              {busy ? "Checking…" : "Run check"}
            </Button>
            {(edited || live) && (
              <Button variant="ghost" onClick={() => pick(index)} className="gap-1.5 text-muted-foreground">
                <RotateCcw aria-hidden="true" className="w-4 h-4" /> Reset
              </Button>
            )}
          </div>
        </div>

        <div className="p-5 md:p-6 space-y-4" aria-live="polite">
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          <AnimatePresence mode="wait">
            <motion.div key={`${scenario.id}-${live}-${result.decision}-${result.claims.length}`} {...fade} transition={{ duration: 0.25 }} className="space-y-4">
              <div className={`rounded-xl px-4 py-3 ${decision.tone}`}>
                <p className="text-xs uppercase tracking-wider opacity-80">Decision</p>
                <p className="text-2xl font-bold tracking-tight">{decision.label}</p>
                <p className="text-sm text-foreground/80">{decision.detail}</p>
              </div>

              <ul className="space-y-4">
                {result.claims.map((c, i) => {
                  const v = VERDICT[c.verdict];
                  const Icon = v.icon;
                  return (
                    <li key={i} className="space-y-1.5">
                      <p className={`flex items-center gap-1.5 text-sm font-semibold ${v.tone}`}>
                        <Icon aria-hidden="true" className="w-4 h-4 shrink-0" /> {v.label}
                      </p>
                      <p className="text-sm">{c.claim}</p>
                      <p className="text-sm text-muted-foreground break-words">{c.reason}</p>
                      {c.sources.slice(0, 2).map((s, j) => (
                        <blockquote key={j} className="border-l-2 border-border pl-3 text-xs text-muted-foreground">
                          <span translate="no" className="font-mono break-words">{s.quote}</span>
                          <span className="block mt-0.5">{s.title ?? s.url_or_doc_id}{s.locator ? `, ${s.locator}` : ""}</span>
                        </blockquote>
                      ))}
                    </li>
                  );
                })}
              </ul>

              {(result.warnings ?? []).map((w, i) => (
                <p key={i} className="text-xs text-amber-400">Warning: {w.detail}</p>
              ))}
            </motion.div>
          </AnimatePresence>

          <p className="text-xs text-muted-foreground pt-2 border-t border-border/60">
            {live ? "Live result from the engine." : `Recorded engine output, ${DATA.recorded_on}.`}{" "}
            Automated check. "Verified" means the claim matched the quoted source, not that the source is right or the action is safe.
            Keep a person in the loop for payments, filings and clinical decisions.
          </p>
        </div>
      </div>
    </div>
  );
}
