export const tddContractSchemaVersion = "0.1.0";

export function createTddBehaviorContract({
  objective = "the requested implementation slice",
  requirement = null,
  negativeCase = "invalid or unauthorized input is rejected without side effects",
  traceability = [],
} = {}) {
  return {
    schemaVersion: tddContractSchemaVersion,
    record_type: "tdd_behavior_contract",
    objective,
    requirement,
    observableExamples: [
      {
        id: "happy-path",
        expected: "the requested user-visible or contract-visible outcome is observable",
      },
      { id: "negative-path", expected: negativeCase },
    ],
    testBoundary: "smallest isolated fixture that exercises the owning contract",
    fixtureSafety: {
      externalSideEffects: "disabled_by_default",
      credentials: "synthetic_or_redacted_only",
      cleanup: "required_and_recorded",
    },
    traceability,
    receiptBoundary:
      "a passing test proves only the recorded examples; untested behavior remains unknown",
    handoff: "$build",
  };
}

export function validateTddBehaviorContract(contract) {
  if (
    !contract ||
    contract.schemaVersion !== tddContractSchemaVersion ||
    contract.record_type !== "tdd_behavior_contract"
  ) {
    throw new Error("invalid TDD behavior contract");
  }
  if (
    contract.observableExamples?.length < 2 ||
    contract.fixtureSafety?.cleanup !== "required_and_recorded"
  ) {
    throw new Error("TDD contract requires positive, negative, and cleanup boundaries");
  }
  return contract;
}
