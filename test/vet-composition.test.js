import assert from "node:assert/strict";
import test from "node:test";
import {
  createVetCompositionPlan,
  mergeVetFindings,
  validateVetCompositionPlan,
} from "../src/runtime/vet-composition.js";

test("Vet selects native capabilities from the observed surface", () => {
  const plan = createVetCompositionPlan({
    subject: "public MCP API with OAuth and dependency changes",
    assets: ["tokens", "tenant data"],
    boundaries: ["browser origin", "trust boundary"],
  });
  validateVetCompositionPlan(plan);
  const selected = new Set(plan.selected.map((item) => item.pack));
  assert.ok(selected.has("vet.scope-router"));
  assert.ok(selected.has("vet.api-identity"));
  assert.ok(selected.has("vet.supply-chain"));
  assert.ok(selected.has("vet.webmcp"));
  assert.equal(plan.executionPolicy.unverifiedOutput, "cannot_clear_vet");
});

test("adversarial capability cannot run without authorization", () => {
  const plan = createVetCompositionPlan({ objective: "red-team adversarial assumption review" });
  const pack = plan.selected.find((item) => item.pack === "vet.adversarial-review");
  assert.equal(pack.status, "blocked_pending_authorization");
  assert.equal(plan.executionPolicy.offensiveProbes, "disabled");
  assert.ok(plan.blockers.length > 0);
});

test("Vet merges duplicate findings without losing provenance", () => {
  const merged = mergeVetFindings([
    {
      skill: "api-review",
      asset: "users",
      boundary: "public-api",
      category: "auth",
      attackPath: "missing auth",
      severity: "medium",
      evidence: ["route.ts"],
    },
    {
      skill: "threat-model",
      asset: "users",
      boundary: "public-api",
      category: "auth",
      attackPath: "missing auth",
      severity: "high",
      evidence: ["threat.md"],
    },
  ]);
  assert.equal(merged.length, 1);
  assert.deepEqual(merged[0].sources, ["api-review", "threat-model"]);
  assert.equal(merged[0].severity, "high");
});
