import { githubRepositoryIdentity } from "./github-source.js";

const RUBRIC_VERSION = "1";
const DIMENSIONS = [
  ["fit", 35],
  ["evidence", 20],
  ["security", 15],
  ["operations", 10],
  ["maintenance", 10],
  ["migration", 10],
];

function requirement(id, kind, description, source, status, evidence = []) {
  return {
    id,
    class: kind,
    description,
    source,
    importance: "required",
    verification: "source-or-runtime-receipt",
    status,
    evidence,
  };
}

export function deriveSageRequirements({
  idea = "",
  profile = null,
  technologyMatrix = null,
} = {}) {
  const requirements = [
    requirement(
      "REQ-001",
      "Capability",
      idea || "Match the stated project goal",
      "user-goal",
      "VERIFIED",
      ["user-goal"],
    ),
    requirement(
      "REQ-002",
      "Runtime",
      "Operate within the observed project runtime",
      "project-dna",
      profile?.loci?.stack ? "VERIFIED" : "UNKNOWN",
      profile?.loci?.stack?.evidence?.map((item) => item.path) ?? [],
    ),
    requirement(
      "REQ-003",
      "Architecture",
      "Respect observed boundaries and state ownership",
      "project-dna",
      profile?.loci?.bounded_contexts ? "INFERRED" : "UNKNOWN",
      profile?.loci?.bounded_contexts?.evidence?.map((item) => item.path) ?? [],
    ),
    requirement(
      "REQ-004",
      "Compatibility",
      "Preserve existing package and lockfile constraints",
      "technology-matrix",
      technologyMatrix ? "VERIFIED" : "UNKNOWN",
      technologyMatrix ? ["project-index"] : [],
    ),
    requirement(
      "REQ-005",
      "Security",
      "Provide inspectable security and provenance evidence",
      "sage-policy",
      "UNKNOWN",
      ["candidate claim receipts"],
    ),
    requirement(
      "REQ-006",
      "Operations",
      "Expose deployment, recovery, and support evidence",
      "sage-policy",
      "UNKNOWN",
      ["official operations documentation or runtime probe"],
    ),
    requirement(
      "REQ-007",
      "Governance",
      "Verify license and upstream ownership",
      "sage-policy",
      "UNKNOWN",
      ["upstream repository and license"],
    ),
  ];
  return {
    schemaVersion: "1.0.0",
    record_type: "sage_requirements",
    rubricVersion: RUBRIC_VERSION,
    idea,
    requirements,
  };
}

