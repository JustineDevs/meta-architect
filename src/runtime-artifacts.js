import fs from "node:fs/promises";
import path from "node:path";
import { ensureDir, writeFileIfMissing } from "./fs-utils.js";
import { getRepoRoot, getRuntimeWritePath } from "./paths.js";
import { computeImplementationFingerprint } from "./runtime/case-study.js";
import { ensureRuntimeSubsystems } from "./runtime/runtime-state.js";

const runtimeDirs = ["context", "specs", "plans"];

function renderProjectContext({ idea = null }) {
  return [
    "# Project Context",
    "",
    `Updated: ${new Date().toISOString()}`,
    "",
    "## Contract status",
    "",
    "APPROVED HLD baseline; implementation readiness still requires downstream lane evidence.",
    "",
    "## Current Brief",
    "",
    idea ?? 'No project brief captured yet. Run `ma idea "..."` first.',
    "",
    "## Source Of Truth",
    "",
    "- `.ma/decisions.json` tracks gate and decision history",
    "- `.ma/release.json` tracks release-state fields",
    "- `.ma/runbook.md` defines the local helper workflow",
    "",
    "## Next Recommended Trigger",
    "",
    idea ? "`$maestro`" : "`ma idea`",
    "",
  ].join("\n");
}

function renderRuntimeSummary(summary) {
  if (!summary) {
    return [];
  }

  return [
    "## Runtime Context",
    "",
    `- guidance sources: ${summary.guidanceSourceCount}`,
    `- guidance include roots: ${summary.guidanceIncludeRoots}`,
    `- continuity sessions: ${summary.continuitySessionCount}`,
    `- continuity notes present: ${summary.continuityHasNotes}`,
    `- compatibility hooks: ${summary.compatibilityHookCount}`,
    `- runtime hook events: ${summary.runtimeHookCount}`,
    `- configured runtime hooks: ${summary.configuredRuntimeHookCount}`,
    `- workers: ${summary.workerCount}`,
    `- tasks: ${summary.taskCount}`,
    `- pending mailbox proposals: ${summary.pendingMailboxCount}`,
    `- workspaces: ${summary.workspaceCount}`,
    `- recorded decisions: ${summary.decisionCount}`,
    `- manager runs: ${summary.managerRunCount}`,
    `- active manager runs: ${summary.activeManagerRunCount}`,
    `- waiting-review manager runs: ${summary.waitingReviewManagerRunCount}`,
    `- maestro global status: ${summary.maestroGlobalStatus}`,
    `- maestro runtime tracks: ${summary.maestroTrackCount}`,
    `- active autonomy ask-only reasons: ${summary.activeAutonomyAskOnlyCount}`,
    `- active autonomy stall patterns: ${summary.activeAutonomyStallPatternCount}`,
    `- active autonomy hook enabled: ${summary.activeAutonomyHookEnabled}`,
    `- semantic recording layers: ${summary.semanticRecordingLayerCount}`,
    `- default core capabilities: ${summary.semanticDefaultCoreCount}`,
    `- learning loop domains: ${summary.learningLoopDomainCount}`,
    `- learning loop records: ${summary.learningLoopRecordCount}`,
    `- prompt strategy technique families: ${summary.promptStrategyTechniqueFamilyCount}`,
    `- prompt strategy lane policies: ${summary.promptStrategyLaneCount}`,
    `- context economy applies-to surfaces: ${summary.contextEconomyAppliesToCount}`,
    `- context economy exact-preserve rules: ${summary.contextEconomyPreserveExactCount}`,
    `- context economy safety valves: ${summary.contextEconomySafetyValveCount}`,
    `- Obsidian bridge records as: ${summary.obsidianBridgeRecordsAs}`,
    `- Obsidian bridge never records as: ${summary.obsidianBridgeNeverRecordsAs}`,
    `- Obsidian queued plugin requests: ${summary.obsidianBridgeQueuedRequestCount}`,
    `- Obsidian note selections: ${summary.obsidianBridgeNoteSelectionCount}`,
    `- Obsidian tag graph claims: ${summary.obsidianBridgeTagGraphClaimCount}`,
    `- workspace virtualizer records as: ${summary.workspaceVirtualizerRecordsAs}`,
    `- code graph rehearse max steps: ${summary.codeGraphRehearseMaxSteps}`,
    `- skills registry universal targets: ${summary.skillsRegistryUniversalTargetCount}`,
    `- skills registry non-universal targets: ${summary.skillsRegistryNonUniversalTargetCount}`,
    `- capability composition entries: ${summary.capabilityCompositionCount}`,
    `- workspace context channels: ${summary.workspaceContextChannelCount}`,
    `- workspace effectiveness ready: ${summary.workspaceEffectivenessReady}`,
    `- workspace effectiveness checks: ${summary.workspaceEffectivenessCheckCount}`,
    `- semantic receipts: ${summary.semanticReceiptCount}`,
    `- Obsidian semantic role: ${summary.obsidianSemanticRole}`,
    `- Obsidian records as: ${summary.obsidianRecordsAs}`,
    `- build status: ${summary.buildStatus}`,
    `- missing runtime artifacts: ${summary.missingArtifacts.length}`,
    `- invalid runtime artifacts: ${summary.invalidArtifacts.length}`,
    "",
  ];
}

