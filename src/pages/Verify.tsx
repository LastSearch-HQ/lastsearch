import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { SEO } from "@/components/SEO";
import { ResultsTable } from "@/components/verify/ResultsTable";
import { VERIFY_ORDER, VERIFY_MEASURED, VERIFY_REPORT_URL } from "@/lib/verifyCopy";

const EXAMPLES_URL = "https://github.com/lastsearch-hq/lastsearch/tree/main/examples/verify-before-act";
const H2 = "text-[2rem] sm:text-5xl font-bold tracking-tight leading-[1.05] text-balance";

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
    "You can return the headphones for a full refund within 90 days of delivery.",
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
    <>
      <SEO
        title="How verify before act works"
        description="How LastSearch checks an agent's draft against your own documents: the order of the checks, what works today, what does not yet, and what we measured."
        canonical="/verify"
      />
      <main className="px-5 sm:px-8 pt-32 pb-8">
        <div className="max-w-5xl mx-auto">
          <header className="pb-16 md:pb-24">
            <h1 className="text-5xl sm:text-6xl md:text-7xl font-bold tracking-tighter leading-[1.02] text-balance max-w-3xl">How the check works.</h1>
            <p className="mt-6 text-lg md:text-xl text-muted-foreground max-w-2xl text-pretty">
              You pass what the agent is about to act on and the documents it should agree with. The check runs in a fixed order and returns a decision, with a quote for every verdict.
            </p>
          </header>

          <section aria-labelledby="verify-order" className="py-16 grid gap-8 md:grid-cols-[1fr_1.4fr] md:gap-16">
            <h2 id="verify-order" className={`${H2} md:sticky md:top-28 md:self-start`}>Rules first. Models last.</h2>
            <ol className="space-y-7">
              {VERIFY_ORDER.map((o) => (
                <li key={o.title}>
                  <h3 className="text-xl font-semibold">{o.title}</h3>
                  <p className="mt-1.5 text-muted-foreground leading-relaxed max-w-[60ch]">{o.body}</p>
                </li>
              ))}
            </ol>
          </section>

          <section aria-labelledby="verify-code" className="py-16">
            <h2 id="verify-code" className={H2}>One call.</h2>
            <p className="mt-4 text-lg text-muted-foreground max-w-2xl">
              The same check is on the REST API as <code translate="no" className="font-mono text-base">POST /verify</code>, in the Python SDK, and as the <code translate="no" className="font-mono text-base">verify</code> tool in the MCP server.
            </p>
            <pre translate="no" data-ui className="mt-8 rounded-xl bg-card p-5 sm:p-6 text-sm font-mono leading-relaxed overflow-x-auto"><code>{CODE}</code></pre>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button asChild><a href={EXAMPLES_URL} target="_blank" rel="noopener noreferrer">Six worked examples</a></Button>
              <Button variant="outline" onClick={() => navigate("/docs#verify")}>The request in full</Button>
            </div>
          </section>

          <section aria-labelledby="verify-scope" className="py-16 grid gap-10 md:grid-cols-2 md:gap-16">
            <div>
              <h2 id="verify-scope" className="text-2xl font-bold tracking-tight mb-4">Works today</h2>
              <ul className="space-y-3 text-muted-foreground leading-relaxed list-disc pl-5">{REAL.map((r) => <li key={r}>{r}</li>)}</ul>
            </div>
            <div>
              <h2 className="text-2xl font-bold tracking-tight mb-4">Not yet</h2>
              <ul className="space-y-3 text-muted-foreground leading-relaxed list-disc pl-5">{NOT_YET.map((r) => <li key={r}>{r}</li>)}</ul>
            </div>
          </section>

          <section aria-labelledby="verify-measured" className="py-16">
            <h2 id="verify-measured" className={H2}>What we measured.</h2>
            <div className="mt-6 space-y-4 text-lg leading-relaxed max-w-[62ch]">
              <p>{VERIFY_MEASURED.headline}</p>
              <p className="text-muted-foreground">{VERIFY_MEASURED.misses}</p>
            </div>
            <div className="mt-10"><ResultsTable /></div>
            <p className="mt-6 text-muted-foreground max-w-[62ch]">
              {VERIFY_MEASURED.method}{" "}
              <a href={VERIFY_REPORT_URL} target="_blank" rel="noopener noreferrer" className="text-foreground underline underline-offset-4 hover:text-accent">Read the full report</a>
            </p>
          </section>

          <section aria-labelledby="verify-rely" className="py-16 grid gap-8 md:grid-cols-[1fr_1.4fr] md:gap-16">
            <h2 id="verify-rely" className={H2}>Before you rely on it.</h2>
            <div className="space-y-4 text-lg leading-relaxed max-w-[60ch] text-muted-foreground">
              <p className="text-foreground">This is an automated check, and it can be wrong.</p>
              <p>"Verified" means a claim matched the quoted source. It does not mean the source is right, or that the action is safe to take.</p>
              <p>Keep a person in the loop for payments, filings and clinical decisions. This is not financial, medical, legal or other professional advice.</p>
              <p>This is a hobby project, built to learn more while contributing to open source.</p>
            </div>
          </section>
        </div>
      </main>
    </>
  );
};

export default Verify;
