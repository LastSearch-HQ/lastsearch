import recorded from "@/data/verifyScenarios.json";
import type { VerifyDecision } from "@/lib/verifyCopy";

// Recorded engine output (scripts/record-verify-demo.py). The site replays it
// and makes no calls to the engine.

export type Verdict = "verified" | "contradicted" | "partial" | "unverifiable";
export type Claim = {
  claim: string; verdict: Verdict; reason: string; correct_value?: string | null;
  sources: Array<{ title?: string | null; url_or_doc_id: string; locator?: string | null; quote: string }>;
};
export type Source = { id: string; title?: string; content?: string; records?: unknown };
export type Case = {
  id: string; label: string; agent: string;
  request: { text: string; context?: { action?: string; high_stakes?: boolean }; sources: Source[] };
  result: { decision: VerifyDecision; claims: Claim[] };
};

const DATA = recorded as unknown as { recorded_on: string; scenarios: Case[] };
export const CASES = DATA.scenarios;
export const RECORDED_ON = new Date(`${DATA.recorded_on}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

export const VERDICT_LABEL: Record<Verdict, string> = {
  verified: "Verified",
  contradicted: "Contradicted",
  partial: "Partly right",
  unverifiable: "Not found",
};
