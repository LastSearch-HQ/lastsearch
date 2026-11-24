import { useNavigate } from "react-router-dom";
import { ArrowLeft, Github } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SEO } from "@/components/SEO";
import { SiteFooter } from "@/components/SiteFooter";
import { VerifyDemo } from "@/components/VerifyDemo";

const REPORT_URL = "https://github.com/lastsearch-hq/lastsearch/blob/main/evals/reports/2026-11-24.md";
const EXAMPLES_URL = "https://github.com/lastsearch-hq/lastsearch/tree/main/examples/verify-before-act";

const ORDER = [
  { title: "Exact values first", body: "Amounts, percentages, dates, periods, account numbers, domains, ids and legal citations are read as typed values and compared exactly. A lookalike domain such as acme-supp1ies.com is named as one." },
  { title: "Then your records", body: "Yes/no and status fields in JSON or CSV records are checked against what the text says about them." },
  { title: "Then plain statements", body: "Sentences are matched to your documents by a strict wording rule. If nothing in the sources states it, the answer is \"not found\", never a guess." },
  { title: "Then the decision", body: "Fixed rules turn the verdicts into allow, correct, escalate or block. For high-stakes actions the default blocks on anything contradicted, and sends anything not found to a person." },
];

const REAL = [
  "Checks against sources you send with the request: text, markdown, CSV, text PDFs and JSON records",
  "The exact quote and its location for every verdict other than \"not found\"",
  "Allow, correct, escalate or block. A request can make the rules stricter and can never loosen them",
  "A hashes-only audit record for each check",
  "Warnings when a source contains text that reads like instructions to an AI; that text is never used as evidence",
  "The same result from the REST API, the Python SDK and the MCP tool",
];

const NOT_YET = [
  "Connectors to drives, ticketing or ERP systems: coming soon. Today you pass the source content in the request.",
  "Stored indexes of your documents: coming soon. Nothing you send is kept.",
  "Scanned PDFs and images: not read. Only PDFs with a text layer.",
  "Web checking is available, but its accuracy has not been measured yet, so we quote no number for it.",
];

const CODE = `from lastsearch import LastSearch

client = LastSearch(api_key="ls_...")

result = client.verify(
    "You can return the headphones for a full refund within 90 days.",
    sources=[{"id": "refund-policy",
              "content": "Refunds are accepted within 30 days of delivery."}],
    context={"action": "send_support_reply"},
)

print(result.decision)                 # correct
print(result.claims[0].verdict)        # contradicted
print(result.claims[0].correct_value)  # 30 days`;