function renderListSection(title, items, fallback = "None.") {
  return [
    `## ${title}`,
    "",
    ...(items.length === 0 ? [fallback] : items.map((item) => `- ${item}`)),
    "",
  ];
}

function renderKeyValueSection(title, entries, fallback = "None.") {
  const lines = [`## ${title}`, ""];
  if (entries.length === 0) {
    lines.push(fallback, "");
    return lines;
  }

  for (const [label, value] of entries) {
    lines.push(`- ${label}: ${value}`);
  }
  lines.push("");
  return lines;
}

function renderSharedDecisionSections({
  decision,
  status,
  evidence = [],
  blockers = [],
  nextAllowedTriggers = [],
}) {
  return [
    "## Decision",
    "",
    decision,
    "",
    "## Status",
    "",
    status,
    "",
    ...renderListSection("Evidence", evidence),
    ...renderListSection("Blockers", blockers),
    ...renderListSection("Next Allowed Triggers", nextAllowedTriggers, "`$maestro`"),
  ];
}

function formatManagerHelper(helper) {
  return `${helper.skill}: ${helper.objective} [${helper.status}]`;
}

function formatManagerGate(gate) {
  return `${gate.skill}: ${gate.objective} [${gate.status}]`;
}

function renderManagerSection(managerRun) {
  if (!managerRun) {
    return [];
  }

  const lines = [
    "## Manager Run",
    "",
    `- id: ${managerRun.id}`,
    `- state: ${managerRun.state}`,
    `- mode: ${managerRun.mode}`,
    `- next action: ${managerRun.nextAction}`,
  ];

  if (managerRun.decision) {
    lines.push(`- decision provider: ${managerRun.decision.provider ?? "unknown"}`);
    lines.push(`- selected action: ${managerRun.decision.choice ?? "none"}`);
    if (managerRun.decision.confidence !== null && managerRun.decision.confidence !== undefined) {
      lines.push(`- decision confidence: ${managerRun.decision.confidence}`);
    }
  }

  if (managerRun.dispatchPlan.helpers.length > 0) {
    lines.push("- helper dispatch:");
    lines.push(
      ...managerRun.dispatchPlan.helpers.map((item) => `  - ${formatManagerHelper(item)}`),
    );
  }

  if (managerRun.dispatchPlan.gated.length > 0) {
    lines.push("- gated dispatch:");
    lines.push(...managerRun.dispatchPlan.gated.map((item) => `  - ${formatManagerGate(item)}`));
  }

  if (managerRun.dispatchPlan.team) {
    lines.push("- team dispatch:");
    lines.push(`  - title: ${managerRun.dispatchPlan.team.title}`);
    lines.push(`  - objective: ${managerRun.dispatchPlan.team.objective}`);
    if (managerRun.dispatchPlan.team.createdTaskIds.length > 0) {
      lines.push(`  - created tasks: ${managerRun.dispatchPlan.team.createdTaskIds.join(", ")}`);
    }
  }

  if (managerRun.pendingReview.proposalPath) {
    lines.push(`- pending review: ${managerRun.pendingReview.proposalPath}`);
  }

  lines.push("");
  return lines;
}

function renderBuildContextBoundaries(runtimeSummary) {
  if (!runtimeSummary) {
    return [];
  }

  return [
    "## Context Boundaries",
    "",
    "- Virtual workspace output is context only; it must not be counted as production proof.",
    `- virtual workspace records as: ${runtimeSummary.workspaceVirtualizerRecordsAs}`,
    `- virtual workspace never records as: ${runtimeSummary.workspaceVirtualizerNeverRecordsAs}`,
    `- virtual workspace source mutation allowed: ${runtimeSummary.workspaceVirtualizerSourceMutationAllowed}`,
    "- Code-graph rehearsal is a bounded read-only preview; it must not unlock source mutation or release promotion.",
    `- code graph rehearsal records as: ${runtimeSummary.codeGraphRehearseRecordsAs}`,
    `- code graph rehearsal max steps: ${runtimeSummary.codeGraphRehearseMaxSteps}`,
    `- code graph rehearsal source mutation allowed: ${runtimeSummary.codeGraphRehearseSourceMutationAllowed}`,
    "- Exported skills are compatibility payloads; canonical authority stays with `$maestro` or the owning lane.",
    `- skills registry canonical dir: ${runtimeSummary.skillsRegistryCanonicalDir}`,
    `- exported skills may mutate release state: ${runtimeSummary.skillsRegistryReleaseMutationAllowed}`,
    `- Obsidian context records as: ${runtimeSummary.obsidianRecordsAs}`,
    `- Obsidian bridge records as: ${runtimeSummary.obsidianBridgeRecordsAs}`,
    "- Obsidian/vault-derived claims are brain context, not build evidence.",
    "",
  ];
}

