---
name: profile
description: "Use when the user needs a read-only Project DNA profile of the current project, a local codebase, or an explicitly supplied repository path."
---

# `$profile`

Produce a factual, fingerprinted Project DNA dossier before architecture or migration work. The dossier must explain what each finding means for this specific codebase, not merely repeat filenames.

## Contract

1. Inspect only the requested tree and exclude generated dependencies, secrets, and `.ma` runtime state.
2. Separate observed facts, inferred signals, and unknowns. Never present an inference as a certification.
3. Record structure, source/test/documentation surfaces, technology signals, observed usage, delivery configuration, and evidence limits.
4. Separate the declared technology inventory from the application architecture. A package declaration is not proof that a package is imported or part of a runtime path.
5. Build the Mermaid diagram from production application boundaries and relationships: user/client surface, API or RPC entrypoints, business services, persistence, integrations, workers, and identity boundaries when evidence exists. A node must cite production source files; an edge must cite a resolvable production-source import. Never draw a package dependency graph, test/fixture relationship, or linear top-level-folder chain as the system design. If a relationship cannot be proven, omit the edge and record an unknown.
6. Persist the profile locally under `.ma/profiles/<subject>/` whenever the host exposes the project workspace, then return the same dossier and Mermaid diagram in chat. If the host has no write capability, return the complete dossier and explicitly report that local persistence was unavailable; never imply that a file was saved. Read-only MCP may return structured results without writing files. Never modify the profiled source tree.
7. Feed the profile into `$arch`, `$sage`, `$flow`, `$vet`, `$tdd`, and `$build` as context; it never unlocks a gate by itself.

## Usage

```bash
ma profile
ma profile --path /path/to/codebase --depth standard
ma profile --json
ma profile diff old-profile.json new-profile.json --json
ma profile explain server --json
ma profile rehearse "database unavailable for 10 minutes" --json
ma profile drift --json
```

The fingerprint includes a digest of inspected source contents and identifies the
observed snapshot. Re-run after meaningful source changes and treat a changed
fingerprint as new evidence. A write replaces older generated files for the same
subject, so `.ma/profiles/<subject>/` contains only the current snapshot. `diff` compares two
profiles, `explain` traces a symbol or path to observed callers and evidence,
`rehearse` tests a failure scenario against documented structure without
claiming runtime proof, and `drift` finds documented paths or architecture
references that no longer match the tree. Chat output and the persisted local
record must represent the same fingerprint; the response must include the saved
paths when persistence succeeds.

## Output contract

Every profile contains exactly 22 loci: concept, domain terms, ubiquitous
language, domain story, bounded contexts, topology, data flow, state, data
model, methodology, paradigms, architecture styles, patterns, cross-cutting
concerns, stack, environment, platform, shipped artifact, testing,
observability, technical debt, and social layer. Each locus includes its value,
confidence, evidence, conflicts, unknowns, and next evidence request.

In addition, `applicationArchitecture` describes production-only runtime boundaries,
relationships, confidence, and evidence. Technology entries include a plain-language
description and separate production imports from test-only imports; declaration-only
entries must say that runtime use was not established. The profile must fail closed:
`selfCheck.architectureProductionOnly`, `selfCheck.architectureEdgesEvidenceBound`,
and `selfCheck.architectureClaimsFailClosed` must be true before architecture claims
are consumed.

`selfCheck.allLociPresent`, `selfCheck.evidenceBound`, and
`selfCheck.machinePathsRedacted` must all be true before another lane consumes
the profile. A profile is context, not approval or implementation evidence.
