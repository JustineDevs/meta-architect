import assert from "node:assert/strict";
import test from "node:test";
import { CASE_STUDY_SCHEMA_VERSION, validateCaseStudyReceipt } from "../src/runtime/case-study.js";

function receipt(overrides = {}) {
  return {
    schemaVersion: CASE_STUDY_SCHEMA_VERSION,
    caseStudyId: "maestro-real-case",
    capability: "$maestro",
    capabilities: ["$maestro"],
    scenario: "A maintainer changes Meta-Architect and runs the affected workflow.",
    userAction: "ma run $maestro",
    expectedOutcome: "The changed capability completes with the expected artifact.",
    observedOutcome: "The capability completed and produced the expected artifact.",
    environment: "Node.js 20, clean Meta-Architect checkout",
    evidence: ["npm run demo:smoke", ".ma/evidence/real-demo-smoke-proof.json"],
    evidenceByCapability: {
      $maestro: ["npm run demo:smoke", ".ma/evidence/real-demo-smoke-proof.json"],
    },
    limitations: "No unsupported vendor claims were made.",
    status: "Proven",
    implementationFingerprint: "a".repeat(64),
    recordedAt: "2026-12-09T00:00:00.000Z",
    ...overrides,
  };
}

test("case-study receipt requires a Proven status and current fingerprint", () => {
  assert.equal(
    validateCaseStudyReceipt(receipt(), { expectedFingerprint: "a".repeat(64) }).valid,
    true,
  );
  assert.equal(validateCaseStudyReceipt(receipt({ status: "Partial" })).valid, true);
  assert.match(
    validateCaseStudyReceipt(receipt(), { expectedFingerprint: "b".repeat(64) }).errors.join("\n"),
    /stale/,
  );
});

test("case-study receipt rejects incomplete evidence", () => {
  const result = validateCaseStudyReceipt(receipt({ evidence: [], observedOutcome: "" }));
  assert.equal(result.valid, false);
  assert.match(result.errors.join("\n"), /evidence/);
  assert.match(result.errors.join("\n"), /observedOutcome/);
});