function renderArchitectureSpec({ idea, blueprint, runtimeSummary, implementationFingerprint }) {
  const evidence = blueprint.evidence ?? [
    `Workload assumptions: ${
      (blueprint.workloadAssumptions ?? [])
        .map((item) =>
          typeof item === "string"
            ? item
            : `${item.metric}=${item.range} ${item.unit} (${item.confidence})`,
        )
        .join(", ") || "baseline assumptions only"
    }`,
    `Suggested stack count: ${blueprint.suggestedStack.length}`,
  ];
  return [
    "# Architecture Spec",
    "",
    `Updated: ${new Date().toISOString()}`,
    "",
    "## Contract status",
    "",
    "APPROVED HLD baseline; implementation readiness still requires downstream lane evidence.",
    `Design fingerprint: ${implementationFingerprint ?? "not recorded"}`,
    "",
    ...renderSharedDecisionSections({
      decision: blueprint.decision ?? "Approve the first bounded architecture direction.",
      status: blueprint.status ?? "APPROVED",
      evidence,
      blockers: blueprint.blockers ?? [],
      nextAllowedTriggers: blueprint.nextAllowedTriggers ?? ["`$sage`"],
    }),
    "## Problem Statement",
    "",
    idea,
    "",
    "## Blueprint Summary",
    "",
    blueprint.summary,
    "",
    "## Suggested Stack",
    "",
    ...blueprint.suggestedStack.map((item) => `- ${item}`),
    "",
    "## Workload Assumptions",
    "",
    "| Metric | Range | Unit | Confidence | Evidence |",
    "| --- | --- | --- | --- | --- |",
    ...(blueprint.workloadAssumptions ?? []).map((item) => {
      if (typeof item === "string")
        return `| baseline | ${item} | n/a | ASSUMPTION | task contract |`;
      return `| ${item.metric} | ${item.range} | ${item.unit} | ${item.confidence} | ${item.evidence} |`;
    }),
    "",
    "## Architecture Style Review",
    "",
    `Catalog: ${(blueprint.architectureStyleCatalog ?? []).join(", ") || "not recorded"}`,
    `Selection rule: ${blueprint.architectureStyleSelectionRule ?? "not recorded"}`,
    `Reference: ${blueprint.architectureReference?.repo ?? "not recorded"}`,
    "",
    "## Observed Application Boundaries",
    "",
    "These boundaries come from the read-only project profile. They are not package dependency claims.",
    "",
    "| Boundary | Production evidence |",
    "| --- | --- |",
    ...((blueprint.applicationArchitecture?.nodes ?? []).length
      ? blueprint.applicationArchitecture.nodes.map(
          (node) =>
            `| ${node.label} | ${node.evidence
              .slice(0, 3)
              .map((item) => `\`${item}\``)
              .join(
                ", ",
              )}${node.evidence.length > 3 ? ` (+${node.evidence.length - 3} more)` : ""} |`,
        )
      : ["| No production boundary established | Profile evidence is insufficient |"]),
    "",
    "## Application Flow",
    "",
    "```mermaid",
    renderApplicationArchitectureDiagram(blueprint.applicationArchitecture),
    "```",
    "",
    `Profile confidence: ${blueprint.applicationArchitecture?.confidence ?? "UNKNOWN"}`,
    `Profile unknowns: ${(blueprint.applicationArchitecture?.unknowns ?? []).join("; ") || "none recorded"}`,
    "",
    ...renderListSection("Rejected Alternatives", blueprint.rejectedAlternatives ?? []),
    ...renderListSection("Open Questions", blueprint.openQuestions ?? []),
    "## Intended Outcome",
    "",
    blueprint.outcome,
    "",
    ...renderRuntimeSummary(runtimeSummary),
  ].join("\n");
}

