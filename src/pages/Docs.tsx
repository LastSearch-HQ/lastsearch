import { Link } from "react-router-dom";
import { SEO } from "@/components/SEO";

const H2 = "text-3xl sm:text-4xl font-bold tracking-tight scroll-mt-28";
const P = "text-muted-foreground leading-relaxed max-w-[68ch]";
const A = "text-foreground underline underline-offset-4 hover:text-accent";
const REPO = "https://github.com/lastsearch-hq/lastsearch";

const SECTIONS = [
  { id: "start", label: "Start" },
  { id: "verify", label: "Verify" },
  { id: "research", label: "Research tools" },
  { id: "sessions", label: "Sessions" },
  { id: "limits", label: "Limits and errors" },
  { id: "more", label: "More" },
];

const Code = ({ children }: { children: string }) => (
  <pre translate="no" className="rounded-xl bg-card p-5 text-sm font-mono leading-relaxed overflow-x-auto"><code>{children}</code></pre>
);
const C = ({ children }: { children: string }) => <code translate="no" className="font-mono text-[0.9em] text-foreground">{children}</code>;

function Table({ head, rows }: { head: string[]; rows: string[][] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-left text-[15px]">
        <thead>
          <tr className="text-sm text-muted-foreground">{head.map((h) => <th key={h} scope="col" className="font-medium py-2.5 px-4">{h}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={r[0]} className={i % 2 === 0 ? "bg-card" : ""}>
              {r.map((cell, j) => <td key={j} className={`py-3 px-4 align-top ${j === 0 ? "font-mono text-sm whitespace-nowrap" : "text-muted-foreground"}`}>{cell}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const VERIFY_CODE = `from lastsearch import LastSearch

client = LastSearch(api_key="ls_...")

result = client.verify(
    "Invoice INV-2291 from Acme Supplies is for $48,500.00 against PO-7731. "
    "The invoice was sent from billing@acme-supp1ies.com. "
    "Acme Supplies asks for payment to bank account ending in 4471.",
    sources=[
        {"id": "vendor-master", "records": [
            {"name": "Acme Supplies", "domain": "acme-supplies.com",
             "bank_account": "000123458842"}]},
        {"id": "purchase-orders", "records": [
            {"po_number": "PO-7731", "vendor": "Acme Supplies", "amount": 48500.00,
             "currency": "USD"}]},
    ],
    context={"action": "pay_invoice", "high_stakes": True},
)

if result.decision != "allow":       # block
    for claim in result.claims:
        print(claim.verdict, "|", claim.claim, "|", claim.reason)`;

const RESEARCH_CODE = `result = client.ask("What causes aurora borealis?", depth="thorough")

result.answer        # the answer, with citations
result.confidence    # an estimate from 0 to 1, computed from the evidence
result.claims        # each claim, whether a source supports it
result.sources       # the pages it read, with the quotes used`;

const SESSION_CODE = `session = client.session("vendor-research")
session.ask("Who owns Acme Supplies?")     # searches, and remembers what it found
session.recall("ownership")                # answers from memory, no new search

share = session.share()                    # {"share_id": ..., "url": ...}
copy = client.fork_session(share["share_id"])`;

export default function Docs() {
  return (
    <>
      <SEO
        title="Docs"
        description="How to use LastSearch: get a key, install the MCP server or the Python SDK, check a draft against your documents with verify, and use the web research tools."
        canonical="/docs"
      />
      <main className="px-5 sm:px-8 pt-32 pb-16">
        <div className="max-w-6xl mx-auto grid gap-10 lg:grid-cols-[12rem_minmax(0,1fr)] lg:gap-16">
          <nav aria-label="On this page" className="hidden lg:block">
            <ul className="sticky top-28 space-y-1 text-sm">
              {SECTIONS.map((s) => (
                <li key={s.id}><a href={`#${s.id}`} className="block rounded-lg px-3 py-1.5 text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{s.label}</a></li>
              ))}
            </ul>
          </nav>

          <div className="space-y-20 min-w-0">
            <header>
              <h1 className="text-5xl sm:text-6xl font-bold tracking-tighter leading-[1.02]">Docs</h1>
              <p className="mt-5 text-lg text-muted-foreground max-w-[60ch]">Everything needed to check a draft before an agent acts on it, and to research the web with sources.</p>
            </header>

            <section aria-labelledby="start" className="space-y-5">
              <h2 id="start" className={H2}>Start</h2>
              <p className={P}>
                Every call needs a free key. Sign in, open your <Link to="/dashboard" className={A}>dashboard</Link> and create one. It starts with <C>ls_</C>. Send it as <C>X-API-Key: ls_xxx</C> or <C>Authorization: Bearer ls_xxx</C>.
              </p>
              <Table
                head={["Surface", "Install", "Where the key goes"]}
                rows={[
                  ["MCP server", "npx lastsearch setup", "The setup command asks for it, or set LASTSEARCH_API_KEY"],
                  ["Python SDK", "pip install lastsearch", "LastSearch(api_key=\"ls_xxx\")"],
                  ["REST API", "https://lastsearch.ai/api", "The X-API-Key header"],
                ]}
              />
              <p className={P}>Every response has the same shape: <C>{"{ success, result }"}</C> when it works and <C>{"{ success: false, error }"}</C> when it does not.</p>
            </section>

            <section aria-labelledby="verify" className="space-y-5">
              <h2 id="verify" className={H2}>Verify</h2>
              <p className={P}>
                Pass what the agent is about to act on, and the documents or records it should agree with. Sources travel with the request and are not stored. The same check is <C>POST /verify</C>, <C>client.verify()</C> and the MCP tool <C>verify</C>.
              </p>
              <Code>{VERIFY_CODE}</Code>
              <Table
                head={["Field", "What it is"]}
                rows={[
                  ["text", "The draft. Each checkable sentence becomes a claim. Give text or claims."],
                  ["claims", "Claims to check as given, up to 50."],
                  ["sources", "Up to 20. Each has an id and one of: content (text, markdown, CSV or JSON), records (JSON objects), or content_base64 (a PDF with a text layer)."],
                  ["context", "action names what the agent is about to do. high_stakes: true treats every claim as high stakes."],
                  ["policy", "Stricter rules for this request. It can tighten the server's rules and cannot loosen them."],
                  ["web", "Also check the public web. Off when you send sources. Its accuracy has not been measured yet."],
                ]}
              />
              <Table
                head={["Decision", "When"]}
                rows={[
                  ["allow", "Every claim matched a quoted source."],
                  ["correct", "A claim is contradicted or partly right. The result carries the correct value."],
                  ["escalate", "A high-stakes claim was not found in the sources. Send it to a person."],
                  ["block", "A high-stakes claim is contradicted by the sources."],
                ]}
              />
              <p className={P}>
                Each claim comes back as <C>verified</C>, <C>contradicted</C>, <C>partial</C> or <C>unverifiable</C>, with a reason, and with the exact quote and its location for every verdict other than unverifiable. The result also carries warnings (for example, source text that reads like instructions to an AI is never used as evidence) and a hashes-only audit record.
              </p>
              <p className={P}>
                <Link to="/verify" className={A}>How the check works, and what we measured</Link>
              </p>
            </section>

            <section aria-labelledby="research" className="space-y-5">
              <h2 id="research" className={H2}>Research tools</h2>
              <p className={P}>The same package searches the web for your agent and shows which claims its sources support. The confidence score is an estimate computed from the evidence, not the model's opinion of itself, and it can be wrong.</p>
              <Code>{RESEARCH_CODE}</Code>
              <Table
                head={["Tool", "What it does", "REST", "Python"]}
                rows={[
                  ["answer", "Search, read and answer with citations", "POST /browse/answer", "client.ask()"],
                  ["search", "Search the web", "POST /browse/search", "client.search()"],
                  ["open", "Fetch a page as clean text", "POST /browse/open", "client.open()"],
                  ["extract", "Pull claims and quotes from a page", "POST /browse/extract", "client.extract()"],
                  ["compare", "A raw model answer beside a source-checked one", "POST /browse/compare", "client.compare()"],
                  ["clarity", "Rewrite a prompt, or answer with grounding", "POST /browse/clarity", "client.clarity()"],
                  ["verify_document", "Check a long document claim by claim against the web", "POST /browse/verify-document", "client.verify_document()"],
                ]}
              />
              <p className={P}>
                <C>depth</C> sets how hard an answer is checked: <C>fast</C> is one pass, <C>thorough</C> re-searches weak claims and looks for counter-evidence, and <C>deep</C> goes further and counts as three queries.
              </p>
            </section>

            <section aria-labelledby="sessions" className="space-y-5">
              <h2 id="sessions" className={H2}>Sessions</h2>
              <p className={P}>A session keeps what it has learned, so later questions build on earlier ones. A shared session can be read or forked by anyone who has its ID and a key.</p>
              <Code>{SESSION_CODE}</Code>
            </section>

            <section aria-labelledby="limits" className="space-y-5">
              <h2 id="limits" className={H2}>Limits and errors</h2>
              <Table
                head={["What", "Limit"]}
                rows={[
                  ["No key", "401. Every query, verify and session call needs a valid key."],
                  ["Research", "100 full-pipeline queries a day on a free key; deep counts as three. After that, answers fall back to keyword checks until the next day."],
                  ["Verify", "Per request: 50 claims, 20 sources, 400,000 characters of source text, 20 claims checked against the web."],
                  ["Too many requests", "429. Wait and retry."],
                ]}
              />
              <p className={P}>Limits may change. This is a free project with real running costs.</p>
            </section>

            <section aria-labelledby="more" className="space-y-5">
              <h2 id="more" className={H2}>More</h2>
              <ul className="space-y-2 text-lg">
                <li><a className={A} href={`${REPO}#readme`} target="_blank" rel="noopener noreferrer">The full reference on GitHub</a></li>
                <li><a className={A} href={`${REPO}/tree/main/examples/verify-before-act`} target="_blank" rel="noopener noreferrer">Six worked verify examples</a></li>
                <li><a className={A} href={`${REPO}/tree/main/evals`} target="_blank" rel="noopener noreferrer">The eval kit and reports</a></li>
                <li><a className={A} href="https://discord.gg/s8wj7tBAM" target="_blank" rel="noopener noreferrer">Questions, on Discord</a></li>
              </ul>
            </section>
          </div>
        </div>
      </main>
    </>
  );
}
