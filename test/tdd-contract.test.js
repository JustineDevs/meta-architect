import assert from "node:assert/strict";
import test from "node:test";
import {
  createTddBehaviorContract,
  validateTddBehaviorContract,
} from "../src/runtime/tdd-contract.js";

test("TDD contract records observable, negative, safe, and traceable behavior", () => {
  const contract = createTddBehaviorContract({
    objective: "profile a repository without leaking local paths",
    requirement: "profile output is stable and redacted",
    traceability: ["$profile", "project_dna.selfCheck"],
  });
  validateTddBehaviorContract(contract);
  assert.equal(contract.observableExamples.length, 2);
  assert.equal(contract.fixtureSafety.externalSideEffects, "disabled_by_default");
  assert.deepEqual(contract.traceability, ["$profile", "project_dna.selfCheck"]);
});