function renderApplicationArchitectureDiagram(architecture = null) {
  const nodes = architecture?.nodes ?? [];
  const edges = architecture?.edges ?? [];
  if (!nodes.length) {
    return [
      "flowchart LR",
      '  unknown["Application boundaries not established"]',
      '  evidence["More production-source evidence required"]',
      "  unknown -. evidence needed .-> evidence",
    ].join("\n");
  }
  const lines = ["flowchart LR"];
  for (const node of nodes) {
    lines.push(`  ${node.id}["${node.label.replace(/"/g, "'")}"]`);
  }
  for (const edge of edges) {
    lines.push(`  ${edge.from} -->|${edge.reason.replace(/\|/g, "/")}| ${edge.to}`);
  }
  if (!edges.length) lines.push('  note["Relationships not verified"]');
  return lines.join("\n");
}

function renderLowLevelDesign({
  idea,
  runtimeSummary,
  implementationFingerprint,
  applicationArchitecture = null,
  technologies = [],
}) {
  const observedNodes = applicationArchitecture?.nodes ?? [];
  const components = observedNodes.length
    ? observedNodes.map((node) => [
        node.label,
        node.evidence.slice(0, 3).join(", "),
        "Observed production boundary; responsibility remains bounded to the cited source surface.",
      ])
    : [
        [
          "Unresolved application boundary",
          "<profile evidence>",
          "Do not implement against this placeholder until production boundaries are established.",
        ],
      ];
  return [
    "# Low-Level Design",
    "",
    `Updated: ${new Date().toISOString()}`,
    "",
    "## Contract status",
    "",
    "PROPOSAL — generated from the approved architecture baseline; implementation readiness still requires lane evidence and a current case study.",
    `Design fingerprint: ${implementationFingerprint ?? "not recorded"}`,
    "",
    "## Scope",
    "",
    idea,
    "",
    "## Component ownership",
    "",
    "| Component | Location | Responsibility |",
    "| --- | --- | --- |",
    ...components.map(
      ([name, location, responsibility]) => `| ${name} | \`${location}\` | ${responsibility} |`,
    ),
    "",
    "## Technology bindings",
    "",
    ...(technologies.length
      ? technologies.map(
          (technology) =>
            `- **${technology.name}** — ${technology.description ?? "Declared or detected technology"}; evidence: ${technology.evidence ?? "not recorded"}${technology.usageFiles?.length ? `; production usage: ${technology.usageFiles.slice(0, 5).join(", ")}` : "; production usage not established"}.`,
        )
      : ["- No technology bindings were confidently observed."]),
    "",
    "## Interfaces and errors",
    "",
    "| Interface | Input | Output | Failure behavior |",
    "| --- | --- | --- | --- |",
    "| CLI command | validated argv | structured result or user-facing status | reject unknown/unsafe options before mutation |",
    "| Lane transition | current release state + evidence | next status + receipt | fail closed when prerequisite status or artifact is missing |",
    "| Evidence source | source endpoint + bounded query | provenance-bearing evidence | mark PARTIAL/MISSING; discovery cannot unlock a gate |",
    "",
    "## State and invariants",
    "",
    "- Lane order is `$arch -> $sage -> $flow -> $vet -> $vibe -> $build`.",
    "- A downstream lane cannot promote its status when its prerequisite is not satisfied.",
    "- Project state is written under `.ma/`; credentials are never written to receipts or generated context.",
    "- External writes, deployment, destructive operations, and approval gates remain explicit boundaries.",
    "",
    "## Boundary flow",
    "",
    "```mermaid",
    renderApplicationArchitectureDiagram(applicationArchitecture),
    "```",
    "",
    "## Primary sequence",
    "",
    "```mermaid",
    "sequenceDiagram",
    "  participant U as User",
    "  participant C as CLI",
    "  participant L as Lane",
    "  participant S as .ma state",
    "  U->>C: run lane",
    "  C->>L: validate prerequisites",
    "  L->>S: read current state",
    "  L->>S: write receipt and status",
    "  S-->>C: next allowed trigger",
    "  C-->>U: result and evidence",
    "```",
    "",
    "## Failure and recovery",
    "",
    "- Missing evidence: preserve the prior state, write a blocker, and keep the lane active.",
    "- Invalid runtime artifact: stop before mutation and direct the user to repair/setup.",
    "- Interrupted execution: resume from the persisted `.ma` state rather than replaying an unverified claim.",
    "- Stale design: compare the implementation/case-study fingerprint before release promotion.",
    "",
    "## Test mapping",
    "",
    "| Requirement | Verification |",
    "| --- | --- |",
    "| Prerequisite enforcement | lane and build-gate tests |",
    "| State persistence | runtime-state and full-flow tests |",
    "| Evidence provenance | Sage/source-registry tests |",
    "| Recovery behavior | case-study receipt and failure-path tests |",
    "",
    ...renderRuntimeSummary(runtimeSummary),
  ].join("\n");
}

