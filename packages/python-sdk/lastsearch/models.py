"""Pydantic models matching @browse/shared types."""

from __future__ import annotations

from typing import Literal

from pydantic import BaseModel, Field


class SourceIntegrity(BaseModel):
    """Per-source content-integrity signal computed on the raw DOM."""
    hidden_content: int = Field(0, alias="hiddenContent")
    instruction_spans: int = Field(0, alias="instructionSpans")
    hidden_instructions: int = Field(0, alias="hiddenInstructions")
    sanitized_spans: int = Field(0, alias="sanitizedSpans")
    risk: Literal["none", "low", "high"] = "none"

    model_config = {"populate_by_name": True}


class EvidenceBundle(BaseModel):
    """Signed, replayable evidence record for one answer (GET /browse/evidence/{id})."""
    record: dict
    canonical: str
    hash: str
    hash_algorithm: str = Field("sha256", alias="hashAlgorithm")
    canonicalization: str
    signature: str | None = None
    signed: bool = False
    algorithm: str = "ed25519"
    key_id: str | None = Field(None, alias="keyId")

    model_config = {"populate_by_name": True}


class ContentRisk(BaseModel):
    """Result-level content-integrity summary across fetched sources."""
    risk: Literal["none", "low", "high"] = "none"
    flagged_sources: int = Field(0, alias="flaggedSources")
    hidden_instructions: int = Field(0, alias="hiddenInstructions")

    model_config = {"populate_by_name": True}


class BrowseSource(BaseModel):
    url: str
    title: str
    domain: str
    quote: str
    verified: bool | None = None
    authority: float | None = None
    published_date: str | None = Field(None, alias="publishedDate")
    source_age: int | None = Field(None, alias="sourceAge")
    outdated: bool | None = None
    # Liveness of the citation URL, verified server-side: "live" (resolves now),
    # "stale" (link rot — archived once), "dead" (never archived, likely
    # fabricated), or "unchecked".
    url_health: Literal["live", "stale", "dead", "unchecked"] | None = Field(
        None, alias="urlHealth"
    )
    # Structural content-integrity signal (hidden/non-rendered content stripped
    # before extraction; instruction-shaped text counted). Not a guarantee.
    integrity: SourceIntegrity | None = None
    # SHA-256 of the fetched page text this source was verified against
    content_hash: str | None = Field(None, alias="contentHash")

    model_config = {"populate_by_name": True}


class CitationHealth(BaseModel):
    """Counts of cited source URLs by liveness."""
    live: int = 0
    stale: int = 0
    dead: int = 0
    unchecked: int = 0


class NLIScore(BaseModel):
    """NLI semantic entailment score."""
    entailment: float
    contradiction: float
    neutral: float
    label: Literal["entailment", "neutral", "contradiction"]


class BrowseClaim(BaseModel):
    claim: str
    sources: list[str]
    verified: bool | None = None
    verification_score: float | None = Field(None, alias="verificationScore")
    consensus_count: int | None = Field(None, alias="consensusCount")
    consensus_level: Literal["strong", "moderate", "weak", "none"] | None = Field(None, alias="consensusLevel")
    nli_score: NLIScore | None = Field(None, alias="nliScore")

    model_config = {"populate_by_name": True}


class TraceStep(BaseModel):
    step: str
    duration_ms: int
    detail: str | None = None


class Contradiction(BaseModel):
    claim_a: str = Field(alias="claimA")
    claim_b: str = Field(alias="claimB")
    topic: str
    nli_confidence: float | None = Field(None, alias="nliConfidence")

    model_config = {"populate_by_name": True}


class ReasoningStep(BaseModel):
    """Multi-step reasoning step (deep mode only)."""
    step: int
    query: str
    gap_analysis: str = Field(alias="gapAnalysis")
    claim_count: int = Field(alias="claimCount")
    confidence: float

    model_config = {"populate_by_name": True}


