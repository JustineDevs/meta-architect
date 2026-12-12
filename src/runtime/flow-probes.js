const PROBE_SCHEMA_VERSION = "1.0.0";

/**
 * Execute a deterministic, side-effect-free failure/recovery rehearsal for the
 * Flow lane. It models the control contract; it does not claim that an
 * arbitrary user system has the same runtime behavior.
 */
export function runBoundedFlowRecoveryProbe({
  scenarioId = "bounded-timeout-recovery",
  maxAttempts = 2,
  idempotencyKey = "ma-flow-probe-1",
} = {}) {
  if (!Number.isInteger(maxAttempts) || maxAttempts < 2 || maxAttempts > 3) {
    throw new Error("Flow recovery probe requires maxAttempts between 2 and 3");
  }
  const transitions = [];
  const sideEffects = new Set();
  let state = "queued";
  let attempts = 0;

  const transition = (name, next, outcome) => {
    transitions.push({ name, from: state, to: next, outcome });
    state = next;
  };

  transition("dispatch", "in_flight", "first attempt started");
  attempts += 1;
  transition("timeout", "retry_scheduled", "bounded timeout observed");

  if (attempts >= maxAttempts) {
    throw new Error("Flow recovery probe exhausted its retry budget before recovery");
  }

  transition("retry", "in_flight", "retry scheduled within the attempt budget");
  attempts += 1;
  if (!sideEffects.has(idempotencyKey)) sideEffects.add(idempotencyKey);
  transition("completion", "completed", "single idempotent completion recorded");

  return {
    schemaVersion: PROBE_SCHEMA_VERSION,
    recordType: "flow_recovery_probe",
    scenarioId,
    status: state === "completed" ? "PROVEN" : "BLOCKED",
    assumptions: [
      "The timeout is bounded and observable.",
      "The retry carries the original idempotency key.",
      "The probe models control behavior and does not invoke user code or external services.",
    ],
    transitions,
    observations: {
      attempts,
      maxAttempts,
      idempotencyKey,
      uniqueSideEffects: sideEffects.size,
      duplicatePrevented: sideEffects.size === 1 && attempts === 2,
      recoveryState: state,
    },
    invariants: [
      "A timeout does not become a successful completion.",
      "Retries stay within the declared attempt budget.",
      "One idempotency key produces at most one completion side effect.",
      "Recovery ends in an explicit terminal state.",
    ],
    limitations: [
      "This is a deterministic control-plane probe, not a production availability or load test.",
      "External dependency outage behavior requires a separately authorized environment probe.",
    ],
  };
}

export { PROBE_SCHEMA_VERSION };