const Verify = () => {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen">
      <SEO
        title="Verify before act"
        description="Check what your AI agent is about to act on against your own documents and records. Get allow, correct, escalate or block, with the exact quote each verdict rests on."
        canonical="/verify"
      />
      <nav className="lg-bar mx-3 mt-3 rounded-full flex items-center justify-between gap-4 px-3 sm:px-5 py-2">
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" aria-label="Back to home" onClick={() => navigate("/")}>
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <button type="button" className="flex items-center gap-2 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" onClick={() => navigate("/")}>
            <img src="/logo.svg" alt="" width={16} height={16} className="w-4 h-4" />
            <span className="font-semibold text-sm">LastSearch</span>
          </button>
        </div>
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="sm" className="text-muted-foreground text-xs" onClick={() => navigate("/docs")}>Docs</Button>
          <Button variant="ghost" size="sm" className="text-muted-foreground text-xs" asChild>
            <a href={EXAMPLES_URL} target="_blank" rel="noopener noreferrer"><Github aria-hidden="true" className="w-4 h-4" /><span className="ml-1">Examples</span></a>
          </Button>
        </div>
      </nav>

      <main>
        <header className="max-w-5xl mx-auto px-4 sm:px-8 pt-16 md:pt-24 pb-10">
          <h1 className="text-5xl sm:text-6xl md:text-7xl font-bold tracking-tighter leading-[1.02] text-balance max-w-3xl">
            Check it before your agent acts.
          </h1>
          <p className="mt-6 text-lg md:text-xl text-muted-foreground max-w-2xl text-pretty">
            Pass what the agent is about to pay, send, sign or file, and the documents it should agree with. Get back allow, correct, escalate or block, with the exact quote each verdict rests on.
          </p>
        </header>

        <section aria-label="Live demo" className="max-w-5xl mx-auto px-4 sm:px-8 pb-24">
          <VerifyDemo />
        </section>

        <section aria-labelledby="verify-order" className="max-w-5xl mx-auto px-4 sm:px-8 py-20 grid gap-8 md:grid-cols-[1fr_1.4fr] md:gap-16">
          <h2 id="verify-order" className="text-[2rem] sm:text-5xl font-bold tracking-tight leading-[1.05] text-balance">Rules first. Models last.</h2>
          <ol className="space-y-6">
            {ORDER.map((o) => (
              <li key={o.title}>
                <h3 className="text-lg font-semibold">{o.title}</h3>
                <p className="text-muted-foreground leading-relaxed max-w-[60ch]">{o.body}</p>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="verify-code" className="max-w-5xl mx-auto px-4 sm:px-8 py-20">
          <h2 id="verify-code" className="text-[2rem] sm:text-5xl font-bold tracking-tight leading-[1.05] mb-4 text-balance">One call.</h2>
          <p className="text-lg text-muted-foreground max-w-2xl mb-8">The same check is on the REST API as <code translate="no" className="font-mono text-base">POST /verify</code>, in the Python SDK, and as the <code translate="no" className="font-mono text-base">verify</code> tool in the MCP server.</p>
          <pre translate="no" className="rounded-xl bg-card p-5 text-sm font-mono leading-relaxed overflow-x-auto"><code>{CODE}</code></pre>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button asChild><a href={EXAMPLES_URL} target="_blank" rel="noopener noreferrer">Six worked examples</a></Button>
            <Button variant="outline" onClick={() => navigate("/dashboard")}>Get a free API key</Button>
          </div>
        </section>

        <section aria-labelledby="verify-measured" className="max-w-5xl mx-auto px-4 sm:px-8 py-20 grid gap-8 md:grid-cols-[1fr_1.4fr] md:gap-16">
          <h2 id="verify-measured" className="text-[2rem] sm:text-5xl font-bold tracking-tight leading-[1.05] text-balance">What we measured</h2>
          <div className="space-y-5 text-lg leading-relaxed max-w-[60ch]">
            <p>
              On four sets of documents the engine had never been run on, its first run got 189 of 257 verdicts right (74%). It marked 3 claims as verified that should not have been.
            </p>
            <p className="text-muted-foreground">
              Most of the misses were the engine answering "not found" when the source did hold the answer. It leans towards stopping over guessing. Those sets have since been used to improve the rules, so they no longer count as unseen.
            </p>
            <p className="text-muted-foreground">
              Measured on 22 November 2026 with our own test sets, against attached documents only. Your documents will differ, and your results may too.{" "}
              <a href={REPORT_URL} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:text-foreground">Read the full report</a>.
            </p>
          </div>
        </section>

        <section aria-labelledby="verify-scope" className="max-w-5xl mx-auto px-4 sm:px-8 py-20 grid gap-10 md:grid-cols-2">
          <div>
            <h2 id="verify-scope" className="text-2xl font-bold tracking-tight mb-4">Works today</h2>
            <ul className="space-y-3 text-muted-foreground leading-relaxed list-disc pl-5">
              {REAL.map((r) => <li key={r}>{r}</li>)}
            </ul>
          </div>
          <div>
            <h2 className="text-2xl font-bold tracking-tight mb-4">Not yet</h2>
            <ul className="space-y-3 text-muted-foreground leading-relaxed list-disc pl-5">
              {NOT_YET.map((r) => <li key={r}>{r}</li>)}
            </ul>
          </div>
        </section>

        <section aria-labelledby="verify-rely" className="max-w-5xl mx-auto px-4 sm:px-8 py-20 grid gap-8 md:grid-cols-[1fr_1.4fr] md:gap-16">
          <h2 id="verify-rely" className="text-[2rem] sm:text-5xl font-bold tracking-tight leading-[1.05] text-balance">Before you rely on it</h2>
          <div className="space-y-4 text-lg leading-relaxed max-w-[60ch] text-muted-foreground">
            <p className="text-foreground">This is an automated check, and it can be wrong.</p>
            <p>"Verified" means a claim matched the quoted source. It does not mean the source is right, or that the action is safe to take.</p>
            <p>Keep a person in the loop for payments, filings and clinical decisions. This is not financial, medical, legal or other professional advice.</p>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
};

export default Verify;