class BrowseResult(BaseModel):
    answer: str
    claims: list[BrowseClaim]
    sources: list[BrowseSource]
    confidence: float = Field(ge=0, le=1)
    trace: list[TraceStep] = []
    contradictions: list[Contradiction] | None = None
    reasoning_steps: list[ReasoningStep] | None = Field(None, alias="reasoningSteps")
    share_id: str | None = Field(None, alias="shareId")
    effective_depth: str | None = Field(None, alias="effectiveDepth")
    temporal_warning: str | None = Field(None, alias="temporalWarning")
    citation_health: CitationHealth | None = Field(None, alias="citationHealth")
    content_risk: ContentRisk | None = Field(None, alias="contentRisk")

    model_config = {"populate_by_name": True}


class ClarityClaim(BaseModel):
    """A claim from Clarity with origin tracking."""
    claim: str
    origin: Literal["llm", "source", "confirmed"]
    sources: list[str] = []
    verified: bool | None = None
    verification_score: float | None = Field(None, alias="verificationScore")

    model_config = {"populate_by_name": True}


class ClarityResult(BaseModel):
    """Clarity — anti-hallucination answer engine result.

    Three modes:
    - mode="prompt": Returns only enhanced system + user prompts. No LLM call, no internet.
      Use when your own LLM (e.g. Claude) should answer using the anti-hallucination prompts.
    - mode="answer" (default): LLM-only answer with anti-hallucination techniques. Fast, no internet.
    - mode="verified": LLM answer + web-verified pipeline, fused into one answer with source-backed claims.
    """
    original: str
    intent: Literal["factual_question", "document_qa", "content_generation", "agent_pipeline", "code_generation", "general"]
    answer: str
    claims: list[ClarityClaim] = []
    sources: list[BrowseSource] = []
    confidence: float = Field(ge=0, le=1)
    techniques: list[str]
    risks: list[str] = []
    verified: bool = False
    mode: Literal["prompt", "answer", "verified"] = "answer"
    trace: list[TraceStep] = []
    system_prompt: str = Field(alias="systemPrompt")
    user_prompt: str = Field(alias="userPrompt")
    contradictions: list[Contradiction] | None = None

    model_config = {"populate_by_name": True}


class SearchProviderConfig(BaseModel):
    """Enterprise search provider configuration."""
    type: Literal["tavily", "brave", "elasticsearch", "confluence", "custom"]
    endpoint: str | None = None
    auth_header: str | None = Field(None, alias="authHeader")
    index: str | None = None
    space_key: str | None = Field(None, alias="spaceKey")
    data_retention: Literal["normal", "none"] | None = Field("normal", alias="dataRetention")

    model_config = {"populate_by_name": True}


class PremiumQuota(BaseModel):
    """Premium verification quota info returned with answer responses."""
    used: int
    limit: int
    premium_active: bool = Field(alias="premiumActive")
    resets_in_seconds: int | None = Field(default=None, alias="resetsInSeconds")

    model_config = {"populate_by_name": True}


class SearchResult(BaseModel):
    url: str
    title: str
    snippet: str
    score: float


class PageResult(BaseModel):
    title: str
    content: str
    excerpt: str
    site_name: str | None = Field(None, alias="siteName")
    byline: str | None = None

    model_config = {"populate_by_name": True}


class CompareRawLLM(BaseModel):
    provider: str = "raw_llm"
    label: str = "Raw LLM"
    answer: str
    sources: int = 0
    citations: list[dict[str, str]] = []
    latency_ms: int = 0


class CompareEvidenceBacked(BaseModel):
    answer: str
    sources: int
    claims: int
    confidence: float
    citations: list[BrowseSource]
    claim_details: list[BrowseClaim] = Field(alias="claimDetails")
    trace: list[TraceStep]

    model_config = {"populate_by_name": True}


class CompareResult(BaseModel):
    query: str
    provider: str = "raw_llm"
    competitor: CompareRawLLM = Field(alias="competitor")
    evidence_backed: CompareEvidenceBacked

    model_config = {"populate_by_name": True}


# ── Research Memory models ──


class Session(BaseModel):
    id: str
    name: str
    user_id: str | None = Field(None, alias="userId")
    claim_count: int = Field(0, alias="claimCount")
    query_count: int = Field(0, alias="queryCount")
    created_at: str = Field(alias="createdAt")
    updated_at: str = Field(alias="updatedAt")

    model_config = {"populate_by_name": True}


