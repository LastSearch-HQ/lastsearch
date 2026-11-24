# LastSearch

[![npm](https://img.shields.io/npm/v/lastsearch)](https://www.npmjs.com/package/lastsearch)
[![PyPI](https://img.shields.io/pypi/v/lastsearch)](https://pypi.org/project/lastsearch/)
[![LangChain](https://img.shields.io/pypi/v/langchain-lastsearch?label=langchain-lastsearch)](https://pypi.org/project/langchain-lastsearch/)
[![License](https://img.shields.io/badge/License-Apache_2.0_(open--core)-blue.svg)](LICENSE)
[![Discord](https://img.shields.io/badge/Discord-Join-5865F2?logo=discord&logoColor=white)](https://discord.gg/s8wj7tBAM)

**Verify every claim before your agent acts.** LastSearch checks what an agent is about to act on (a payment, a reply to a customer, a filing, a memo) against your own documents and records, and against the web. Each claim comes back verified, contradicted, partial or unverifiable, with the quote it rests on, and the request as a whole comes back **allow**, **correct**, **escalate** or **block**.

```
Agent's draft + your sources → LastSearch verify → allow | correct | escalate | block, with a quote for every verdict
```

It is also research infrastructure: real-time web search, evidence extraction and cited answers with an estimated confidence score.

> LastSearch is a free, non-commercial passion project by an independent developer. It searches the public internet and weighs what it finds; sources can be wrong, out of date or biased, so nothing it returns is guaranteed to be true or complete. Confidence scores are automated estimates, not certainty, and the final judgement is yours and your agent's. Not legal, medical, financial or other professional advice. See the [Privacy Policy](https://lastsearch.ai/privacy) and [Terms](https://lastsearch.ai/terms).

[Website](https://lastsearch.ai) · [Playground](https://lastsearch.ai/playground) · [API Docs](https://lastsearch.ai/developers) · [Alternatives](https://lastsearch.ai/alternatives) · [Discord](https://discord.gg/s8wj7tBAM)

> **Package names:** npm: [`lastsearch`](https://www.npmjs.com/package/lastsearch) · PyPI: [`lastsearch`](https://pypi.org/project/lastsearch/) · LangChain: [`langchain-lastsearch`](https://pypi.org/project/langchain-lastsearch/) — Previously `lastsearch` and `lastsearch`. Old names still work and redirect automatically.

---

## Verify before act

```python
from lastsearch import LastSearch

client = LastSearch(api_key="ls_...")

result = client.verify(
    "Invoice INV-2291 from Acme Supplies is for $48,500.00 against PO-7731. "
    "The invoice was sent from billing@acme-supp1ies.com. "
    "Acme Supplies asks for payment to bank account ending in 4471.",
    sources=[
        {"id": "vendor-master", "records": [{"name": "Acme Supplies", "domain": "acme-supplies.com", "bank_account": "000123458842"}]},
        {"id": "purchase-orders", "records": [{"po_number": "PO-7731", "vendor": "Acme Supplies", "amount": 48500.00, "currency": "USD"}]},
    ],
    context={"action": "pay_invoice", "high_stakes": True},
)

result.decision            # "block"
result.claims[1].verdict   # "contradicted"
result.claims[1].reason    # "acme-supp1ies.com is not acme-supplies.com: look-alike characters for acme-supplies.com."
result.claims[2].correct_value   # "000123458842"
```

- **Bring your own data.** Attach text, markdown, CSV, text PDFs or JSON records (a vendor list, purchase orders, a policy, a formulary) to the request. They are used for that request and are not stored.
- **Rules before models.** Amounts, percentages, dates, periods, quantities, bank accounts, sender domains, identifiers and citations are compared exactly. Checks against your sources make no model call and no search call.
- **No quote, no verdict.** Every verdict other than `unverifiable` carries a quote from the source. `unverifiable` is a valid answer and is never treated as true.
- **A decision you can set.** By default a contradicted high-stakes claim blocks, an unverifiable one is escalated to a person, and a contradicted or partial claim asks for a correction. A `policy` in the request can make the rules stricter and can never loosen them.
- **Instructions inside documents are ignored** and reported under `warnings`.
- **An audit record** with every response: hashes of the inputs, the verdicts and the timing, signed when the service has a signing key.

The same call is available as `POST /verify`, as `client.verify(...)` in the Python SDK and as the `verify` MCP tool, and the three return identical results. Start with [block a bad payment in 5 minutes](examples/verify-before-act/), which has six runnable examples.

### How well does it work

We measure it and publish the misses. See [`evals/`](evals/) and the latest [report](evals/reports/). In short, on 2026-11-22:

- The six demo scenarios return the expected verdicts and decision on REST, the Python SDK and MCP.
- On four sets of documents the checker had not seen, at first contact: it said "verified" wrongly 0 or 1 times per set (0% to 3% of claims that were not true), "contradicted" was right 96% to 100% of the time, and 64% to 82% of verdicts were correct. Most of the rest were abstentions: it answered `unverifiable` when the source did settle the claim, mainly when the claim paraphrased the source.
- Web verification through this endpoint and comparisons with plain search + LLM have not been measured yet, and no number is claimed for them.

### What is real and what is not yet

| | Status |
|---|---|
| Verify against attached text, markdown, CSV, text PDFs and JSON records | Available |
| Exact checks for amounts, percentages, dates and time zones, periods, quantities, bank accounts, lookalike domains, identifiers, legal citations | Available |
| Comparing two documents when a claim says the terms are "the same" | Available |
| allow / correct / escalate / block, with a policy a request can tighten but not loosen | Available |
| Prompt-injection handling for text inside sources | Available (pattern-based; a sensor, not a guarantee) |
| Per-response audit record | Available (returned with the response; hashes only in server logs) |
| Web check of claims the sources do not settle (`web: true`) | Available, not yet measured |
| Paraphrased statements with no figure, date or identifier | Limited: usually `unverifiable` |
| What a cited case holds | Not checked |
| Scanned PDFs (no text layer) | Not supported |
| Connectors (Gmail, ERP, ticketing, drives) | Coming soon |
| Stored document indexes per project | Coming soon |
| Retrieving past audit records by id | Coming soon |

## How It Works

```
search → fetch pages → neural rerank → extract claims → verify → cited answer (streamed)
```

Every answer goes through a multi-step verification pipeline that checks each claim against the source pages it cites, so unsupported claims are flagged instead of passed off as fact.

### Verification & Confidence Scoring

Confidence scores are **evidence-based** — not LLM self-assessed. After the LLM extracts claims and sources, a post-extraction verification engine checks every claim against the actual source page text:

1. **Atomic claim decomposition** — Compound claims are auto-split into individual verifiable facts. "Tesla had $96B revenue and 1.8M deliveries" becomes two atomic claims, each verified independently.
2. **Hybrid retrieval combining keyword and semantic matching** — For each claim, keyword matching finds lexical matches and dense embeddings find semantic matches from source text. Rankings are fused to catch paraphrased evidence that keyword matching alone misses (e.g., "prevents fabricated answers" matching "reduces hallucinations"). Premium tier only, with graceful keyword-only fallback.
3. **Semantic evidence reranking** — Top candidates per claim are reranked by a **purpose-built verification model trained on 1.4M+ claim-evidence pairs** that is retrained as new verification data accumulates. Selects the best supporting evidence, applies contradiction penalties and paraphrase boosts.
4. **Multi-provider search** — Parallel search across multiple providers for broader source diversity. More independent sources = stronger cross-reference = higher confidence.
5. **Domain authority scoring** — 10,000+ domains across 5 tiers (institutional `.gov`/`.edu` → major news → tech journalism → community → low-quality). Scores blend static tiers with real verification data. Domain ranking data: Majestic Million (CC BY 3.0).
6. **Source quote verification** — LLM-extracted quotes verified against actual page text using multi-strategy matching.
7. **Cross-source consensus** — Each claim verified against *all* available page texts. Claims supported by 3+ independent domains get "strong consensus". Single-source claims flagged as "weak".
8. **Contradiction detection** — Claim pairs analyzed for semantic conflicts using topic overlap and contradiction classification. Detected contradictions surfaced in the response and penalize confidence.
9. **Multi-pass consistency** — In thorough mode, claims are cross-checked across independent extraction passes. Claims confirmed by both passes get boosted; inconsistent claims are penalized.
10. **Auto-calibrated confidence** — Multi-factor confidence formula auto-adjusts from real user feedback. Calibration aims to bring predicted confidence closer to observed outcomes over time. Factors: verification rate, domain authority, source count, consensus, domain diversity, claim grounding, source recency, and citation depth.
11. **Per-claim evidence retrieval** — Weak claims get targeted search queries generated by LLM, then searched individually across all providers. Each claim gets its own evidence pool instead of sharing the same corpus.
12. **Counter-query verification** — Verified claims are stress-tested with adversarial "what would disprove this?" search queries. If counter-evidence is found, claim confidence is penalized.
13. **Iterative confidence-gated retrieval** — Thorough mode uses a confidence-gated loop: verify → if weak claims remain → generate targeted query → search → re-verify. Loops up to 3 iterations with early termination when queries repeat or confidence meets threshold.
14. **Live citation health** — On thorough and deep modes, each cited URL is probed server-side and labelled `live` (resolved when checked), `stale` (did not resolve, but an archived copy exists), `dead` (no DNS and no archived copy — possibly fabricated), or `unchecked` (the probe could not run or timed out). Deep-research agents hallucinate a meaningful share of citation URLs; these labels let your agent check what it is citing. Fast mode does not probe URLs.
15. **Content integrity** — Every fetched page is scanned on the raw DOM *before* text extraction. Hidden / non-rendered content (HTML comments, `display:none`, off-screen, zero-font, `hidden`/`aria-hidden`, instruction-shaped meta/alt text, zero-width characters) — where ~70% of in-the-wild prompt injections live — is stripped so the extraction model never sees it, and instruction-shaped text is counted. Each source gets `integrity` (`risk: none|low|high`), each result a `contentRisk` summary. Instruction-directed spans are then surgically redacted from the text handed to the extraction model (`sanitizedSpans`) — research shows removal beats blocking — while the rest of the page is kept. Pass `strict: true` to exclude `high`-risk sources entirely. Deterministic rules, no guard model; on the open eval set (36 benign pages: 12 synthetic hard-benign + 24 real) it produced 0 high-risk false positives — a count on a small set, not a guarantee (95% upper bound ≈ 8% at n=36); raw results in `eval/`. **A signal for your agent's policy layer, not a guarantee** — adaptive attacks can bypass any content filter.
16. **Signed evidence record** — Every stored result has a replayable evidence record at `GET /browse/evidence/{shareId}`: a typed record (retrieval → verification → decision) binding each claim to its sources, each source to the SHA-256 `contentHash` of the exact page text it was verified against, plus the canonical bytes that were signed, their hash, and an **Ed25519 signature** (public key at `GET /browse/evidence/public-key`; SDK: `client.get_evidence(id)` / `LastSearch.verify_evidence(bundle, pem)`). It attests what LastSearch retrieved, verified, and returned, and when — one evidentiary link for your audit trail, **not** a compliance guarantee.

Claims include `verified`, `verificationScore`, `consensusCount`, and `consensusLevel` fields. Sources include `verified`, `authority`, `urlHealth`, and `integrity`. Detected `contradictions`, a `citationHealth` summary, and a `contentRisk` summary are returned at the top level. Agents can use these fields to make trust decisions programmatically.

> **Graceful fallback:** When premium keys are not set, the system runs keyword-only verification. Semantic retrieval and reranking are premium enhancements; without them, results still return using keyword verification.

### Depth Modes

Three depth levels control research thoroughness:

| Depth | Behavior | Use case |
|-------|----------|----------|
| `fast` (default) | Single search → extract → verify pass | Quick lookups, real-time agents |
| `thorough` | Iterative confidence-gated loop (up to 3 passes), per-claim evidence retrieval, counter-query verification, multi-pass consistency checking | Important research, fact-checking |
| `deep` | Premium multi-step agentic research: iterative think-search-extract-evaluate cycles (up to 4 total steps). Gap analysis identifies missing info, generates follow-up queries. Claims/sources merged across steps with final re-verification. Target confidence: 0.85. Requires LastSearch key + sign-in. Falls back to thorough when quota exhausted. | Complex research questions, comprehensive analysis |

```bash
# Thorough mode
curl -X POST https://lastsearch.ai/api/browse/answer \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer ls_xxx" \
  -d '{"query": "What is quantum computing?", "depth": "thorough"}'

# Deep mode (uses premium features)
curl -X POST https://lastsearch.ai/api/browse/answer \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer ls_xxx" \
  -d '{"query": "Compare CRISPR approaches for sickle cell disease", "depth": "deep"}'
```

Deep mode runs iterative think-search-extract-evaluate cycles: each step performs gap analysis to identify what's missing, generates targeted follow-up queries, and merges claims/sources across steps with a final re-verification pass. It targets a confidence threshold of 0.85 (`DEEP_CONFIDENCE_THRESHOLD`) and runs up to 3 follow-up steps (`MAX_FOLLOW_UP_STEPS`, 4 total including the initial pass). Uses semantic reranking, multi-provider search, and multi-pass consistency. Each deep query costs 3x quota (100 deep queries/day). When quota is exhausted, deep mode gracefully falls back to thorough. Without a LastSearch key, deep mode also falls back to thorough.

Deep mode responses include `reasoningSteps` showing the multi-step research process (step number, query, gap analysis, claim count, confidence per step).

### Streaming API

Get real-time progress with per-token answer streaming. The streaming endpoint sends Server-Sent Events (SSE) as each pipeline step completes. Deep mode steps are grouped by research pass for clean progress display:

```bash
curl -N -X POST https://lastsearch.ai/api/browse/answer/stream \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer ls_xxx" \
  -d '{"query": "What is quantum computing?"}'
```

Events: `trace` (progress), `sources` (discovered early), `token` (streamed answer text), `result` (final answer), `done`.

### Retry with Backoff

All external API calls (search providers, LLM, page fetching) automatically retry on transient failures (429 rate limits, 5xx server errors) with exponential backoff and jitter. Auth errors (401/403) fail immediately — no wasted retries.

### Research Memory (Sessions)

Persistent research sessions that accumulate knowledge across multiple queries. Later queries automatically recall prior verified claims, building deeper understanding over time.

> **Sessions require a LastSearch API key (`ls_xxx`)** for identity and ownership. Get a free key at [lastsearch.ai/dashboard](https://lastsearch.ai/dashboard). For MCP, set `LASTSEARCH_API_KEY` env var. For Python SDK, pass `api_key="ls_xxx"`. For REST API, use `Authorization: Bearer ls_xxx`.

```python
# Python SDK
session = client.session("quantum-research")
r1 = session.ask("What is quantum entanglement?")       # 13 claims stored
r2 = session.ask("How is entanglement used in computing?")  # 12 claims recalled!
knowledge = session.knowledge()  # Export all accumulated claims

# Share with other agents or humans
share = session.share()  # Returns shareId + URL
# Another agent forks and continues the research
forked = client.fork_session(share.share_id)
```

```bash
# REST API
curl -X POST https://lastsearch.ai/api/session \
  -H "Authorization: Bearer ls_xxx" \
  -d '{"name": "my-research"}'
# Returns session ID, then:
curl -X POST https://lastsearch.ai/api/session/{id}/ask \
  -H "Authorization: Bearer ls_xxx" \
  -d '{"query": "What is quantum entanglement?"}'

# Share a session publicly
curl -X POST https://lastsearch.ai/api/session/{id}/share \
  -H "Authorization: Bearer ls_xxx"

# Fork a shared session (copies all knowledge)
curl -X POST https://lastsearch.ai/api/session/share/{shareId}/fork \
  -H "Authorization: Bearer ls_xxx"
```

Each session response includes `recalledClaims` and `newClaimsStored`. Sessions can be shared publicly and forked by other agents — enabling collaborative, multi-agent research workflows.

### Query Planning

Complex queries are automatically decomposed into focused sub-queries with intent labels (definition, evidence, comparison, counterargument, technical, historical). Each sub-query targets a different aspect of the question, maximizing source diversity. Simple factual queries skip planning entirely — no added latency.

### Self-Tuning Scores

Parts of the verification pipeline adjust automatically with usage:

- **Domain authority** — Dynamic scoring adjusts domain trust scores as evidence accumulates. Static tier scores dominate initially, then real verification rates take over.
- **Adaptive verification thresholds** — Claim verification thresholds tune per query type based on observed verification rates. Too strict? Loosens up. Too lenient? Tightens.
- **Consensus threshold tuning** — Cross-source agreement thresholds adapt based on query type performance.
- **Confidence weight optimization** — The multi-factor confidence formula rebalances weights per query type when user feedback indicates inaccuracy.
- **Page count optimization** — Source fetch counts adjust based on confidence outcomes per query type.

### Feedback Loop

Submit feedback on results to accelerate learning. Agents and users can rate results as `good`, `bad`, or `wrong` — this feeds directly into the adaptive threshold engine.

```bash
curl -X POST https://lastsearch.ai/api/browse/feedback \
  -H "Content-Type: application/json" \
  -d '{"resultId": "abc123", "rating": "good"}'
```

```python
client.feedback(result_id="abc123", rating="good")
# Or flag a specific wrong claim:
client.feedback(result_id="abc123", rating="wrong", claim_index=2)
```

## Quick Start

### Python SDK

```bash
pip install lastsearch
```

```python
from lastsearch import LastSearch

client = LastSearch(api_key="ls_xxx")

# Research with citations
result = client.ask("What is quantum computing?")
print(result.answer)
print(f"Confidence: {result.confidence:.0%}")
for source in result.sources:
    print(f"  - {source.title}: {source.url}")

# Thorough mode — auto-retries if confidence < 60%
thorough = client.ask("What is quantum computing?", depth="thorough")

# Deep mode — multi-step reasoning with gap analysis (requires LastSearch key)
deep = client.ask("Compare CRISPR approaches for sickle cell disease", depth="deep")
for step in deep.reasoning_steps or []:
    print(f"  Step {step.step}: {step.query} ({step.confidence:.0%})")
```

**LangChain integration:** ([PyPI](https://pypi.org/project/langchain-lastsearch/))

```bash
pip install langchain-lastsearch
```

```python
from langchain_lastsearch import LastSearchAnswerTool, LastSearchSearchTool

# Use with any LangChain agent
tools = [
    LastSearchAnswerTool(api_key="ls_xxx"),   # Verified search with citations
    LastSearchSearchTool(api_key="ls_xxx"),    # Basic web search
]

# Standalone usage
tool = LastSearchAnswerTool(api_key="ls_xxx")
result = tool.invoke({"query": "What is quantum computing?", "depth": "thorough"})
```

5 tools available: `LastSearchSearchTool`, `LastSearchAnswerTool` (verified), `LastSearchExtractTool`, `LastSearchCompareTool`, `LastSearchClarityTool` (aims to reduce hallucinations).

### verify — is this true? (CLI)

```bash
npx verify-anything "The Eiffel Tower is located in Berlin. It is 330 metres tall."
npx verify-anything https://example.com/article      # a page
pbpaste | npx verify-anything                        # a pasted AI answer
npx verify-anything setup                            # adds a `verify` MCP tool to your agents
```

Every claim → `✓ verified / ✗ contradicted / ? unverified` with confidence, source, reason and the exact
evidence span judged. Exit code 1 if anything is contradicted. Source: [LastSearch-HQ/verify](https://github.com/LastSearch-HQ/verify).

### MCP Server (Claude Desktop, Cursor, Windsurf)

```sh
npx lastsearch setup
```

Or manually add to your MCP config:

```json
{
  "mcpServers": {
    "lastsearch": {
      "command": "npx",
      "args": ["-y", "lastsearch"],
      "env": {
        "LASTSEARCH_API_KEY": "ls_xxx"
      }
    }
  }
}
```

> Get a free API key at [lastsearch.ai/dashboard](https://lastsearch.ai/dashboard).

### REST API

```bash
# Basic query
curl -X POST https://lastsearch.ai/api/browse/answer \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer ls_xxx" \
  -d '{"query": "What is quantum computing?"}'

# Thorough mode (auto-retries if confidence < 60%)
curl -X POST https://lastsearch.ai/api/browse/answer \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer ls_xxx" \
  -d '{"query": "What is quantum computing?", "depth": "thorough"}'

# Deep mode (multi-step reasoning)
curl -X POST https://lastsearch.ai/api/browse/answer \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer ls_xxx" \
  -d '{"query": "Compare CRISPR approaches", "depth": "deep"}'
```

### Self-Host

The MCP server and frontend are open-source and can be run locally. The verification engine is a hosted service — all API requests are processed by the LastSearch cloud infrastructure.

```sh
git clone https://github.com/lastsearch-hq/lastsearch.git
cd lastsearch
pnpm install
pnpm dev:web    # Run the frontend locally (API calls go to lastsearch.ai)
```

## API Keys

All API access requires a LastSearch API key (`ls_xxx`). Sign up for free at [lastsearch.ai/dashboard](https://lastsearch.ai/dashboard).

| Method | How | Verification | Limits |
|--------|-----|-------------|--------|
| **LastSearch API Key** (Free) | `Authorization: Bearer ls_xxx` | Full premium — semantic verification, multi-provider, multi-pass consistency | Generous quota with graceful fallback |
| **Hosted for teams** (interest form) | — | — | An interest form, not a paid plan: interested in a hosted version for teams? [Register interest](https://lastsearch.ai/#waitlist). There are no paid plans today; LastSearch is free. |
| **Demo** (website) | No auth needed | Keyword verification | 1 query/hour per IP |

The free tier includes 100 premium queries/day (or ~33 deep queries/day at 3x cost each). When the quota is reached, queries gracefully fall back to keyword verification (or deep falls back to thorough) — still works, just basic matching. Quota resets every 24 hours.

API responses include quota info when using a LastSearch key:
```json
{
  "success": true,
  "result": { ... },
  "quota": { "used": 12, "limit": 100, "premiumActive": true }
}
```

## Project Structure

```
/apps/mcp              MCP server (stdio transport, npm: lastsearch)
/packages/shared       Shared types, Zod schemas, constants
/packages/python-sdk   Python SDK (PyPI: lastsearch)
/src                   React frontend (Vite, port 8080)
/supabase              Database migrations
```

> The verification engine (API server) is in a separate private repository ([lastsearch-hq/lastsearch-engine](https://github.com/lastsearch-hq/lastsearch-engine)) and runs as a hosted service.

## API Endpoints

| Endpoint | Description |
|----------|-------------|
| `POST /verify` | Verify before act: check text or claims against attached sources (and the web when asked); returns allow, correct, escalate or block |
| `POST /browse/search` | Search the web |
| `POST /browse/open` | Fetch and parse a page |
| `POST /browse/extract` | Extract structured claims from a page |
| `POST /browse/answer` | Full pipeline: search + extract + cite. `depth`: `"fast"`, `"thorough"`, or `"deep"` |
| `POST /browse/answer/stream` | Streaming answer via SSE — real-time token streaming + progress events |
| `POST /browse/compare` | Compare raw LLM vs source-checked answer |
| `POST /browse/clarity` | Clarity — answer mode that aims to reduce hallucinations. Three modes: `mode: "prompt"` (enhanced prompts only), `mode: "answer"` (LLM answer, default), `mode: "verified"` (LLM + web fusion). Legacy `verify: true` = `mode: "verified"` |
| `GET /browse/share/:id` | Get a shared result |
| `GET /browse/stats` | Total queries answered |
| `GET /browse/sources/top` | Top cited source domains |
| `GET /browse/analytics/summary` | Usage analytics (authenticated) |
| `POST /session` | Create a research session |
| `POST /session/:id/ask` | Research with session memory (recalls + stores claims) |
| `POST /session/:id/recall` | Query session knowledge without new search |
| `GET /session/:id/knowledge` | Export all session claims |
| `POST /session/:id/share` | Share a session publicly (returns shareId) |
| `GET /session/share/:shareId` | View a shared session (public, no auth) |
| `POST /session/share/:shareId/fork` | Fork a shared session into your account |
| `GET /session/:id` | Get session details |
| `GET /sessions` | List your sessions (authenticated) |
| `DELETE /session/:id` | Delete a session (authenticated) |
| `POST /browse/feedback` | Submit feedback on a result (good/bad/wrong) |
| `GET /browse/learning/stats` | Self-learning engine stats |
| `GET /user/stats` | Your query stats (authenticated) |
| `GET /user/history` | Your query history (authenticated) |
| `DELETE /user/data` | Delete your stored data (see the Privacy Policy for what is covered) |

## MCP Tools

| Tool | Description |
|------|-------------|
| `verify` | Verify before act: check text or claims against attached sources; returns allow, correct, escalate or block with a quote per verdict |
| `search` | Search the web for information on any topic |
| `open` | Fetch and parse a web page into clean text |
| `extract` | Extract structured claims from a page |
| `answer` | Full pipeline: search + extract + cite. `depth`: `"fast"`, `"thorough"`, or `"deep"` |
| `compare` | Compare raw LLM vs source-checked answer |
| `clarity` | Answer mode that aims to reduce hallucinations — three modes: prompt (prompts only), answer (LLM), verified (LLM + web fusion) |
| `session_create` | Create a research session (persistent memory) |
| `session_ask` | Research within a session (recalls prior knowledge) |
| `session_recall` | Query session knowledge without new web search |
| `session_share` | Share a session publicly (returns share URL) |
| `session_knowledge` | Export all claims from a session |
| `session_fork` | Fork a shared session to continue the research |
| `feedback` | Submit feedback on a result to improve accuracy |

## Python SDK

| Method | Description |
|--------|-------------|
| `client.verify(text, sources=, context=, policy=)` | Verify before act: allow, correct, escalate or block, with a quote per verdict |
| `client.search(query)` | Search the web |
| `client.open(url)` | Fetch and parse a page |
| `client.extract(url, query=)` | Extract claims from a page |
| `client.ask(query, depth=)` | Full pipeline with citations. `depth`: `"fast"`, `"thorough"`, or `"deep"` |
| `client.compare(query)` | Raw LLM vs source-checked |
| `client.session(name)` | Create a research session |
| `session.ask(query, depth=)` | Research with memory recall |
| `session.recall(query)` | Query session knowledge |
| `session.knowledge()` | Export all session claims |
| `session.share()` | Share session publicly (returns shareId + URL) |
| `client.get_session(id)` | Resume an existing session by ID |
| `client.list_sessions()` | List all your sessions |
| `client.fork_session(share_id)` | Fork a shared session into your account |
| `session.delete()` | Delete a session |
| `client.feedback(result_id, rating)` | Submit feedback (good/bad/wrong) to improve accuracy |

Async support: `AsyncLastSearch` with the same API.

### Enterprise Search Providers

Use LastSearch with your own data sources instead of — or alongside — public web search. Supports Elasticsearch, Confluence, and custom endpoints. With `data_retention="none"` (`dataRetention: "none"` in the REST API), the result isn't saved to history, the answer cache or training data. Search-provider responses may still be cached for up to 10 minutes, and our hosting provider keeps standard request logs.

```python
# Elasticsearch
result = client.ask("What is our refund policy?", search_provider={
    "type": "elasticsearch",
    "endpoint": "https://es.internal.company.com/kb/_search",
    "authHeader": "Bearer es-token-xxx",
    "index": "docs",
})

# Confluence
result = client.ask("PCI compliance process?", search_provider={
    "type": "confluence",
    "endpoint": "https://company.atlassian.net/wiki/rest/api",
    "authHeader": "Basic base64-creds",
    "spaceKey": "ENG",
})

# dataRetention "none": the result isn't saved to history, the answer cache or training data
result = client.ask("Internal runbooks", search_provider={
    "type": "elasticsearch",
    "endpoint": "https://es.internal.company.com/runbooks/_search",
    "authHeader": "Bearer token",
    "dataRetention": "none",
})
```

```bash
# REST API — enterprise search
curl -X POST https://lastsearch.ai/api/browse/answer \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer ls_xxx" \
  -d '{
    "query": "What is our refund policy?",
    "searchProvider": {
      "type": "elasticsearch",
      "endpoint": "https://es.internal.company.com/kb/_search",
      "authHeader": "Bearer es-token-xxx",
      "index": "docs"
    }
  }'
```

### Response Structure

Every answer includes structured fields for programmatic trust decisions:

```json
{
  "answer": "Quantum computing uses qubits...",
  "confidence": 0.82,
  "shareId": "abc123def456",
  "effectiveDepth": "thorough",
  "claims": [
    {
      "claim": "Qubits can exist in superposition",
      "sources": ["https://en.wikipedia.org/wiki/Qubit"],
      "verified": true,
      "verificationScore": 0.87,
      "consensusCount": 3,
      "consensusLevel": "strong"
    }
  ],
  "sources": [
    {
      "url": "https://en.wikipedia.org/wiki/Qubit",
      "title": "Qubit - Wikipedia",
      "domain": "en.wikipedia.org",
      "quote": "A qubit is the basic unit of quantum information...",
      "verified": true,
      "authority": 0.70
    }
  ],
  "contradictions": [
    {
      "claimA": "Quantum computers are faster for all tasks",
      "claimB": "Quantum advantage only applies to specific problems",
      "topic": "quantum computing performance",
      "nliConfidence": 0.89
    }
  ],
  "reasoningSteps": [
    { "step": 1, "query": "quantum computing basics", "gapAnalysis": "Initial research pass", "claimCount": 8, "confidence": 0.65 },
    { "step": 2, "query": "quantum computing vs classical comparison", "gapAnalysis": "Missing classical vs quantum comparison", "claimCount": 14, "confidence": 0.82 }
  ],
  "trace": [
    { "step": "Search Web", "duration_ms": 423, "detail": "5 results" },
    { "step": "Fetch Pages", "duration_ms": 1205, "detail": "4 pages" }
  ],
  "quota": { "used": 12, "limit": 50, "premiumActive": true }
}
```

**Key fields:**
- `confidence` — evidence-based score (0-1), not LLM self-assessed
- `shareId` — unique ID for sharing this result (use with `/browse/share/:id`)
- `effectiveDepth` — actual depth used (`"fast"`, `"thorough"`, or `"deep"`) — may differ from requested depth due to fallback
- `claims[].verified` — whether the claim was verified against source text
- `claims[].consensusLevel` — `"strong"` (3+ sources), `"moderate"`, or `"weak"`
- `contradictions` — detected conflicts between claims (with confidence score)
- `reasoningSteps` — deep mode only: multi-step research iterations with gap analysis
- `trace` — execution timeline for debugging and monitoring
- `quota` — premium quota usage (LastSearch key users only): `used`, `limit`, `premiumActive`

## Examples

See the [examples/](examples/) directory for ready-to-run agent recipes:

### Verify before act

| Example | Description |
|---------|-------------|
| [verify-before-act/](examples/verify-before-act/) | Quickstart ("block a bad payment in 5 minutes") and six runnable checks: invoice fraud, contract renewal, support refund, legal citations, finance memo, prior authorization |

### Agent Recipes

| Example | Description |
|---------|-------------|
| [research-agent.py](examples/research-agent.py) | Simple research agent with citations |
| [deep-research-agent.py](examples/deep-research-agent.py) | Multi-step deep reasoning with gap analysis |
| [streaming-agent.py](examples/streaming-agent.py) | Real-time SSE streaming with progress events |
| [contradiction-detector.py](examples/contradiction-detector.py) | Surface contradictions across sources |
| [enterprise-search.py](examples/enterprise-search.py) | Custom data sources + `dataRetention: "none"` |
| [code-research-agent.py](examples/code-research-agent.py) | Research libraries/docs before writing code |
| [hallucination-detector.py](examples/hallucination-detector.py) | Compare raw LLM vs source-checked answers |
| [langchain-agent.py](examples/langchain-agent.py) | LastSearch as a LangChain tool |
| [crewai-research-team.py](examples/crewai-research-team.py) | Multi-agent research team with CrewAI |
| [research-session.py](examples/research-session.py) | Research sessions with persistent memory |

### Tutorials

| Tutorial | What You'll Build |
|----------|-------------------|
| [coding-agent/](examples/coding-agent/) | Agent that researches before writing code, to help avoid deprecated libraries |
| [support-agent/](examples/support-agent/) | Agent that verifies answers before responding — escalates when confidence is low |
| [content-agent/](examples/content-agent/) | Agent that writes blog posts where every stat has a citation |
| [fact-checker-bot/](examples/fact-checker-bot/) | Discord bot that checks a claim with `!verify` and `!compare` |
| [is-this-true/](examples/is-this-true/) | Web app — paste any sentence, get a confidence score and sources |
| [debate-settler/](examples/debate-settler/) | CLI tool — two claims battle it out, evidence decides the winner |
| [docs-verifier/](examples/docs-verifier/) | Verify every factual claim in your README or docs |
| [podcast-prep/](examples/podcast-prep/) | Research brief builder for podcast interviews |

## Environment Variables

These are for running the MCP server or frontend locally. The verification engine runs as a hosted service and does not require local configuration.

| Variable | Required | Description |
|----------|----------|-------------|
| `LASTSEARCH_API_KEY` | Yes (MCP) | LastSearch API key (`ls_xxx`) — get one at [lastsearch.ai/dashboard](https://lastsearch.ai/dashboard) |

## Tech Stack

- **API**: Node.js, TypeScript, Fastify, Zod
- **Search**: Multi-provider (parallel search across sources)
- **Parsing**: @mozilla/readability + linkedom
- **AI**: LLM via OpenRouter
- **Caching**: Redis or in-memory with intelligent TTL (time-sensitive queries get shorter TTL)
- **Frontend**: React, Tailwind CSS, shadcn/ui, Framer Motion
- **Verification**: Hybrid keyword + semantic matching with evidence reranking
- **MCP**: @modelcontextprotocol/sdk
- **Python SDK**: httpx, Pydantic
- **Database**: Supabase (PostgreSQL)

## Agent Skills

Pre-built skills that teach AI coding agents (Claude Code, Codex, Cursor, etc.) when and how to use LastSearch:

```bash
npx skills add lastsearch-hq/lastsearch-skills
```

| Skill | What it does |
|-------|-------------|
| [research](https://github.com/lastsearch-hq/lastsearch-skills/tree/main/research) | Answers with citations and estimated confidence |
| [fact-check](https://github.com/lastsearch-hq/lastsearch-skills/tree/main/fact-check) | Compare raw LLM vs source-checked answers, check claims |
| [extract](https://github.com/lastsearch-hq/lastsearch-skills/tree/main/extract) | Structured claim extraction from URLs |
| [sessions](https://github.com/lastsearch-hq/lastsearch-skills/tree/main/sessions) | Multi-query research with persistent knowledge |
| [deep-dive](https://github.com/lastsearch-hq/lastsearch-skills/tree/main/deep-dive) | Multi-step agentic research with reasoning chains and gap analysis |
| [compare-claims](https://github.com/lastsearch-hq/lastsearch-skills/tree/main/compare-claims) | Compare competing claims — source-checked vs raw LLM side-by-side |
| [monitor](https://github.com/lastsearch-hq/lastsearch-skills/tree/main/monitor) | Track evolving topics over time, diff against prior knowledge |
| [cite](https://github.com/lastsearch-hq/lastsearch-skills/tree/main/cite) | Generate formatted citations (APA/MLA) with authority scores |
| [clarity](https://github.com/lastsearch-hq/lastsearch-skills/tree/main/clarity) | Clarity — answer mode that aims to reduce hallucinations, with optional web sources |

[View all skills →](https://github.com/lastsearch-hq/lastsearch-skills)

## Community

- [Discord](https://discord.gg/s8wj7tBAM) — questions, feedback, showcase
- [GitHub Issues](https://github.com/lastsearch-hq/lastsearch/issues) — bugs, feature requests

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for setup instructions, coding conventions, and PR process.

## License

This project uses an open-core model:

| Component | License | What it means |
|-----------|---------|---------------|
| SDKs, MCP server, integrations, frontend (this repo) | [Apache 2.0](LICENSE) | Use freely, modify, redistribute |
| Verification engine (separate private repo) | BSL 1.1 | Hosted service — free to use via API, but source is not public. Converts to Apache 2.0 on 2030-03-25 |

See the [LICENSE](LICENSE) file for details on this repository.

Domain ranking data: [The Majestic Million](https://majestic.com/reports/majestic-million) by Majestic, licensed under [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). The website bundles third-party open-source packages (notices at [lastsearch.ai/third-party-licenses.txt](https://lastsearch.ai/third-party-licenses.txt)) and self-hosts JetBrains Mono and Space Grotesk under the SIL Open Font License 1.1 ([`public/fonts/OFL.txt`](public/fonts/OFL.txt)).
