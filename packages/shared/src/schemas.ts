import { z } from "zod";

export const BrowseSourceSchema = z.object({
  url: z.string().url(),
  title: z.string(),
  domain: z.string(),
  quote: z.string(),
  verified: z.boolean().optional(),
  authority: z.number().min(0).max(1).optional(),
});

export const NLIScoreSchema = z.object({
  entailment: z.number(),
  contradiction: z.number(),
  neutral: z.number(),
  label: z.enum(["entailment", "neutral", "contradiction"]),
});

export const BrowseClaimSchema = z.object({
  claim: z.string(),
  sources: z.array(z.string()),
  verified: z.boolean().optional(),
  verificationScore: z.number().min(0).max(1).optional(),
  consensusCount: z.number().int().optional(),
  consensusLevel: z.enum(["strong", "moderate", "weak", "none"]).optional(),
  nliScore: NLIScoreSchema.optional(),
});

export const TraceStepSchema = z.object({
  step: z.string(),
  duration_ms: z.number(),
  detail: z.string().optional(),
});

export const ContradictionSchema = z.object({
  claimA: z.string(),
  claimB: z.string(),
  topic: z.string(),
  nliConfidence: z.number().min(0).max(1).optional(),
});

export const ReasoningStepSchema = z.object({
  step: z.number().int(),
  query: z.string(),
  gapAnalysis: z.string(),
  claimCount: z.number().int(),
  confidence: z.number().min(0).max(1),
});

export const BrowseResultSchema = z.object({
  answer: z.string(),
  claims: z.array(BrowseClaimSchema),
  sources: z.array(BrowseSourceSchema),
  confidence: z.number().min(0).max(1),
  trace: z.array(TraceStepSchema),
  contradictions: z.array(ContradictionSchema).optional(),
  reasoningSteps: z.array(ReasoningStepSchema).optional(),
});

export const SearchRequestSchema = z.object({
  query: z.string().min(1).max(500),
  limit: z.number().int().min(1).max(20).optional().default(5),
});

const urlWithProtocol = z.string().transform((v) =>
  v.match(/^https?:\/\//) ? v : `https://${v}`
).pipe(z.string().url());

export const OpenRequestSchema = z.object({
  url: urlWithProtocol,
});

export const ExtractRequestSchema = z.object({
  url: urlWithProtocol,
  query: z.string().max(500).optional(),
});

// ── Search Provider schema (Enterprise) ──

export const SearchProviderConfigSchema = z.object({
  type: z.enum(["tavily", "brave", "elasticsearch", "confluence", "custom"]),
  endpoint: z.string().url().optional(),
  authHeader: z.string().max(2000).optional(),
  index: z.string().max(200).optional(),
  spaceKey: z.string().max(200).optional(),
  dataRetention: z.enum(["normal", "none"]).optional().default("normal"),
});

export const AnswerRequestSchema = z.object({
  query: z.string().min(1).max(500),
  depth: z.enum(["fast", "thorough", "deep"]).optional().default("fast"),
  sessionId: z.string().max(36).optional(),
  searchProvider: SearchProviderConfigSchema.optional(),
  /** Exclude sources whose content-integrity risk is "high" from extraction. */
  strict: z.boolean().optional(),
});

export const CompareRequestSchema = z.object({
  query: z.string().min(1).max(500),
  provider: z.enum(["perplexity", "tavily", "exa", "you", "brave", "raw_llm"]).optional().default("raw_llm"),
});

// ── Research Memory schemas ──

export const CreateSessionSchema = z.object({
  name: z.string().min(1).max(100),
});

export const SessionAskSchema = z.object({
  query: z.string().min(1).max(500),
  depth: z.enum(["fast", "thorough", "deep"]).optional().default("fast"),
});

export const RecallSchema = z.object({
  query: z.string().min(1).max(500),
  limit: z.number().int().min(1).max(50).optional().default(10),
});

// ── Premium Quota schema ──

export const PremiumQuotaSchema = z.object({
  used: z.number().int().min(0),
  limit: z.number().int().min(0),
  premiumActive: z.boolean(),
});

// ── Clarity (Anti-Hallucination) schema ──

export const ClarityRequestSchema = z.object({
  prompt: z.string().min(1).max(2000),
  context: z.string().max(50000).optional(),
  intent: z.enum(["factual_question", "document_qa", "content_generation", "agent_pipeline", "code_generation", "general"]).optional(),
  mode: z.enum(["prompt", "answer", "verified"]).optional(),
  depth: z.enum(["fast", "thorough", "deep"]).optional(),
  /** @deprecated Use mode instead. verify=true is equivalent to mode="verified". */
  verify: z.boolean().optional(),
});

// ── Feedback schema ──

export const FeedbackRequestSchema = z.object({
  resultId: z.string().min(1).max(36),
  rating: z.enum(["good", "bad", "wrong"]),
  claimIndex: z.number().int().min(0).optional(),
});

// ─── verify-before-act ───────────────────────────────────────────────
const VerifyVerdictSchema = z.enum(["verified", "contradicted", "unverifiable", "partial"]);

export const VerifySourceSchema = z.object({
  id: z.string().min(1).max(100),
  title: z.string().max(200).optional(),
  type: z.enum(["text", "markdown", "csv", "json", "pdf"]).optional(),
  /** Text, markdown, CSV or JSON as a string. */
  content: z.string().max(400_000).optional(),
  /** Structured records passed as JSON (an object or an array of objects). */
  records: z.unknown().optional(),
  /** A PDF, base64-encoded. */
  content_base64: z.string().max(8_000_000).optional(),
  url: z.string().max(2000).optional(),
}).refine((s) => s.content !== undefined || s.records !== undefined || s.content_base64 !== undefined, { message: "Each source needs 'content', 'records' or 'content_base64'" });

export const VerifyPolicySchema = z.object({
  high_stakes: z.object({ block_on: z.array(VerifyVerdictSchema).max(4).optional(), escalate_on: z.array(VerifyVerdictSchema).max(4).optional() }).optional(),
  default: z.object({ block_on: z.array(VerifyVerdictSchema).max(4).optional(), escalate_on: z.array(VerifyVerdictSchema).max(4).optional() }).optional(),
  correct_on: z.array(VerifyVerdictSchema).max(4).optional(),
  min_confidence: z.number().min(0).max(1).optional(),
});

export const VerifyRequestSchema = z.object({
  /** Free text the agent is about to act on; checkable sentences become claims. */
  text: z.string().max(50_000).optional(),
  /** Claims to check as given. */
  claims: z.array(z.union([
    z.string().min(1).max(2000),
    z.object({ id: z.string().max(100).optional(), text: z.string().min(1).max(2000), high_stakes: z.boolean().optional() }),
  ])).max(50).optional(),
  /** The caller's own documents and records for this request. Not stored. */
  sources: z.array(VerifySourceSchema).max(20).optional(),
  /** Also check the public web. Default: only when no sources are given. */
  web: z.boolean().optional(),
  context: z.object({
    action: z.string().max(200).optional(),
    high_stakes: z.boolean().optional(),
    timezone: z.string().max(64).optional(),
    currency: z.string().length(3).optional(),
  }).passthrough().optional(),
  policy: VerifyPolicySchema.optional(),
  depth: z.enum(["fast", "thorough"]).optional(),
}).refine((d) => !!d.text?.trim() || !!d.claims?.length, { message: "Provide 'text' or 'claims'" });
