# ADR 0008: Evidence-Backed HLD and LLD Contract

**Status:** Proposed
**Date:** 2026-12-10
**Deciders:** justinedevs

## Context

Meta-Architect's `$arch` lane already records a useful architecture brief:
problem framing, boundaries, stack rationale, data choices, architecture
styles, trade-offs, risks, and phased delivery. That is a high-level design
(HLD), but it does not yet make low-level design (LLD) a first-class contract.

The reviewed system-design references consistently separate broad system
decomposition from implementation detail. The HLD material emphasizes use
cases, constraints, assumptions, capacity, core components, scaling, and
trade-offs. The LLD material emphasizes object/module responsibilities,
SOLID-style boundaries, UML/class relationships, APIs, schemas, state, and
testable behavior. Visual explanations are useful, but visual polish cannot be
treated as evidence.

MA also needs a safe interpretation of indirect briefs, contextual cues, and
Socratic questioning. Context may clarify a design, but hidden persuasion must
not replace explicit requirements, decisions, safety warnings, or approval.

## Decision

Adopt a two-level design contract:

1. `$arch` owns the HLD artifact at `.ma/specs/architecture.md`.
2. A dedicated LLD artifact at `.ma/specs/low-level-design.md` becomes required
   when the current work changes implementation behavior or introduces a new
   component, interface, data model, or stateful flow.
3. `$flow`, `$vet`, `$tdd`, and `$build` consume and validate the LLD rather than
   silently recreating it in prose.
4. LLD readiness is a gate: missing contracts, invariants, failure behavior,
   or test mappings keep the build slice blocked.
5. HLD and LLD claims carry an explicit epistemic status (`FACT`, `ASSUMPTION`,
   `PROPOSAL`, `VERIFIED`, or `BLOCKED`) and retain their evidence source.
6. Diagrams are generated as explanatory views of the contract. They do not
   independently unlock a gate.
7. Completion and release continue to require a real-world case study whose
   evidence matches the implementation fingerprint.
8. Contextual or indirect guidance is allowed only when the resulting decision,
   alternatives, risks, and approval boundary remain explicit. Covert priming,
   subliminal direction, and disguised commands are not MA capabilities.

The implementation must enforce a concrete quality bar. Required fields cannot
be satisfied by placeholders or adjectives alone: “scalable,” “secure,” and
“robust” must be accompanied by measurable constraints, chosen mechanisms,
trade-offs, and verification evidence. For applicable designs, the contract
must include named boundaries, typed interfaces, workload units, data
constraints and indexes, failure/recovery sequences, state invariants, threat
controls, operational signals, and requirement-to-test mappings.

The validator must also check internal consistency. A component referenced by a
diagram must exist in the written component inventory; an API used in a
sequence must exist in the API contract; a persisted entity must appear in the
data model; and each acceptance test must point to a requirement or invariant.

## Required LLD sections

The LLD contract must support, as applicable:

- module and dependency boundaries
- API, event, command, and data contracts
- schema, indexes, invariants, and migrations
- primary and failure sequence diagrams
- state transitions and recovery behavior
- validation, authorization, retries, timeouts, and idempotency
- observability and error taxonomy
- test-to-design traceability
- unresolved questions and bounded implementation scope

## Consequences

- MA can truthfully claim both HLD and LLD support once the implementation
  contract and gate are delivered.
- Architecture documents become more precise without pretending that a generic
  template can decide project-specific constraints.
- Small documentation-only changes do not need an invented LLD.
- Implementation work gains a stable handoff from architecture to tests and
  build execution.
- More design artifacts require stronger lifecycle and stale-fingerprint
  handling.
- Third-party reference content remains external research; provenance and
  license boundaries stay visible.

## Rejected alternatives

### Keep LLD implicit across existing lanes

Rejected because agents can claim implementation readiness while contracts,
failure behavior, and test mappings remain undefined.

### Make every task produce a full LLD

Rejected because documentation-only and trivial changes would receive ceremony
that does not improve correctness. The requirement is triggered by
implementation impact.

### Copy the reference repositories into MA

Rejected because their content is not required to implement the method and
their licenses differ. MA should implement its own contracts and cite external
references instead.

### Use indirect or priming-based instructions as hidden workflow control

Rejected because users and agents must be able to inspect the decision path,
risks, and approval boundaries.

## Verification

The implementation must add tests for:

- HLD and LLD artifact creation
- required-section and status validation
- stale design fingerprint rejection
- HLD-to-LLD-to-test traceability
- build blocking when LLD requirements are incomplete
- repository-only enforcement boundaries
- real-world case-study completion and release verification

The real-world case study must show the generated artifacts and the executed
verification output. A successful document render, a diagram by itself, or a
model assertion that the design “looks complete” is insufficient evidence.

The external method references are:

- [System Design Sheet](https://github.com/Gautam-aman/System-Design-Sheet)
- [Awesome Low-Level Design](https://github.com/ashishps1/awesome-low-level-design)
- [System Design 101](https://github.com/ByteByteGoHq/system-design-101)
- [System Design Primer](https://github.com/donnemartin/system-design-primer)