function renderEvidenceSpec({
  idea,
  sourceEntries,
  technologyMatrix,
  verified,
  blockers,
  runtimeSummary,
  candidateMatrix = null,
}) {
  const status = verified ? "VERIFIED" : sourceEntries.length > 0 ? "PARTIAL" : "MISSING";
  const evidenceGrade = verified ? "VERIFIED" : sourceEntries.length > 0 ? "PARTIAL" : "MISSING";
  const lines = [
    "# Evidence Spec",
    "",
    `Updated: ${new Date().toISOString()}`,
    "",
    ...renderSharedDecisionSections({
      decision: verified
        ? "Approve the current source-backed stack direction."
        : "Evidence remains incomplete; keep the recommendation conditional.",
      status,
      evidence: sourceEntries.map((source) => `${source.repo} (${source.category})`),
      blockers,
      nextAllowedTriggers: verified ? ["`$flow`"] : ["`$sage`"],
    }),
    "## Probe Basis",
    "",
    idea,
    "",
    ...renderKeyValueSection("Evidence Grade", [["grade", evidenceGrade]]),
    "## Technology Inventory",
    "",
    ...(technologyMatrix?.technologies?.length
      ? technologyMatrix.technologies.map(
          (technology) =>
            `- ${technology.name}@${technology.versionSpec} (${technology.dependencyType}) — capability evidence: ${technology.evidence.status}; recommendation: ${technology.recommendation.status}`,
        )
      : ["No project technology matrix was available; run `ma context refresh`."]),
    "",
    `Project variables observed in package scripts: ${(technologyMatrix?.projectConfigurationVariables ?? []).join(", ") || "none detected"}`,
    "Technology-specific capabilities and variables remain blocked until `$sage` maps them to official evidence.",
    "",
    "## Exact Upstream Mapping",
    "",
    "## Candidate Research",
    "",
    `- rubric: ${candidateMatrix?.rubricVersion ?? "not recorded"}`,
    `- candidates compared: ${candidateMatrix?.candidates?.length ?? 0}`,
    `- recommendation: ${candidateMatrix?.recommendation ?? "none; mandatory evidence remains unresolved"}`,
    ...(candidateMatrix?.blockers ?? []).map((item) => `- blocker: ${item}`),
    "",
    ...(sourceEntries.length === 0
      ? ["No upstream mappings recorded."]
      : sourceEntries.map((source) => `- ${source.repo} -> ${source.endpoint}`)),
    "",
    "## Sources",
    "",
  ];

  if (sourceEntries.length === 0) {
    lines.push("No approved evidence sources configured.", "");
  } else {
    for (const source of sourceEntries) {
      lines.push(`- ${source.repo} (${source.category})`);
      lines.push(`  - endpoint: ${source.endpoint}`);
      if (source.liveProbe?.sampleText) {
        lines.push(`  - live probe: ${source.liveProbe.sampleText}`);
      } else if (source.liveProbe?.reason) {
        lines.push(`  - live probe: ${source.liveProbe.reason}`);
      } else if (source.liveProbe?.error) {
        lines.push(`  - live probe error: ${source.liveProbe.error}`);
      }
    }
    lines.push("");
  }

  lines.push(...renderRuntimeSummary(runtimeSummary));
  return lines.join("\n");
}

function renderLogicSpec(logicMap) {
  return [
    "# Logic Spec",
    "",
    `Updated: ${new Date().toISOString()}`,
    "",
    ...renderSharedDecisionSections({
      decision:
        logicMap.decision ?? "Validate the current behavioral model before later gates proceed.",
      status: logicMap.status ?? (logicMap.blockers.length === 0 ? "GREEN" : "RED"),
      evidence: logicMap.evidence ?? logicMap.actors.map((actor) => `actor: ${actor}`),
      blockers: logicMap.blockers,
      nextAllowedTriggers: logicMap.nextAllowedTriggers ?? [logicMap.nextTrigger ?? "`$vet`"],
    }),
    ...renderListSection("State Map", logicMap.stateMap ?? logicMap.states),
    "## Transition Matrix",
    "",
    "| Transition | Preconditions | Result | Failure | Owner |",
    "| --- | --- | --- | --- | --- |",
    ...(logicMap.transitions ?? []).map(
      (item) =>
        `| ${item.name} | ${item.preconditions} | ${item.result} | ${item.failure} | ${item.owner} |`,
    ),
    "",
    ...renderListSection("Invariants", logicMap.invariants ?? []),
    ...renderListSection("Race and Irreversible Edges", logicMap.raceRisks ?? []),
    ...renderListSection("Failure Matrix", logicMap.failureMatrix ?? []),
    ...renderListSection("Failure Flows", logicMap.failureFlows ?? []),
    ...(logicMap.runtimeSummary ? renderRuntimeSummary(logicMap.runtimeSummary) : []),
  ].join("\n");
}

