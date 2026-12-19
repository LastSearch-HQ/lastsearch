import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, Check, Copy, Key } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SEO } from "@/components/SEO";
import { LoginModal } from "@/components/LoginModal";
import { HeroSheet } from "@/components/verify/HeroSheet";
import { CaseBoard } from "@/components/verify/CaseBoard";
import { RulesDiagram } from "@/components/verify/RulesDiagram";
import { ResultsTable } from "@/components/verify/ResultsTable";
import { useAuth } from "@/contexts/AuthContext";

const H2 = "text-[2.25rem] sm:text-5xl md:text-6xl font-bold tracking-tight leading-[1.04] text-balance";
const rise = { initial: { opacity: 0, y: 20 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: "-80px" }, transition: { duration: 0.5 } };

const STEPS = [
  { name: "Read", body: "Amounts, dates, periods, account numbers, domains and citations are read as typed values and compared exactly." },
  { name: "Match", body: "Record fields and plain statements are matched to your documents by a strict wording rule. If nothing states it, the answer is \"not found\"." },
  { name: "Decide", body: "Fixed rules turn the verdicts into allow, correct, escalate or block. A request can tighten the rules and can never loosen them." },
];

const INSTALL = [
  { id: "mcp", name: "MCP server", note: "Claude, Cursor, Windsurf and other MCP clients", cmd: "npx lastsearch setup" },
  { id: "pip", name: "Python SDK", note: "client.verify() and client.ask()", cmd: "pip install lastsearch" },
  { id: "rest", name: "REST API", note: "Any language, one header", cmd: "curl https://lastsearch.ai/api/verify -H \"X-API-Key: ls_xxx\" -d @request.json" },
];

const WEB_SAMPLE = `{
  "answer": "Aurora borealis occurs when charged particles from the Sun…",
  "confidence": 0.92,
  "claims": [
    { "claim": "Solar wind particles collide with atmospheric gases…",
      "verified": true, "consensus": "strong" }
  ],
  "sources": [
    { "domain": "nasa.gov", "authority": 0.95,
      "quote": "An aurora is a natural light display in Earth's sky…" }
  ],
  "contradictions": []
}`;

const CopyState = ({ on }: { on: boolean }) => (
  <>
    {on ? <Check aria-hidden="true" className="w-4 h-4" /> : <Copy aria-hidden="true" className="w-4 h-4" />}
    <span aria-live="polite">{on ? "Copied" : "Copy"}</span>
  </>
);

