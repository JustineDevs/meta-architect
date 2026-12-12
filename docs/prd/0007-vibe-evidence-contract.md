# PRD 0007: Evidence-Backed Human and Developer Experience Review

**Status:** Partially implemented
**Date:** 2026-12-11
**Owner:** Meta-Architect maintainers

## Summary

Strengthen `$vibe` into a testable experience contract for users, developers,
and operators. It must inspect the complete journey from discovery through
setup, first success, failure, recovery, and handoff.

## Problem

Visual polish can hide unclear terminology, broken loading states, unsafe
defaults, inaccessible controls, and documentation gaps. A review based only on
appearance cannot prove that people can complete the workflow.

## Native capability contract

Experience review is a built-in Meta-Architect capability, not a collection of
optional UI skills that a user must discover and install. External accessibility
or UX skills may contribute research references, but a clean install must still
produce the same minimum journey and state review.

| Pack | Responsibility |
| --- | --- |
| `vibe.journey-map` | Walk actor-specific discovery, setup, first success, handoff, and recovery journeys |
| `vibe.interaction-states` | Review loading, empty, validation, error, timeout, success, and retry states |
| `vibe.accessibility` | Map barriers to WCAG criteria and named keyboard, responsive, assistive-technology, and human checks |
| `vibe.language-continuity` | Detect mismatched terminology between product, CLI, plugin, MCP, and documentation surfaces |
| `vibe.completion-evidence` | Record what a real user could complete and what remained blocked |

Missing native packs are reported as unresolved review capability, not hidden by
a visual-only pass or by an installed third-party skill.

## Goals

- Walk the real journey and identify friction by actor and context.
- Check terminology, state feedback, waiting, validation, errors, recovery,
  keyboard access, responsive behavior, and documentation continuity.
- Map accessibility barriers to WCAG criteria and concrete checks.
- Separate observed friction, user-reported friction, and reviewer inference.
- Recommend the smallest changes that improve completion and confidence without
  weakening architecture or security boundaries.

## Required outputs

- actor-specific journey map;
- interaction and failure-state inventory;
- accessibility and usability findings with severity and affected users;
- automated, keyboard, assistive-technology, and human verification plan;
- prioritized implementation slice and exact next trigger, normally `$build`.

## Evidence rules

- A screenshot is not proof that the interaction works.
- A WCAG citation is not proof that the product meets the criterion.
- Every finding names the route, state, actor, expected behavior, and evidence.
- Visual recommendations cannot override security, architecture, or recovery
  constraints.
- Loading, empty, error, timeout, and success states are part of the feature.

## Acceptance criteria

- [ ] Every critical journey has success, waiting, error, and recovery states.
- [ ] Material friction identifies who is affected and where it occurs.
- [ ] Accessibility findings map to WCAG criteria and named verification checks.
- [ ] Keyboard and responsive behavior are tested where relevant.
- [ ] Documentation matches the actual workflow and terminology.
- [ ] A real-world case study evaluates a MA documentation or plugin workflow
      with a human completion path.

## Non-goals

`$vibe` does not approve security, redesign architecture, or replace product
research with aesthetic preference.
