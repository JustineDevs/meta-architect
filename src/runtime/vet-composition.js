export const vetCompositionSchemaVersion = "0.1.0";

const PACKS = [
  { id: "vet.scope-router", signals: ["scope", "boundary", "authorization"], ownerLane: "vet" },
  {
    id: "vet.threat-model",
    signals: ["trust", "boundary", "asset", "threat", "consequential"],
    ownerLane: "vet",
  },
  {
    id: "vet.api-identity",
    signals: ["api", "auth", "session", "oauth", "cookie", "authorization"],
    ownerLane: "build",
  },
  {
    id: "vet.input-output",
    signals: ["input", "output", "injection", "html", "sql", "shell", "tool"],
    ownerLane: "build",
  },
  {
    id: "vet.secrets-privacy",
    signals: ["secret", "credential", "token", "pii", "privacy", "logging", "redaction"],
    ownerLane: "build",
  },
  {
    id: "vet.supply-chain",
    signals: ["dependency", "package", "license", "provenance", "release", "lockfile"],
    ownerLane: "build",
  },
  {
    id: "vet.webmcp",
    signals: ["mcp", "browser", "origin", "permission", "cross-origin", "tool"],
    ownerLane: "build",
  },
  {
    id: "vet.adversarial-review",
    signals: ["adversarial", "red-team", "assumption", "probe"],
    ownerLane: "vet",
    requiresAuthorization: true,
  },
  {
    id: "vet.incident-readiness",
    signals: ["incident", "detect", "contain", "recovery", "retention"],
    ownerLane: "vet",
  },
];

function words(value) {
  return new Set(
    String(value ?? "")
      .toLowerCase()
      .match(/[a-z0-9][a-z0-9-]{2,}/g) ?? [],
  );
}

export function createVetCompositionPlan({
  subject = "current workspace",
  objective = "security review",
  assets = [],
  boundaries = [],
  authorized = false,
  fingerprint = null,
} = {}) {
  const intent = words([subject, objective, ...assets, ...boundaries].join(" "));
  const selected = PACKS.filter(
    (pack) => pack.id === "vet.scope-router" || pack.signals.some((signal) => intent.has(signal)),
  ).map((pack) => ({
    pack: pack.id,
    ownerLane: pack.ownerLane,
    matchedSignals: pack.signals.filter((signal) => intent.has(signal)),
    status:
      pack.requiresAuthorization && !authorized
        ? "blocked_pending_authorization"
        : "ready_for_bounded_review",
    evidenceBoundary: "capability_selection_is_not_security_evidence",
    requiredEvidence: [
      "asset and boundary",
      "fresh observation",
      "verification method",
      "residual risk",
    ],
    authorization: pack.requiresAuthorization
      ? authorized
        ? "explicitly recorded"
        : "required before any probe"
      : "not required for static review",
  }));
  return {
    schemaVersion: vetCompositionSchemaVersion,
    record_type: "vet_skill_composition_plan",
    subject,
    objective,
    fingerprint,
    selected,
    nativeBaseline: PACKS.map(({ id }) => id),
    externalSkills: "optional_research_only",
    executionPolicy: {
      mutateSkillSources: false,
      offensiveProbes: authorized ? "bounded_and_non_destructive" : "disabled",
      unverifiedOutput: "cannot_clear_vet",
      remediationOwner: "$build_or_owning_lane",
    },
    blockers: selected
      .filter((pack) => pack.status.startsWith("blocked"))
      .map((pack) => `${pack.pack}: ${pack.authorization}`),
  };
}

export function validateVetCompositionPlan(plan) {
  if (
    !plan ||
    plan.schemaVersion !== vetCompositionSchemaVersion ||
    plan.record_type !== "vet_skill_composition_plan"
  ) {
    throw new Error("invalid Vet skill composition plan");
  }
  if (!Array.isArray(plan.selected) || !Array.isArray(plan.nativeBaseline)) {
    throw new Error("Vet skill composition plan requires selected and nativeBaseline arrays");
  }
  if (plan.executionPolicy?.unverifiedOutput !== "cannot_clear_vet") {
    throw new Error("Vet composition must reject unverified output");
  }
  return plan;
}

export function mergeVetFindings(findings = []) {
  const merged = new Map();
  for (const finding of findings) {
    const key = [finding.asset, finding.boundary, finding.category, finding.attackPath].join("\0");
    const existing = merged.get(key);
    if (!existing) {
      merged.set(key, {
        ...finding,
        sources: [...new Set([...(finding.sources ?? []), finding.skill].filter(Boolean))],
        evidence: [...(finding.evidence ?? [])],
      });
      continue;
    }
    existing.sources = [
      ...new Set([...existing.sources, finding.skill, ...(finding.sources ?? [])].filter(Boolean)),
    ];
    existing.evidence = [...new Set([...existing.evidence, ...(finding.evidence ?? [])])];
    if (["high", "critical"].includes(String(finding.severity ?? "").toLowerCase())) {
      existing.severity = finding.severity;
    }
  }
  return [...merged.values()];
}