function scoreCandidate(source) {
  const evidenceGrade = String(source.evidenceGrade ?? "MISSING").toUpperCase();
  const verified = evidenceGrade === "VERIFIED";
  const partial = evidenceGrade === "PARTIAL";
  const probe = source.liveProbe ?? {};
  const upstream = source.upstream ?? {};
  const upstreamRepository =
    upstream.repo ??
    source.exactUpstreamMapping ??
    githubRepositoryIdentity(source.repository) ??
    source.repository ??
    probe.repository ??
    source.repo;
  const upstreamDocumentation =
    upstream.docs ??
    source.documentation ??
    probe.documentation ??
    source.homepage ??
    source.endpoint ??
    null;
  const upstreamVersion =
    upstream.version ??
    source.latestVersion ??
    probe.latestVersion ??
    probe.serverVersion ??
    "unknown";
  const upstreamLicense = upstream.license ?? source.license ?? probe.license ?? "unknown";
  const claims = [
    {
      claim: "source-access",
      status: source.evidenceGrade,
      evidence: probe.sampleText ? ["live-probe"] : [],
    },
  ];
  for (const [claim, value, evidence] of [
    ["package-version", source.latestVersion, "official-registry"],
    ["package-license", source.license, "official-registry"],
    ["package-repository", source.repository, "official-registry"],
  ]) {
    if (value) claims.push({ claim, status: "OBSERVED", value, evidence: [evidence] });
  }
  const dimensions = {
    fit: {
      score: verified ? 35 : partial ? 18 : 0,
      reason: verified
        ? "Observed source response is available."
        : "Project fit is not proven by a verified source response.",
    },
    evidence: {
      score: verified ? 20 : partial ? 8 : 0,
      reason: `${source.evidenceGrade} source evidence.`,
    },
    security: {
      score: 0,
      reason:
        "Security posture requires an explicit upstream security claim; source presence is not proof.",
    },
    operations: {
      score: 0,
      reason: "Operational behavior requires a versioned operations claim or runtime probe.",
    },
    maintenance: {
      score: 0,
      reason: "Maintenance signals are not inferred from repository presence.",
    },
    migration: { score: 0, reason: "Migration cost requires project-specific comparison." },
  };
  const total = DIMENSIONS.reduce((sum, [name]) => sum + dimensions[name].score, 0);
  const status =
    evidenceGrade === "CONFLICTING"
      ? "CONFLICTING"
      : verified
        ? "PARTIAL"
        : evidenceGrade === "MISSING"
          ? "MISSING"
          : "PARTIAL";
  return {
    candidate: source.candidate ?? source.repo,
    kind: source.category ?? "technology-source",
    upstream: {
      repo: upstreamRepository,
      docs: upstreamDocumentation,
      version: upstreamVersion,
      license: upstreamLicense,
      commit: upstream.commit ?? source.pinnedCommit ?? probe.commit ?? null,
    },
    provenance: {
      sourceRole: source.sourceRole ?? "unknown",
      sourceId: source.sourceId ?? null,
      registry: source.registry ?? null,
      registryRecord: source.registryRecord ?? null,
      exactUpstreamMapping: source.exactUpstreamMapping ?? null,
    },
    requirements: {},
    claims,
    maintenance: { status: "UNKNOWN" },
    security: { status: "UNKNOWN" },
    operations: { status: "UNKNOWN" },
    tradeoffs: ["This candidate is a source-backed lead, not a production approval."],
    migration: { status: "UNKNOWN" },
    score: { ...dimensions, total, rubricVersion: RUBRIC_VERSION },
    status,
    blockers: [
      ...(evidenceGrade === "CONFLICTING"
        ? ["Conflicting primary evidence must be resolved before promotion."]
        : [
            "Mandatory candidate claims remain unverified: license, security, operations, and migration.",
          ]),
    ],
    nextEvidence: [
      "Exact upstream version or commit",
      "Official license and security documentation",
      "Bounded runtime compatibility probe",
    ],
  };
}

export function buildSageCandidateMatrix({
  idea,
  profile,
  technologyMatrix,
  sourceEntries = [],
} = {}) {
  const requirements = deriveSageRequirements({ idea, profile, technologyMatrix });
  const candidates = sourceEntries.map((source) => {
    const candidate = scoreCandidate(source);
    for (const item of requirements.requirements) {
      candidate.requirements[item.id] = {
        status:
          item.status === "VERIFIED" && source.evidenceGrade === "VERIFIED"
            ? "verified"
            : "partial",
        evidence: item.evidence,
      };
    }
    return candidate;
  });
  candidates.sort(
    (left, right) =>
      right.score.total - left.score.total || left.candidate.localeCompare(right.candidate),
  );
  const recommendation =
    candidates[0] && candidates[0].status === "VERIFIED" ? candidates[0].candidate : null;
  return {
    schemaVersion: "1.0.0",
    record_type: "sage_candidate_matrix",
    rubricVersion: RUBRIC_VERSION,
    requirements,
    candidates,
    recommendation,
    blockers: recommendation
      ? []
      : ["No candidate has all mandatory requirements verified; Sage remains conditional."],
    deterministicInputs: {
      idea,
      profileFingerprint: profile?.fingerprint ?? null,
      sourceCount: sourceEntries.length,
    },
  };
}

export function promoteSageCandidate(
  candidate,
  { commit, version, license, docs, retrievedAt = new Date().toISOString() } = {},
) {
  if (!candidate || candidate.status === "MISSING" || candidate.status === "CONFLICTING") {
    throw new Error("only a non-conflicting candidate can be promoted");
  }
  if (!/^[a-f0-9]{7,64}$/i.test(String(commit ?? ""))) {
    throw new Error("promotion requires a pinned upstream commit");
  }
  if (
    !String(version ?? "").trim() ||
    !String(license ?? "").trim() ||
    !/^https?:\/\//.test(String(docs ?? ""))
  ) {
    throw new Error("promotion requires version, license, and an HTTPS documentation URL");
  }
  return {
    ...candidate,
    upstream: { ...candidate.upstream, commit, version, license, docs },
    sourceLock: { repo: candidate.candidate, commit, version, license, docs, retrievedAt },
    status: "CONDITIONAL",
    blockers: ["Architecture and Vet must still verify project-specific fit and controls."],
    nextEvidence: [
      "project-specific compatibility receipt",
      "security and operations verification",
    ],
  };
}

export { RUBRIC_VERSION };
