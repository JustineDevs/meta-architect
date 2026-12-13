import assert from "node:assert/strict";
import test from "node:test";
import { runBoundedFlowRecoveryProbe } from "../src/runtime/flow-probes.js";

test("Flow recovery probe proves bounded timeout recovery and idempotency", () => {
  const receipt = runBoundedFlowRecoveryProbe();
  assert.equal(receipt.status, "PROVEN");
  assert.deepEqual(
    receipt.transitions.map((transition) => transition.name),
    ["dispatch", "timeout", "retry", "completion"],
  );
  assert.equal(receipt.observations.attempts, 2);
  assert.equal(receipt.observations.uniqueSideEffects, 1);
  assert.equal(receipt.observations.duplicatePrevented, true);
  assert.equal(receipt.observations.recoveryState, "completed");
});

test("Flow recovery probe rejects an invalid retry budget", () => {
  assert.throws(() => runBoundedFlowRecoveryProbe({ maxAttempts: 1 }), /maxAttempts/);
});
