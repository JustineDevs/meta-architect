# PRD 0008: Evidence-Backed Test-First Verification

**Status:** Implemented
**Date:** 2026-12-11
**Owner:** Meta-Architect maintainers

## Summary

Strengthen `$tdd` as the regression-first helper that converts an approved
behavior into a narrow, observable test contract before implementation expands.
It remains non-gating, but its artifacts must be consumable by `$build` and
traceable to requirements, transitions, controls, and case-study evidence.

## Problem

Tests can exist without proving the requested behavior. Broad suites may pass
while a changed boundary has no regression protection, and implementation tests
can assert internal details instead of user-visible or contract-visible outcomes.

## Native capability contract

The test-first helper ships with Meta-Architect and must work without a user's
local test-generation skills. External skills may inform framework-specific
adapters, but they cannot be required to create the behavior lock or to claim
coverage.

| Pack | Responsibility |
| --- | --- |
| `tdd.behavior-contract` | Turn an implementation slice into observable acceptance examples |
| `tdd.regression-lock` | Preserve failing evidence or identify the smallest existing regression fixture |
| `tdd.traceability` | Link tests to requirements, Flow transitions, Vet controls, and Vibe states |
| `tdd.fixture-safety` | Bound fixtures, cleanup, mocks, credentials, and external side effects |
| `tdd.coverage-boundary` | State what the passing receipt proves and what remains untested |

When a native pack cannot establish the requested evidence, `$tdd` reports the
gap rather than substituting an untracked local skill.

## Goals

- Translate one requested behavior into a minimal observable acceptance example.
- Include the important negative, permission, failure, or recovery case.
- Identify the narrowest test boundary, fixture, dependency, and cleanup need.
- Link tests to requirement, flow transition, security control, or UX state IDs.
- Preserve failing evidence before implementation and passing evidence after it.

## Required outputs

- behavior contract and acceptance examples;
- failing-test or regression-test receipt;
- test boundary, fixture, dependency, and cleanup plan;
- traceability links to upstream lane artifacts;
- exact implementation or cleanup handoff.

## Evidence rules

- A test must fail for the intended missing behavior or explain why a regression
  fixture is the smallest valid lock.
- Passing a test does not prove untested requirements.
- Tests must not mutate production systems, credentials, or unrelated user data.
- Mocks must state which real behavior they do not cover.
- Integration and real-world cases are required when unit tests cannot prove the
  boundary.

## Acceptance criteria

- [ ] Each implementation slice has at least one observable behavior contract.
- [ ] Negative or permission behavior is covered when relevant.
- [ ] Tests are traceable to the lane decision that requires them.
- [ ] Fixtures are isolated and cleanup is explicit.
- [ ] A passing test receipt identifies what remains untested.
- [ ] A real-world case study demonstrates test-first locking on a MA change.

## Non-goals

`$tdd` does not replace `$build`, claim complete coverage, or require a specific
testing framework.
