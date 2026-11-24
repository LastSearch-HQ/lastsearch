export type BrowseSource = {
  url: string;
  title: string;
  domain: string;
  quote: string;
  verified?: boolean;
  authority?: number;
  /** ISO date (YYYY-MM-DD) when the source was published. null if unknown. */
  publishedDate?: string;
  /** Age of the source in days (computed from publishedDate). undefined if date unknown. */
  sourceAge?: number;
  /** Whether this source is considered outdated for the query context. */
  outdated?: boolean;
  /**
   * Liveness of the citation URL, verified server-side:
   * - "live": the URL resolves right now
   * - "stale": doesn't resolve but was archived once (link rot)
   * - "dead": doesn't resolve and was never archived (likely fabricated)
   * - "unchecked": health could not be determined
   */
  urlHealth?: "live" | "stale" | "dead" | "unchecked";
  /**
   * Structural content-integrity signal for this source, computed on the raw
   * DOM before text extraction. Hidden / non-rendered content is stripped so
   * the extraction model never sees it; this reports what was found so the
   * caller's policy layer can decide. Not a guarantee — adaptive attacks can
   * bypass any content filter.
   */
  integrity?: {
    /** Hidden / non-rendered nodes with text that were stripped. */
    hiddenContent: number;
    /** Instruction-shaped (AI-directed) spans found, hidden or visible. */
    instructionSpans: number;
    /** Instruction-shaped spans that were hidden/non-rendered — the strongest signal. */
    hiddenInstructions: number;
    /** Instruction-directed spans redacted from the text handed to extraction. */
    sanitizedSpans?: number;
    risk: "none" | "low" | "high";
  };
  /** SHA-256 of the fetched page text this source was verified against (evidence record). */
  contentHash?: string;
};

export type NLIScore = {
  /** Probability that evidence supports this claim */
  entailment: number;
  /** Probability that evidence contradicts this claim */
  contradiction: number;
  /** Probability that evidence is unrelated */
  neutral: number;
  /** Winning label */
  label: "entailment" | "neutral" | "contradiction";
};

export type BrowseClaim = {
  claim: string;
  sources: string[];
  verified?: boolean;
  verificationScore?: number;
  consensusCount?: number;
  consensusLevel?: "strong" | "moderate" | "weak" | "none";
  /** NLI semantic entailment score (when available) */
  nliScore?: NLIScore;
};

export type TraceStep = {
  step: string;
  duration_ms: number;
  detail?: string;
};

export type Contradiction = {
  claimA: string;
  claimB: string;
  topic: string;
  /** NLI contradiction confidence (0-1) when available */
  nliConfidence?: number;
};

export type ReasoningStep = {
  step: number;
  query: string;
  gapAnalysis: string;
  claimCount: number;
  confidence: number;
};

export type BrowseResult = {
  answer: string;
  claims: BrowseClaim[];
  sources: BrowseSource[];
  confidence: number;
  trace: TraceStep[];
  contradictions?: Contradiction[];
  /** Multi-step reasoning steps (deep mode only) */
  reasoningSteps?: ReasoningStep[];
  shareId?: string;
  effectiveDepth?: "fast" | "thorough" | "deep";
  /** Warning when sources are outdated or time-sensitive info may be stale. */
  temporalWarning?: string;
  /**
   * Citation health summary — counts of source URLs by liveness. Every cited
   * URL is probed server-side so callers can trust that citations resolve.
   */
  citationHealth?: {
    live: number;
    stale: number;
    dead: number;
    unchecked: number;
  };
  /**
   * Result-level content-integrity summary across all fetched sources.
   * "high" = at least one source carried hidden instruction-shaped text.
   */
  contentRisk?: {
    risk: "none" | "low" | "high";
    flaggedSources: number;
    hiddenInstructions: number;
  };
};

export type SearchRequest = {
  query: string;
  limit?: number;
};

export type OpenRequest = {
  url: string;
};

export type ExtractRequest = {
  url: string;
  query?: string;
};