function renderSecuritySpec({
  finding,
  auditCount,
  cveCount,
  runtimeSummary,
  nextTrigger = "`$vibe`",
  compositionPlan = null,
}) {
  return [
    "# Security Spec",
    "",
    `Updated: ${new Date().toISOString()}`,
    "",
    ...renderSharedDecisionSections({
      decision:
        finding.unresolved === false
          ? "Security posture is acceptable for the current bounded release step."
          : "Security review remains provisional until explicit approval evidence exists.",
      status: finding.unresolved === false ? "GREEN" : "PENDING",
      evidence: [`severity: ${finding.severity}`, `summary: ${finding.summary}`],
      blockers: finding.unresolved
        ? ["Security review evidence has not been explicitly approved yet."]
        : [],
      nextAllowedTriggers: [nextTrigger],
    }),
    ...renderListSection("Trust Boundaries", finding.trustBoundaries ?? []),
    ...renderListSection("Accepted Risks", finding.acceptedRisks ?? []),
    ...renderListSection("Attack Paths", finding.attackPaths ?? []),
    ...renderListSection("Required Controls", finding.requiredControls ?? []),
    ...renderListSection("Verification Steps", finding.verificationSteps ?? []),
    ...(compositionPlan
      ? [
          "## Native Vet Composition",
          "",
          `Selected packs: ${compositionPlan.selected.map((item) => item.pack).join(", ") || "none"}`,
          "",
          "Capability selection is planning evidence only; unverified specialist output cannot clear Vet.",
          "",
          ...renderListSection("Composition Blockers", compositionPlan.blockers ?? []),
        ]
      : []),
    "## Evidence Files",
    "",
    `- audits logged: ${auditCount}`,
    `- cve entries logged: ${cveCount}`,
    "",
    ...renderRuntimeSummary(runtimeSummary),
  ].join("\n");
}

function renderExperienceSpec({ note, outcomeCount, runtimeSummary, nextTrigger = "`$build`" }) {
  return [
    "# Experience Spec",
    "",
    `Updated: ${new Date().toISOString()}`,
    "",
    ...renderSharedDecisionSections({
      decision:
        note.approved === true
          ? "DX/UX friction is acceptable for the current bounded release step."
          : "DX/UX review remains provisional until explicit approval evidence exists.",
      status: note.approved === true ? "GREEN" : "PENDING",
      evidence: [`area: ${note.area}`, `summary: ${note.summary}`],
      blockers:
        note.approved === true
          ? []
          : ["DX/UX review evidence has not been explicitly approved yet."],
      nextAllowedTriggers: [nextTrigger],
    }),
    ...renderListSection("Operator Friction", note.operatorFriction ?? []),
    ...renderListSection("User Friction", note.userFriction ?? []),
    ...renderListSection("Journey States", note.journeyStates ?? []),
    ...renderListSection("Accessibility Checks", note.accessibilityChecks ?? []),
    "## Evidence Files",
    "",
    `- outcomes logged: ${outcomeCount}`,
    "",
    ...renderRuntimeSummary(runtimeSummary),
  ].join("\n");
}

function renderImplementationPlan({ idea, blueprint, runtimeSummary }) {
  return [
    "# Implementation Plan",
    "",
    `Updated: ${new Date().toISOString()}`,
    "",
    "## Goal",
    "",
    idea,
    "",
    "## Planned Phases",
    "",
    "- Capture the approved architecture baseline",
    "- Validate evidence through official registries and pinned upstream sources",
    "- Validate logic and state transitions",
    "- Review security and experience gates",
    "- Unlock bounded build execution",
    "",
    "## Architecture Anchor",
    "",
    blueprint.summary,
    "",
    ...renderRuntimeSummary(runtimeSummary),
  ].join("\n");
}

function renderMaestroPlan({
  releaseState,
  recommendation,
  runtimeSummary,
  workflowSequence,
  managerRun = null,
}) {
  return [
    "# Maestro Plan",
    "",
    `Updated: ${new Date().toISOString()}`,
    "",
    "## Current Gate State",
    "",
    `- idea: ${releaseState.idea_status}`,
    `- architecture: ${releaseState.architecture_status}`,
    `- evidence: ${releaseState.evidence_status}`,
    `- logic: ${releaseState.logic_status}`,
    `- security: ${releaseState.security_status}`,
    `- experience: ${releaseState.experience_status}`,
    `- build: ${releaseState.build_status}`,
    "",
    "## Best Next Step",
    "",
    recommendation.nextStep,
    "",
    "## Why This Is Next",
    "",
    recommendation.why,
    "",
    ...renderManagerSection(managerRun),
    "## Workflow Sequence",
    "",
    ...workflowSequence.map((trigger) => `- ${trigger}`),
    "",
    ...renderRuntimeSummary(runtimeSummary),
    "## Recommended Lane",
    "",
    `- primary: ${recommendation.primaryLane}`,
    `- support: ${recommendation.supportLane}`,
    "",
    "## Suggested Assignment",
    "",
    ...recommendation.assignments.map((item) => `- ${item}`),
    "",
    "## Avoid For Now",
    "",
    ...recommendation.avoid.map((item) => `- ${item}`),
    "",
    "## Exact Next Trigger",
    "",
    recommendation.nextTrigger,
    "",
  ].join("\n");
}

