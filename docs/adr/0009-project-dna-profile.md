# ADR 0009: `$profile` as a Read-Only Project DNA and Architecture Evidence Surface

**Status:** Proposed
**Date:** 2026-12-11
**Deciders:** justinedevs

## Context

Meta-Architect already creates a source-backed project index and technology
capability matrix, but those records are operational context rather than a
complete explanation of a project's identity, architecture, quality posture,
history, and uncertainty.

The desired user experience is one command:

```text
$profile
```

It should identify the current project, another local codebase, or an OSS
repository supplied by GitHub URL. It should also produce architectural
diagrams and expose architectural drift instead of generating a generic
summary.

## Decision

Create `$profile` as a first-class, read-only Project DNA capability with one
canonical engine shared by agent and CLI surfaces.

The engine will:

1. Resolve the current workspace, validated local path, or pinned remote ref.
2. Analyze within an explicit `fast`, `standard`, or `deep` evidence boundary.
3. Produce exactly 22 loci grouped into six chromosomes.
4. Record evidence, confidence, conflicts, unknowns, and next evidence needed
   for every locus.
5. Generate Mermaid diagrams from the evidence graph and SVG views only after a
   successful render.
6. Generate drift, archaeology, diff, reverse-trace, uncertainty, and survival
   rehearsal outputs as separate analyses over the canonical profile.
7. Bind results to the subject commit, scan policy, and source fingerprint.
8. Store output in the caller's `.ma/profiles` namespace and never write into
   an analyzed target by default.
9. Feed the profile into `$arch`, `$sage`, `$flow`, `$vet`, `$tdd`, and `$build`
   without allowing the profile alone to unlock a gate.

## Canonical evidence model

The canonical machine format is JSON. Markdown and Mermaid are derived views.
Each locus has a closed-list result where applicable and one of four confidence
states:

- `VERIFIED`: direct artifact evidence
- `INFERRED`: strong indirect evidence, explicitly labeled
- `ABSENT`: searched-for evidence was not found
- `UNKNOWN`: required evidence was inaccessible or insufficient

The engine must preserve contradictions between documentation and observed
implementation. It must never resolve a contradiction by averaging claims.

## Diagram policy

Diagrams are projections of the same evidence graph as the profile. A diagram
element without evidence is invalid unless it is explicitly marked `UNKNOWN`.
`$profile` diagrams represent observed architecture; `$arch` diagrams represent
proposed architecture. These outputs must use separate labels and paths so an
observed system cannot be mistaken for a recommendation.

## Safety and privacy boundaries

- Remote repositories are fetched into isolated temporary workspaces.
- No remote push, issue, pull request, deployment, or source mutation is
  permitted.
- Secrets, environment values, credential-shaped names, generated files,
  vendored dependencies, and machine-local paths are filtered.
- Git history and social-layer findings are descriptive repository evidence,
  not judgments about people.
- Inaccessible evidence becomes `UNKNOWN`; it never becomes a plausible guess.
- The profile is not a vulnerability certification, compliance approval, or
  production-readiness decision.

## Consequences

### Positive

- Users get one memorable command for understanding a project.
- Architecture diagrams are traceable instead of decorative.
- MA can detect drift between code, docs, approved design, and runtime evidence.
- The same profile supports HLD, LLD, migration, review, and onboarding work.
- Unknowns become actionable investigation targets.
- OSS analysis remains safe and non-mutating.

### Negative

- Deep profiling can be expensive on large repositories.
- Static evidence cannot prove every runtime or production property.
- Pattern, culture, and archaeology findings require careful confidence labels.
- The 22-locus schema requires versioning and migration discipline.
- Mermaid rendering may be unavailable in some environments.

## Rejected alternatives

### Add only a `$profile` prompt

Rejected because prompt-only behavior is not deterministic, cannot guarantee all
22 loci, and cannot reliably bind claims to source evidence or freshness.

### Rename `ma context refresh` to `$profile`

Rejected because context refresh is an internal source-index lifecycle. `$profile`
is a user-facing analytical product that includes DNA, diagrams, drift, and
uncertainty while consuming the context index as one evidence source.

### Produce only a prose architecture summary

Rejected because it hides contradictions and cannot support deterministic diff,
drift, or reverse-trace behavior.

### Use one universal project-quality score

Rejected because a compact score would hide domain-specific trade-offs and
unknowns. MA should report evidence and impact instead.

### Modify or “repair” the profiled project automatically

Rejected because profiling is an observation boundary. Repair belongs to the
normal gated MA workflow after an explicit user goal and approved design.

## Verification

Implementation must include:

- schema and all-22-loci validation
- stable fingerprint and freshness tests
- current-workspace, local-path, and pinned-GitHub fixtures
- secret and machine-path redaction tests
- evidence-to-diagram consistency tests
- documentation/implementation conflict fixtures
- DNA diff fixtures
- seeded drift-radar fixtures
- reverse-trace fixtures
- survival-rehearsal tests that reject unsupported runtime claims
- real-world case studies for Meta-Architect and a second project