export type AnswerRequest = {
  query: string;
  depth?: "fast" | "thorough" | "deep";
  sessionId?: string;
  searchProvider?: SearchProviderConfig;
  /** Exclude sources whose content-integrity risk is "high" from extraction. */
  strict?: boolean;
};

// ── Search Provider (Enterprise) ──

export type SearchProviderConfig = {
  /** Provider type: internet (tavily/brave) or enterprise (elasticsearch/confluence/custom) */
  type: "tavily" | "brave" | "elasticsearch" | "confluence" | "custom";
  /** Endpoint URL (for enterprise providers) */
  endpoint?: string;
  /** Auth header value (e.g. "Bearer xxx" or "Basic xxx") */
  authHeader?: string;
  /** Elasticsearch index name */
  index?: string;
  /** Confluence space key */
  spaceKey?: string;
  /** Data retention mode — "none" skips all caching and storage */
  dataRetention?: "normal" | "none";
};

// ── Research Memory ──

export type Session = {
  id: string;
  name: string;
  userId?: string;
  claimCount: number;
  queryCount: number;
  createdAt: string;
  updatedAt: string;
};

export type KnowledgeEntry = {
  id: string;
  sessionId: string;
  claim: string;
  sources: string[];
  verified: boolean;
  confidence: number;
  originQuery: string;
  createdAt: string;
};

export type SessionAskRequest = {
  query: string;
  depth?: "fast" | "thorough" | "deep";
};

export type RecallRequest = {
  query: string;
  limit?: number;
};

// ── Clarity (Anti-Hallucination) ──

export type ClarityIntent = "factual_question" | "document_qa" | "content_generation" | "agent_pipeline" | "code_generation" | "general";

export type ClarityTechnique =
  | "uncertainty_permission"
  | "direct_quote_grounding"
  | "citation_then_verify"
  | "chain_of_verification"
  | "step_back_abstraction"
  | "source_attribution"
  | "external_knowledge_restriction";

/**
 * Clarity mode:
 * - "prompt": Returns only the enhanced system + user prompts (no LLM call, no web search).
 *   Use this when you want your own LLM (e.g. Claude) to answer using the anti-hallucination prompts.
 * - "answer": Calls LLM with anti-hallucination prompts, returns answer + claims. Fast, no internet.
 * - "verified": Calls LLM + browse pipeline in parallel, fuses the best of both with source-backed claims.
 */
export type ClarityMode = "prompt" | "answer" | "verified";

export type ClarityRequest = {
  prompt: string;
  /** Optional context documents to ground the prompt against */
  context?: string;
  /** Force a specific intent instead of auto-detecting */
  intent?: ClarityIntent;
  /** Clarity mode: "prompt" (prompts only), "answer" (LLM answer), "verified" (LLM + web fusion) */
  mode?: ClarityMode;
  /** @deprecated Use mode instead. When true, equivalent to mode="verified". */
  verify?: boolean;
};

export type ClarityClaim = {
  claim: string;
  /** "llm" = from Clarity LLM only, "source" = from web pipeline only, "confirmed" = LLM claim backed by sources */
  origin: "llm" | "source" | "confirmed";
  sources: string[];
  verified?: boolean;
  verificationScore?: number;
};

export type ClarityResult = {
  /** The original prompt */
  original: string;
  /** Auto-detected or user-specified intent */
  intent: ClarityIntent;
  /** The LLM-generated answer (empty string when mode="prompt") */
  answer: string;
  /** Extracted claims with origin tracking (empty when mode="prompt") */
  claims: ClarityClaim[];
  /** Sources (empty when mode != "verified") */
  sources: BrowseSource[];
  /** Confidence (0 when mode="prompt", LLM-assessed when mode="answer", evidence-based when mode="verified") */
  confidence: number;
  /** Which anti-hallucination techniques were applied */
  techniques: ClarityTechnique[];
  /** Detected hallucination risks */
  risks: string[];
  /** Whether web verification was performed */
  verified: boolean;
  /** The mode used: "prompt", "answer", or "verified" */
  mode: ClarityMode;
  /** Execution trace */
  trace: TraceStep[];
  /** The anti-hallucination system prompt (for transparency) */
  systemPrompt: string;
  /** The rewritten user prompt */
  userPrompt: string;
  /** Contradictions found between LLM claims and sources (verified mode only) */
  contradictions?: Contradiction[];
};