function renderBuildPlan({
  allowed,
  gateState = allowed ? "READY" : "LOCKED",
  blockers,
  nextTriggers,
  suggestedBranches = [],
  buildSlice = [],
  verificationPlan = [],
  repairPath = [],
  completionEvidence = [],
  runtimeSummary = null,
}) {
  const lines = [
    "# Build Plan",
    "",
    `Updated: ${new Date().toISOString()}`,
    "",
    ...renderSharedDecisionSections({
      decision:
        gateState === "DONE"
          ? "Complete the current bounded build slice and proceed to merge."
          : gateState === "RUNNING"
            ? "Continue the active bounded build execution substep."
            : gateState === "READY"
              ? "Prepare and begin the next bounded build execution substep."
              : "Build execution remains locked under the current runtime and release state.",
      status: gateState,
      evidence: completionEvidence,
      blockers,
      nextAllowedTriggers: nextTriggers,
    }),
    "## Gate State",
    "",
    gateState,
    "",
  ];

  lines.push(...renderRuntimeSummary(runtimeSummary));
  lines.push(...renderBuildContextBoundaries(runtimeSummary));

  if (buildSlice.length > 0) {
    lines.push("## Build Slice", "");
    lines.push(...buildSlice.map((item) => `- ${item}`), "");
  }

  if (verificationPlan.length > 0) {
    lines.push("## Verification Plan", "");
    lines.push(...verificationPlan.map((item) => `- ${item}`), "");
  }

  if (repairPath.length > 0) {
    lines.push("## Repair Path", "");
    lines.push(...repairPath.map((item) => `- ${item}`), "");
  }

  if (completionEvidence.length > 0) {
    lines.push("## Completion Evidence", "");
    lines.push(...completionEvidence.map((item) => `- ${item}`), "");
  }

  if (suggestedBranches.length > 0) {
    lines.push(
      "## Suggested Branches",
      "",
      ...suggestedBranches.map((branch) => `- ${branch}`),
      "",
    );
  }

  return lines.join("\n");
}

function renderRunbook() {
  return [
    "# Meta-Architect Runbook",
    "",
    "## Purpose",
    "",
    "This runbook defines the local helper-path workflow that supports the primary in-session skill flow.",
    "",
    "## Canonical Sequence",
    "",
    "1. `ma setup`",
    '2. `ma idea "..."`',
    "3. `ma run '$maestro'`",
    "4. follow the exact next trigger from `.ma/plans/maestro.md`",
    "5. return to `$maestro` whenever the next lane is unclear",
    "6. `ma status`",
    "",
    "## Runtime Artifacts",
    "",
    "- `.ma/context/project.md`",
    "- `.ma/specs/architecture.md`",
    "- `.ma/specs/low-level-design.md`",
    "- `.ma/specs/evidence.md`",
    "- `.ma/specs/logic.md`",
    "- `.ma/specs/security.md`",
    "- `.ma/specs/experience.md`",
    "- `.ma/plans/implementation.md`",
    "- `.ma/plans/build.md`",
    "- `.ma/state/manager-runs.json`",
    "- `.ma/state/maestro-state.json`",
    "- `.ma/decisions.json`",
    "- `.ma/release.json`",
    "",
    "## Guardrails",
    "",
    "- Do not edit gate status files manually.",
    "- Treat GitHub release state and npm registry state as separate facts.",
    "- Do not claim a publish channel succeeded without evidence from that channel.",
    "",
  ].join("\n");
}

async function writeArtifact(relativePath, content) {
  const target = getRuntimeWritePath(...relativePath.split("/"));
  await ensureDir(path.dirname(target));
  await fs.writeFile(target, `${content.trimEnd()}\n`);
}

