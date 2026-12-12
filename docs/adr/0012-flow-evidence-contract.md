# ADR 0012: Make Flow a State and Failure Evidence Contract

**Status:** Proposed
**Date:** 2026-12-11

## Context

Architecture diagrams do not prove behavior under retries, races, stale reads,
cancellation, timeouts, or partial completion. `$flow` needs a contract that
connects state models to executable and observed behavior.

The behavior contract must be reproducible across supported hosts. Reliance on
skills installed in a particular user's environment would make failure
coverage accidental and would prevent hosted or restricted runs from using the
same safeguards.

## Decision

`$flow` will require state and sequence models with transition preconditions,
actions, resulting states, failure outcomes, ownership, idempotency, deadlines,
and recovery. Critical transitions must map to tests or bounded runtime probes.
Unmodeled failure paths and ambiguous irreversible edges remain blockers.

Runtime probes record only behavior observed under named conditions. They do not
turn a successful probe into a universal reliability claim.

Native Flow packs for state modeling, failure matrices, invariant checking,
bounded probing, and recovery review ship with Meta-Architect. External skills
may be consulted as non-authoritative research, but they are never required and
their presence does not clear a Flow finding.

## Alternatives considered

- **Require local flow/testing skills:** rejected because coverage would vary by
  developer machine.
- **Load every matching skill:** rejected because overlapping prompts create
  noise and inconsistent failure semantics.
- **Accept diagrams without observed evidence:** rejected because a proposed
  flow is not proof of runtime behavior.

## Consequences

Failure behavior becomes visible before implementation, but reviews require more
fixtures and scenario detail. `$flow` remains responsible for behavior, not
technology selection or security approval.

## Verification

Test duplicate, stale, timeout, cancellation, race, retry, and partial-complete
fixtures where applicable. Attach a real-world failure-and-recovery case.
