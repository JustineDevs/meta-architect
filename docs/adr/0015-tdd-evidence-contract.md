# ADR 0015: Make TDD the Regression-First Verification Handoff

**Status:** Proposed
**Date:** 2026-12-11

## Context

Tests can pass without protecting the changed behavior. `$tdd` is intentionally
non-gating, but it must produce a precise handoff that `$build` can verify and
that remains traceable to lane decisions.

The helper also needs deterministic behavior across vendors. A user's installed
test skill may be absent, differently versioned, or unsafe to invoke, so it
cannot be the foundation of the shipped contract.

## Decision

`$tdd` will translate each implementation slice into a minimal observable
behavior contract, including the important negative or permission case. It will
identify the narrowest test boundary, fixture, dependency, cleanup, and
traceability links. It must preserve failing evidence before implementation or
explain why an existing regression fixture is sufficient.

Mocks must state what they do not prove. Tests cannot mutate production systems,
credentials, or unrelated user data.

Native packs for behavior contracts, regression locks, traceability, fixture
safety, and coverage boundaries ship by default. External test skills may be
used for optional framework translation, but their output is advisory until it
is represented in the native receipt format.

## Alternatives considered

- **Require a local test-generation skill:** rejected because it makes the
  regression lock environment-dependent.
- **Treat passing tests as complete proof:** rejected because passing tests do
  not cover untested requirements or real boundaries.
- **Let mocks stand without coverage limits:** rejected because mocks must state
  which real behavior they do not exercise.

## Consequences

Tests become better evidence of requested behavior, but coverage claims stay
bounded. `$tdd` does not replace `$build` or require a particular test framework.

## Verification

Check behavior-first failure shape, negative cases, traceability, fixture
isolation, cleanup, and a real-world test-first implementation slice.
