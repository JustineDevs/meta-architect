# PRD 0002: `$profile` Project DNA and Architecture Intelligence

**Status:** Implemented
**Date:** 2026-12-11
**Owner:** Meta-Architect
**Scope:** Read-only project identification and architecture evidence

## 1. Summary

Add `$profile` as a first-class Meta-Architect capability for identifying what
a software project actually is. It must work against the current workspace, a
local codebase, or an OSS repository supplied by GitHub URL.

`$profile` produces a deterministic, evidence-backed Project DNA report across
22 loci, architectural diagrams derived from the same evidence graph, and
high-value analysis of drift, uncertainty, history, and failure behavior.

This is not a generic architecture-summary prompt. It is a read-only evidence
system that distinguishes observed implementation from documentation claims,
inference, absence, and unavailable evidence.

## 2. User problem

Developers and agents often inherit a project whose README, architecture
documents, and implementation no longer agree. A conventional summary hides
that mismatch and produces generic statements such as “scalable microservices
architecture.” Users need to know:

- what the project actually is
- which terms and boundaries are real
- how data and state move
- what technologies and environments are truly load-bearing
- which patterns are structurally repeated
- how quality and operations work in practice
- what is documented but not implemented
- what is unknown and how to resolve it
- how the project changed over time
- how it behaves under a realistic failure or change scenario

## 3. Product surface

### 3.1 Agent command

```text
$profile
$profile ./path/to/codebase
$profile https://github.com/owner/project
$profile https://github.com/owner/project --depth fast
$profile https://github.com/owner/project --depth standard
$profile https://github.com/owner/project --depth deep
```

### 3.2 CLI command

```bash
ma profile
ma profile --path ./path/to/codebase
ma profile --url https://github.com/owner/project
ma profile --depth fast|standard|deep
ma profile --json
ma profile --render-diagrams
ma profile diff ./old-project ./new-project
ma profile explain path/to/file.ts
ma profile rehearse "payment provider is unavailable for 10 minutes"
```

The agent command and CLI must use the same canonical profile engine and schema.

## 4. Subject resolution and safety

| Subject | Behavior | Mutation policy |
| --- | --- | --- |
| No subject | Analyze the current workspace. | Read-only. |
| Local path | Validate the path and analyze the selected codebase. | Read-only; no files written inside the target. |
| GitHub URL | Fetch a pinned ref into an isolated temporary workspace. | Never modify the remote or checkout. |
| GitHub URL without ref | Record the resolved commit SHA before analysis. | Never silently analyze a moving target. |
| Inaccessible subject | Return `UNKNOWN` with the missing access requirement. | Do not guess. |

Generated output belongs in the caller's MA runtime namespace, never in a
remote target or an analyzed local project unless the user explicitly exports
it there:

```text
.ma/profiles/<subject>/<fingerprint>.json
.ma/profiles/<subject>/<fingerprint>.md
.ma/profiles/<subject>/diagrams/*.mmd
.ma/profiles/<subject>/diagrams/*.svg
```

Secrets, environment values, generated files, vendored dependencies, machine
paths, and credential-shaped filenames must be excluded or redacted.

## 5. Analysis depth

| Depth | Evidence scope | Intended use |
| --- | --- | --- |
| `fast` | Manifests, directory structure, entrypoints, package metadata, and visible configuration. | First orientation. |
| `standard` | Fast scope plus sampled source, imports, schemas, tests, scripts, and architecture documents. | Normal project profile. |
| `deep` | Standard scope plus full relevant tests, CI, release workflows, Git history, deployment configuration, observability, debt, and pattern checks. | Architecture review and migration planning. |

The selected depth must be recorded in the profile. A deeper result must not be
represented as equivalent to a fast result.

## 6. Project DNA model

The profile contains exactly 22 loci grouped into six chromosomes:

| Chromosome | Loci | Purpose |
| --- | --- | --- |
| Identity | L01–L04 | Concept, terms, ubiquitous language, and concrete domain story. |
| Domain structure | L05–L09 | Contexts, topology, data flow, state, and data modeling. |
| Engineering approach | L10–L14 | Methodology, paradigms, architecture styles, patterns, and cross-cutting concerns. |
| Realization | L15–L18 | Stack, environment, platform, and shipped artifact. |
| Quality and operations | L19–L21 | Testing, observability, and technical debt. |
| Social layer | L22 | Culture inferred only from repository behavior. |

Each locus must contain:

```json
{
  "value": "closed-list result or structured finding",
  "confidence": "VERIFIED|INFERRED|ABSENT|UNKNOWN",
  "evidence": [
    { "path": "src/orders/service.ts", "symbol": "createOrder", "detail": "..." }
  ],
  "conflicts": [],
  "unknowns": [],
  "nextEvidence": []
}
```

`ABSENT` means the relevant artifact was searched for and not found. `UNKNOWN`
means the artifact could not be inspected or the available evidence cannot
support a conclusion. They must never be collapsed into one state.

## 7. Evidence rules