export async function seedRuntimeArtifacts() {
  for (const dir of runtimeDirs) {
    await ensureDir(getRuntimeWritePath(dir));
  }
  await ensureRuntimeSubsystems();

  await writeFileIfMissing(
    getRuntimeWritePath("context", "project.md"),
    `${renderProjectContext({})}\n`,
  );
  await writeFileIfMissing(
    getRuntimeWritePath("specs", "architecture.md"),
    "# Architecture Spec\n\nNo architecture captured yet.\n",
  );
  await writeFileIfMissing(
    getRuntimeWritePath("specs", "evidence.md"),
    "# Evidence Spec\n\nNo evidence captured yet.\n",
  );
  await writeFileIfMissing(
    getRuntimeWritePath("specs", "logic.md"),
    "# Logic Spec\n\nNo logic review captured yet.\n",
  );
  await writeFileIfMissing(
    getRuntimeWritePath("specs", "security.md"),
    "# Security Spec\n\nNo security review captured yet.\n",
  );
  await writeFileIfMissing(
    getRuntimeWritePath("specs", "low-level-design.md"),
    "# Low-Level Design\n\nNo implementation-level design captured yet.\n",
  );
  await writeFileIfMissing(
    getRuntimeWritePath("specs", "experience.md"),
    "# Experience Spec\n\nNo experience review captured yet.\n",
  );
  await writeFileIfMissing(
    getRuntimeWritePath("plans", "implementation.md"),
    "# Implementation Plan\n\nNo implementation plan captured yet.\n",
  );
  await writeFileIfMissing(
    getRuntimeWritePath("plans", "build.md"),
    "# Build Plan\n\nBuild is still locked.\n",
  );
  await writeFileIfMissing(getRuntimeWritePath("runbook.md"), `${renderRunbook()}\n`);
}

export async function writeProjectContext(idea) {
  await writeArtifact("context/project.md", renderProjectContext({ idea }));
}

export async function writeArchitectureArtifacts({ idea, blueprint, runtimeSummary = null }) {
  const implementationFingerprint = await computeImplementationFingerprint(getRepoRoot()).catch(
    () => null,
  );
  await writeArtifact(
    "specs/architecture.md",
    renderArchitectureSpec({ idea, blueprint, runtimeSummary, implementationFingerprint }),
  );
  await writeArtifact(
    "plans/implementation.md",
    renderImplementationPlan({ idea, blueprint, runtimeSummary }),
  );
  await writeArtifact(
    "specs/low-level-design.md",
    renderLowLevelDesign({
      idea,
      blueprint,
      runtimeSummary,
      implementationFingerprint,
      applicationArchitecture: blueprint.applicationArchitecture,
      technologies: blueprint.projectProfile?.technologies ?? [],
    }),
  );
}

export async function writeEvidenceSpec({
  idea,
  sourceEntries,
  technologyMatrix = null,
  verified,
  blockers,
  runtimeSummary = null,
}) {
  await writeArtifact(
    "specs/evidence.md",
    renderEvidenceSpec({
      idea,
      sourceEntries,
      technologyMatrix,
      verified,
      blockers,
      runtimeSummary,
    }),
  );
}

export async function writeLogicSpec(logicMap) {
  await writeArtifact("specs/logic.md", renderLogicSpec(logicMap));
}

export async function writeSecuritySpec({
  finding,
  auditCount,
  cveCount,
  runtimeSummary = null,
  nextTrigger = "`$vibe`",
  compositionPlan = null,
}) {
  await writeArtifact(
    "specs/security.md",
    renderSecuritySpec({
      finding,
      auditCount,
      cveCount,
      runtimeSummary,
      nextTrigger,
      compositionPlan,
    }),
  );
}

export async function writeExperienceSpec({
  note,
  outcomeCount,
  runtimeSummary = null,
  nextTrigger = "`$build`",
}) {
  await writeArtifact(
    "specs/experience.md",
    renderExperienceSpec({ note, outcomeCount, runtimeSummary, nextTrigger }),
  );
}

export async function writeBuildPlanArtifact({
  allowed,
  gateState = allowed ? "READY" : "LOCKED",
  blockers,
  nextTriggers,
  suggestedBranches = [],
  buildSlice = [],
  verificationPlan = [],
  repairPath = [],
  completionEvidence = [],
  runtimeSummary = null,
}) {
  await writeArtifact(
    "plans/build.md",
    renderBuildPlan({
      allowed,
      gateState,
      blockers,
      nextTriggers,
      suggestedBranches,
      buildSlice,
      verificationPlan,
      repairPath,
      completionEvidence,
      runtimeSummary,
    }),
  );
}

export async function writeMaestroPlan({
  releaseState,
  recommendation,
  runtimeSummary = null,
  workflowSequence = [],
  managerRun = null,
}) {
  await writeArtifact(
    "plans/maestro.md",
    renderMaestroPlan({
      releaseState,
      recommendation,
      runtimeSummary,
      workflowSequence,
      managerRun,
    }),
  );
}
