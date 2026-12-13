# ADR 0011: Make Arch a Project-Grounded Design Contract

**Status:** Proposed
**Date:** 2026-12-11

## Context

Architecture styles and glossaries provide useful vocabulary, but they do not
prove that a style fits a project's requirements or current structure. `$arch`
also needs a precise handoff to `$sage`, `$flow`, and `$vet`.

The capability must remain available after a clean Meta-Architect installation.
Treating a user's installed skills as runtime dependencies would make the same
architecture review produce different results across hosts and would make
hosted execution incomplete.

## Decision

`$arch` will produce evidence-linked HLD and LLD artifacts. It will derive
constraints from the task and `$profile`, classify applicable styles using the
pinned architecture source, record rejected alternatives, and keep assumptions
separate from observations and decisions. Every boundary must have an owner,
contract, failure behavior, and operational responsibility.

HLD and LLD validation will fail closed for missing workload units, unnamed
ownership, placeholder contracts, or unsupported claims. `$arch` recommends
technology constraints but does not approve final dependencies or security.

The implementation will ship native architecture capability packs for project
profiling, style selection, HLD/LLD generation, boundary review, and diagram
generation. Local or third-party skills can be used as research references or
conformance fixtures, but they cannot be required, copied implicitly, or used
as proof that a native capability executed.

## Alternatives considered

- **Require installed architecture skills:** rejected because clean installs and
  hosted runs would have different guarantees.
- **Copy every discovered skill into MA:** rejected because it creates unclear
  ownership, licensing risk, duplicated prompts, and unbounded behavior.
- **Keep the lane prose-only:** rejected because it cannot reliably produce or
  validate precise HLD/LLD contracts.

## Consequences

Designs become more precise and comparable, but architecture work takes longer
and requires explicit unknowns. The architecture source remains guidance, not a
universal prescription.

## Verification

Validate schemas, decision-to-evidence links, style tradeoffs, profile drift,
and one real-world design case before considering the contract complete.