- Extract; do not invent.
- Code, configuration, tests, CI, and runtime artifacts outrank README claims.
- Report documentation/implementation conflicts explicitly.
- Pin dependency versions when citing the stack.
- A design pattern requires two independent structural instances or one explicit
  reusable abstraction; a class name or comment is insufficient.
- Generated code, `dist/`, and vendored dependencies are excluded from pattern
  detection and architecture claims.
- History-derived findings must cite commit or release evidence.
- Social findings must describe repository behavior, never author personality.
- Every diagram node and edge must map to at least one evidence item.

## 8. Distinctive product capabilities

### 8.1 Evidence-aware architectural diagrams

Generate Mermaid as the canonical diagram source and SVG as a rendered view
when a renderer is available:

- context diagram
- architecture topology
- data-flow diagram
- state-transition diagram
- dependency diagram
- deployment diagram when deployment evidence exists

Nodes and edges must carry evidence status. Unknown or conflicting structures
must remain visible rather than being silently omitted.

`$profile` diagrams describe observed structure. `$arch` diagrams describe a
proposed design. The two modes must never be confused.

### 8.2 Architecture Drift Radar

Compare four surfaces:

```text
observed codebase DNA
        vs documented architecture
        vs approved HLD/LLD
        vs runtime/release evidence
```

Report drift with severity, evidence, impact, and the smallest investigation or
repair step. Example findings include a documented gateway bypassed by direct
provider imports or a cache becoming an accidental source of truth.

### 8.3 Architecture archaeology

In deep mode, reconstruct how important boundaries formed using commits,
migrations, deprecated modules, TODO clusters, dependency changes, and release
history. Report whether a boundary appears intentional, inherited, temporary,
or accidental, with the supporting evidence.

### 8.4 DNA diff

Compare two profiles, repository refs, or codebases and report additions,
removals, and changes in:

- architecture styles and topology
- dependencies and platforms
- data flows and state mechanisms
- testing and observability
- release artifacts
- confidence and unknowns

The signature is a compact comparison key, not a claim that equal signatures
mean identical systems.

### 8.5 Uncertainty budget

Summarize the profile's evidence mix and rank unknowns by architectural impact:

```text
VERIFIED 61% | INFERRED 24% | ABSENT 9% | UNKNOWN 6%

Highest-impact unknowns:
1. Production deployment topology
2. Database replication policy
3. Authentication enforcement at the gateway
```

### 8.6 Architecture reverse trace

Given a file, symbol, component, or endpoint, explain its relationship to:

- project DNA loci
- architecture decisions
- callers and dependencies
- tests and operational signals
- relevant drift findings

### 8.7 Architecture survival rehearsal

Run a read-only reasoning and evidence check for a supplied scenario:

```text
$profile rehearse "payment provider is unavailable for 10 minutes"
```

The result must identify the relevant path, expected controls, observed
controls, missing controls, and evidence needed to verify the conclusion. It
must not claim that a resilience behavior exists merely because the design
would benefit from it.

## 9. Output contract

Every profile emits:

1. Canonical JSON for MA consumers and validation.
2. Human-readable Markdown with one fixed section per locus.
3. Mermaid source for each applicable diagram.
4. Rendered SVG only when rendering succeeds.
5. A lowercase signature using closed-list tokens.
6. Source subject, resolved commit, depth, scan policy, fingerprint, and
   generated-at timestamp.
7. Self-check results and unresolved evidence requests.

## 10. Integration with MA lanes

```text
$profile → factual Project DNA
        → $arch: HLD grounded in observed boundaries
        → $sage: technology and source verification
        → $flow: behavior and state validation
        → $vet: security and failure review
        → $tdd: requirement-to-test mapping
        → $build: bounded implementation slice
```

The profile informs gates but does not unlock them. It cannot replace source
receipts, lane decisions, tests, or the real-world case-study requirement.

## 11. Acceptance criteria

- `$profile` works for the current workspace, a local path, and a pinned GitHub
  ref.
- The same input at the same commit and depth produces a stable canonical
  profile apart from timestamps and temporary paths.
- All 22 loci are present, including explicit `ABSENT` and `UNKNOWN` findings.
- Every finding cites inspectable evidence or names the artifact required to
  resolve it.
- Every diagram node and edge maps to profile evidence.
- Documentation/code conflicts appear as conflicts, not averaged conclusions.
- Generated output contains no secret-shaped values or machine-local paths.
- A DNA diff identifies meaningful architectural changes between two refs.
- Drift radar identifies at least one seeded documentation/implementation
  mismatch in a fixture repository.
- Reverse trace identifies the owning locus, callers, tests, and decisions for
  a selected symbol.
- Survival rehearsal reports missing resilience evidence without inventing
  runtime behavior.
- A real-world case study runs `$profile` against Meta-Architect and a second
  project before the capability is considered release-ready.

## 12. Non-goals

- Modifying an analyzed repository.
- Automatically refactoring drift.
- Treating a profile as a security audit, compliance certification, or production
  readiness approval.
- Ranking projects by quality using a single universal score.
- Copying third-party repository content, diagrams, or code into MA.