class KnowledgeEntry(BaseModel):
    id: str
    session_id: str = Field(alias="sessionId")
    claim: str
    sources: list[str]
    verified: bool = False
    confidence: float = 0
    origin_query: str = Field(alias="originQuery")
    created_at: str = Field(alias="createdAt")

    model_config = {"populate_by_name": True}


class SessionAskResult(BrowseResult):
    """BrowseResult extended with session metadata."""
    session: dict | None = None


class RecallResult(BaseModel):
    session: dict
    entries: list[KnowledgeEntry]
    count: int


# ─── verify-before-act ───────────────────────────────────────────────


class VerifySource(BaseModel):
    """One document or record set to check against. Used for the request only; not stored by LastSearch."""

    id: str
    title: str | None = None
    type: Literal["text", "markdown", "csv", "json", "pdf"] | None = None
    content: str | None = None
    records: object | None = None
    content_base64: str | None = None

    @classmethod
    def from_file(cls, path: str, *, id: str | None = None, title: str | None = None) -> "VerifySource":
        """Read a local file as a source: .json, .csv, .md, .txt (text) or .pdf (text PDFs only)."""
        import base64
        import json
        import os

        name = os.path.basename(path)
        ext = os.path.splitext(name)[1].lower()
        sid = id or name
        if ext == ".pdf":
            with open(path, "rb") as f:
                return cls(id=sid, title=title or name, type="pdf", content_base64=base64.b64encode(f.read()).decode("ascii"))
        with open(path, encoding="utf-8") as f:
            text = f.read()
        if ext == ".json":
            return cls(id=sid, title=title or name, type="json", records=json.loads(text))
        kind = {".csv": "csv", ".md": "markdown", ".markdown": "markdown"}.get(ext, "text")
        return cls(id=sid, title=title or name, type=kind, content=text)


class VerifySourceRef(BaseModel):
    """Where a verdict comes from: the quote and the place it was read."""

    title: str
    url_or_doc_id: str
    quote: str
    retrieved_at: str
    locator: str | None = None
    quote_kind: Literal["verbatim", "field"] | None = None


class VerifyCheck(BaseModel):
    kind: str
    claim_value: str | None = None
    outcome: Literal["supported", "contradicted", "partial", "unverifiable"]
    detail: str
    correct_value: str | None = None
    source: VerifySourceRef | None = None
    more_sources: list[VerifySourceRef] | None = None
    confidence: float = Field(ge=0, le=1)


class VerifyClaim(BaseModel):
    id: str
    claim: str
    verdict: Literal["verified", "contradicted", "unverifiable", "partial"]
    correct_value: str | None = None
    sources: list[VerifySourceRef] = []
    confidence: float = Field(ge=0, le=1)
    reason: str
    high_stakes: bool = False
    checks: list[VerifyCheck] = []
    checked_against: Literal["sources", "web", "none"] = "none"


class VerifyPolicy(BaseModel):
    high_stakes: dict[str, list[str]]
    default: dict[str, list[str]]
    correct_on: list[str]
    min_confidence: float = 0
    high_stakes_actions: list[str] = []


class VerifyAudit(BaseModel):
    """Hashes, verdicts and timings for this call. Signed when the service has a signing key."""

    record: dict
    canonical: str
    hash: str
    hash_algorithm: str = "sha256"
    signature: str | None = None
    signed: bool = False
    algorithm: str = "ed25519"
    key_id: str | None = None


class VerifyResult(BaseModel):
    decision: Literal["allow", "correct", "escalate", "block"]
    decision_reasons: list[dict] = []
    corrections: list[dict] = []
    claims: list[VerifyClaim] = []
    summary: dict[str, int] = {}
    policy: VerifyPolicy | None = None
    warnings: list[dict] = []
    audit: VerifyAudit | None = None
    engine: dict = {}
    duration_ms: float = 0
    disclaimer: str = ""

    @property
    def allowed(self) -> bool:
        """True only when the decision is "allow"."""
        return self.decision == "allow"

