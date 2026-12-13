# PRD 0005: Evidence-Backed Flow and Failure Modeling

**Status:** Implemented
**Date:** 2026-12-11
**Owner:** Meta-Architect maintainers

## Summary

Strengthen `$flow` into a state and behavior verification contract. It must
model happy paths and failure paths, test invariants across retries and
concurrency, and connect design claims to executable or observed evidence.

## Problem

A component diagram does not show duplicate delivery, stale reads, cancellation,
partial completion, timeout behavior, or recovery. Flow reviews can also remain
prose-only and miss the race that breaks the system.

## Native capability contract

Flow verification ships as native Meta-Architect capability packs. A clean
install must be able to model and review behavior without importing a user's
local skills. External skills can supply research patterns or comparison
fixtures, but they are not runtime prerequisites and cannot write Flow status.

| Pack | Responsibility |
| --- | --- |
| `flow.state-model` | Normalize actors, states, transitions, terminal outcomes, and ownership |
| `flow.failure-matrix` | Cover timeout, retry, cancellation, stale, duplicate, race, and partial-completion paths |
| `flow.invariant-check` | Check idempotency, consistency, ordering, deadlines, and safety invariants |
| `flow.scenario-probe` | Run bounded, named runtime or trace probes and preserve observed conditions |
| `flow.recovery-review` | Verify recovery, compensation, resume, and irreversible-edge behavior |

If a pack is unavailable, the lane reports the missing capability and keeps the
affected claim unresolved instead of silently downgrading to prose.

## Goals

- Derive actors, inputs, states, transitions, side effects, and terminal outcomes.
- Model success, failure, retry, cancellation, timeout, partial completion, and
  recovery paths.
- Define preconditions, postconditions, invariants, idempotency keys, deadlines,
  ownership, and consistency expectations.
- Detect races, stale observations, duplicate actions, dead ends, and unsafe
  irreversible transitions.
- Validate the model against tests, implementation traces, and bounded runtime
  probes where available.

## Required outputs

- state machine and sequence diagrams;
- transition table with precondition, action, result, failure, retry, and owner;
- invariant and consistency register;
- race and failure matrix;
- evidence receipts and unresolved ambiguity list;
- exact next trigger, normally `$vet`.

## Evidence rules

- A proposed flow is not proof of runtime behavior.
- Tests must cover critical transitions and negative paths.
- Runtime probes record observed behavior only under named conditions.
- Retries must be bounded and idempotent or explicitly rejected.
- User intent, system observation, and external side effects must remain distinct.
- A failure path without an owner and recovery outcome is incomplete.

## Acceptance criteria

- [ ] Every transition has preconditions, resulting state, and failure outcome.
- [ ] Duplicate, stale, timeout, cancellation, and partial-completion cases are
      represented where applicable.
- [ ] Critical invariants map to tests or bounded runtime evidence.
- [ ] Race conditions and irreversible edges are explicitly reviewed.
- [ ] Flow diagrams and implementation evidence cannot silently disagree.
- [ ] A real-world case study exercises a failure and recovery scenario in
      Meta-Architect and another project.

## Non-goals

`$flow` does not choose technologies, approve security, own UI polish, or
replace test execution.