// ── Feedback ──

export type FeedbackRequest = {
  resultId: string;
  rating: "good" | "bad" | "wrong";
  claimIndex?: number;
};

// ── Compare ──

export type CompareProvider = "perplexity" | "tavily" | "exa" | "you" | "brave" | "raw_llm";

export type CompareRequest = {
  query: string;
  provider?: CompareProvider;
};

export type CompareCompetitorResult = {
  provider: CompareProvider;
  label: string;
  answer: string;
  sources: number;
  citations: { url: string; title: string }[];
  latency_ms: number;
};

// ── Premium Quota ──

export type PremiumQuota = {
  /** Number of premium queries used in current period */
  used: number;
  /** Maximum premium queries allowed per period */
  limit: number;
  /** Whether premium features (NLI, multi-provider) are currently active */
  premiumActive: boolean;
};

export type ApiResponse<T> =
  | { success: true; result: T; quota?: PremiumQuota; disclaimer?: string }
  | { success: false; error: string };

// ─── verify-before-act ───────────────────────────────────────────────
export type VerifyVerdict = "verified" | "contradicted" | "unverifiable" | "partial";
export type VerifyDecision = "allow" | "correct" | "escalate" | "block";

export interface VerifySourceRef {
  title: string;
  /** The URL for a web source, or the caller's source id for a private one. */
  url_or_doc_id: string;
  /** The words the verdict rests on, as they appear in the source. */
  quote: string;
  retrieved_at: string;
  locator?: string;
  /** "verbatim": a span of the source text. "field": one field of a structured record, named by `locator`. */
  quote_kind?: "verbatim" | "field";
}

export interface VerifyCheck {
  kind: string;
  claim_value?: string;
  outcome: "supported" | "contradicted" | "partial" | "unverifiable";
  detail: string;
  correct_value?: string;
  source?: VerifySourceRef;
  more_sources?: VerifySourceRef[];
  confidence: number;
}

export interface VerifyClaimResult {
  id: string;
  claim: string;
  verdict: VerifyVerdict;
  correct_value?: string;
  sources: VerifySourceRef[];
  /** 0–1. An algorithmic estimate of how firmly the evidence binds to the claim, not a probability of truth. */
  confidence: number;
  reason: string;
  high_stakes: boolean;
  checks: VerifyCheck[];
  checked_against: "sources" | "web" | "none";
}

export interface VerifyPolicy {
  high_stakes: { block_on: VerifyVerdict[]; escalate_on: VerifyVerdict[] };
  default: { block_on: VerifyVerdict[]; escalate_on: VerifyVerdict[] };
  correct_on: VerifyVerdict[];
  min_confidence: number;
  /** Actions the server always treats as high stakes. Set by the server, not by requests. */
  high_stakes_actions: string[];
}

export interface VerifyResult {
  decision: VerifyDecision;
  decision_reasons: Array<{ claim_id: string; verdict: VerifyVerdict; rule: string }>;
  corrections: Array<{ claim_id: string; claim: string; correct_value?: string; reason: string }>;
  claims: VerifyClaimResult[];
  summary: { claims: number; verified: number; contradicted: number; partial: number; unverifiable: number };
  policy: VerifyPolicy;
  warnings: Array<{ source_id: string; kind: string; detail: string }>;
  audit: {
    record: Record<string, unknown>;
    canonical: string;
    hash: string;
    hash_algorithm: "sha256";
    signature: string | null;
    signed: boolean;
    algorithm: "ed25519";
    key_id: string | null;
  };
  engine: { version: string; checks: string[] };
  duration_ms: number;
}