const Index = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [loginOpen, setLoginOpen] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);

  const getKey = () => (user ? navigate("/dashboard#api-keys") : setLoginOpen(true));
  const copy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopied(id);
    setTimeout(() => setCopied(null), 2000);
  };
  return (
    <>
      <SEO
        canonical="/"
        structuredData={{
          "@context": "https://schema.org",
          "@type": "SoftwareApplication",
          "name": "LastSearch",
          "description": "Open-source package for AI agents. It checks what an agent is about to pay, send, sign or file against your own documents and returns allow, correct, escalate or block, with the quote behind each verdict.",
          "url": "https://lastsearch.ai",
          "applicationCategory": "DeveloperApplication",
          "operatingSystem": "Any",
          "offers": { "@type": "Offer", "price": "0", "priceCurrency": "USD" },
          "author": { "@type": "Organization", "name": "LastSearch", "url": "https://lastsearch.ai" },
          "license": "https://www.apache.org/licenses/LICENSE-2.0",
          "codeRepository": "https://github.com/lastsearch-hq/lastsearch",
          "programmingLanguage": ["TypeScript", "Python"],
        }}
      />

      <main className="overflow-x-clip">
        {/* Hero: the marked-up sheet is the picture */}
        <section className="min-h-[100svh] px-5 sm:px-8 pt-28 pb-16 flex flex-col items-center justify-center text-center">
          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="w-full">
            <HeroSheet />
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.15 }} className="mt-16 max-w-4xl">
            <h1 className="text-[2.75rem] sm:text-6xl md:text-7xl lg:text-[5.5rem] font-bold tracking-tighter leading-[1] text-balance">
              Check it before your agent acts.
            </h1>
            <p className="mt-6 mx-auto max-w-2xl text-lg md:text-xl text-muted-foreground text-pretty">
              LastSearch checks what an AI agent is about to pay, send, sign or file against your own documents. It answers allow, correct, escalate or block, with the quote behind each verdict.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-x-10 gap-y-4 text-base text-muted-foreground">
              <span>Open source, Apache 2.0</span>
              <button
                type="button" onClick={() => copy("npx lastsearch setup", "hero")}
                className="inline-flex items-center gap-3 rounded-lg bg-foreground text-background px-5 h-12 font-medium transition-transform hover:scale-[1.02] active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                <code translate="no" className="text-base">npx lastsearch setup</code>
                <span className="inline-flex items-center gap-1.5 text-sm opacity-70"><CopyState on={copied === "hero"} /></span>
              </button>
              <span>Runs on your own keys</span>
            </div>
          </motion.div>
        </section>

        {/* The six recorded cases */}
        <section aria-labelledby="cases-heading" className="px-3 sm:px-8 py-24 md:py-32">
          <div className="max-w-6xl mx-auto">
            <motion.div {...rise} className="px-2 sm:px-0 mb-10 max-w-3xl">
              <h2 id="cases-heading" className={H2}>Six agents, about to act.</h2>
              <p className="mt-5 text-lg md:text-xl text-muted-foreground">Open a case to see what the check caught, and the quote it rests on.</p>
            </motion.div>
            <motion.div {...rise}><CaseBoard /></motion.div>
          </div>
        </section>

        {/* How it decides */}
        <section aria-labelledby="rules-heading" className="px-5 sm:px-8 py-24 md:py-32">
          <div className="max-w-6xl mx-auto">
            <motion.div {...rise} className="max-w-md">
              <h2 id="rules-heading" className={H2}>Rules first. Models last.</h2>
              <p className="mt-5 text-lg md:text-xl text-muted-foreground">Every claim goes through the same fixed order, and nothing is guessed.</p>
            </motion.div>
            <motion.div {...rise} className="mt-12"><RulesDiagram /></motion.div>
            <ol className="mt-10 grid gap-8 md:grid-cols-3 md:gap-10">
              {STEPS.map((s, i) => (
                <motion.li key={s.name} {...rise} transition={{ duration: 0.5, delay: i * 0.08 }}>
                  <h3 className="text-xl font-bold">{s.name}</h3>
                  <p className="mt-2 text-muted-foreground leading-relaxed max-w-[40ch]">{s.body}</p>
                </motion.li>
              ))}
            </ol>
          </div>
        </section>

        {/* What we measured */}
        <section aria-labelledby="measured-heading" className="px-5 sm:px-8 py-24 md:py-32">
          <div className="max-w-6xl mx-auto">
            <motion.h2 {...rise} id="measured-heading" className={`${H2} max-w-3xl`}>
              Measured, <span className="md:block md:pl-[16.66%] text-muted-foreground">not promised.</span>
            </motion.h2>
            <motion.div {...rise} className="mt-[72px]"><ResultsTable /></motion.div>
            <p className="mt-6 max-w-[65ch] text-muted-foreground">
              Our own test sets, with documents attached to each request. Yours will differ, and so may your results.{" "}
              <Link to="/verify" className="text-foreground underline underline-offset-4 hover:text-accent">How it works and where it stops</Link>
            </p>
          </div>
        </section>

        {/* The second tool: web research */}
        <section aria-labelledby="web-heading" className="px-5 sm:px-8 py-24 md:py-32">
          <div className="max-w-6xl mx-auto grid gap-10 lg:grid-cols-12 lg:gap-12 items-start">
            <motion.div {...rise} className="lg:col-span-5">
              <h2 id="web-heading" className={H2}>Web research, with sources.</h2>
              <p className="mt-5 text-lg md:text-xl text-muted-foreground">
                The same package searches the web for your agent. It returns an answer with its sources, the claims they support, any contradictions between them, and an estimated confidence score.
              </p>
              <Button variant="outline" className="mt-7 gap-2" onClick={() => navigate("/docs#research")}>
                The research tools <ArrowRight aria-hidden="true" className="w-4 h-4" />
              </Button>
            </motion.div>
            <motion.figure {...rise} data-ui className="lg:col-span-7 rounded-xl bg-card overflow-hidden">
              <pre translate="no" className="p-5 sm:p-6 text-sm leading-relaxed whitespace-pre-wrap break-words"><code>{WEB_SAMPLE}</code></pre>
              <figcaption className="px-5 sm:px-6 pb-5 text-sm text-muted-foreground">An example response, shortened. The score is an estimate, not a measure of truth.</figcaption>
            </motion.figure>
          </div>
        </section>

        {/* Install */}
        <section aria-labelledby="install-heading" className="px-5 sm:px-8 py-24 md:py-32">
          <div className="max-w-6xl mx-auto">
            <motion.h2 {...rise} id="install-heading" className={H2}>Set up in a few minutes.</motion.h2>
            <dl className="mt-12 space-y-1">
              {INSTALL.map((it, i) => (
                <motion.div key={it.id} {...rise} transition={{ duration: 0.5, delay: i * 0.06 }} className="grid gap-3 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] md:gap-8 md:items-center rounded-xl bg-card px-5 sm:px-6 py-5">
                  <dt>
                    <span className="block text-xl font-semibold">{it.name}</span>
                    <span className="block text-muted-foreground">{it.note}</span>
                  </dt>
                  <dd className="flex items-center gap-3 min-w-0">
                    <code translate="no" className="flex-1 min-w-0 text-sm sm:text-base break-words py-2">{it.cmd}</code>
                    <Button variant="ghost" size="sm" className="shrink-0" onClick={() => copy(it.cmd, it.id)}><span aria-live="polite">{copied === it.id ? "Copied" : "Copy"}</span></Button>
                  </dd>
                </motion.div>
              ))}
            </dl>
            <p className="mt-6 text-muted-foreground">
              Every call needs a key.{" "}
              <Link to="/docs" className="text-foreground underline underline-offset-4 hover:text-accent">Read the docs</Link>
            </p>
          </div>
        </section>

        {/* Your keys: the one light field on the page */}
        <section aria-labelledby="keys-heading" className="bg-paper text-paper-ink px-5 sm:px-8 py-24 md:py-32">
          <div className="max-w-6xl mx-auto grid gap-10 lg:grid-cols-2 lg:gap-16 items-center">
            <motion.h2 {...rise} id="keys-heading" className="text-6xl sm:text-7xl lg:text-8xl font-bold tracking-tighter leading-[0.95]">Runs on your keys.</motion.h2>
            <motion.div {...rise}>
              <p className="text-lg md:text-xl leading-relaxed">
                You add your own OpenRouter and Tavily keys in the dashboard and get one LastSearch key back. Those providers bill you for the model and search use. LastSearch charges nothing and takes no payment details.
              </p>
              <p className="mt-4 text-[hsl(var(--paper-soft))]">Checking a draft against documents you send makes no model or search calls.</p>
              <Button onClick={getKey} className="mt-7 gap-2 bg-paper-ink text-paper hover:bg-paper-ink/90">
                <Key aria-hidden="true" className="w-4 h-4" /> {user ? "Your keys" : "Get a key"}
              </Button>
            </motion.div>
          </div>
        </section>

        {/* Before you rely on it */}
        <section aria-labelledby="rely-heading" className="px-5 sm:px-8 py-24 md:py-32">
          <div className="max-w-6xl mx-auto grid gap-8 lg:grid-cols-[1fr_1.4fr] lg:gap-16">
            <motion.h2 {...rise} id="rely-heading" className={H2}>Before you rely on it.</motion.h2>
            <motion.div {...rise} className="space-y-4 text-lg md:text-xl leading-relaxed text-muted-foreground max-w-[60ch]">
              <p className="text-foreground">This is an automated check, and it can be wrong.</p>
              <p>"Verified" means a claim matched the quoted source. It does not mean the source is right, or that the action is safe to take. Keep a person in the loop for payments, filings and clinical decisions.</p>
              <p>Nothing here is legal, medical, financial or other professional advice.</p>
              <p>This is a hobby project, built to learn more while contributing to open source.</p>
            </motion.div>
          </div>
        </section>
      </main>
      <LoginModal open={loginOpen} onOpenChange={setLoginOpen} redirectTo="/dashboard" />
    </>
  );
};

export default Index;
