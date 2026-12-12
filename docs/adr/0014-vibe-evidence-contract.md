# ADR 0014: Make Vibe a Human and Developer Experience Evidence Contract

**Status:** Proposed
**Date:** 2026-12-11

## Context

Visual polish can coexist with broken setup, unclear status, inaccessible
controls, unsafe defaults, and poor recovery. `$vibe` needs to evaluate the full
journey rather than aesthetics alone.

The review must work consistently on a clean install and in hosted environments.
User-installed UX or accessibility skills are useful references, but making them
required would turn basic experience evidence into an environment accident.

## Decision

`$vibe` will walk discovery, setup, first success, waiting, failure, recovery,
and handoff for relevant actors. Findings must identify the affected actor,
route or command, state, expected behavior, and evidence. Accessibility findings
will map to WCAG criteria and named automated, keyboard, assistive-technology,
and human checks.

Visual recommendations cannot override architecture, security, or recovery
constraints. Missing loading, empty, error, or success behavior is a product
finding, not a styling detail.

Meta-Architect will ship native packs for journey mapping, interaction-state
review, accessibility checks, terminology continuity, and completion evidence.
External skills remain optional enrichment and conformance references; they do
not own the lane or alter its verdict.

## Alternatives considered

- **Require a vendor-specific UX skill:** rejected because host availability and
  behavior would differ.
- **Treat screenshots as the experience verdict:** rejected because screenshots
  cannot prove interaction, accessibility, or recovery.
- **Make visual preference the gate:** rejected because usability evidence must
  remain tied to actors, states, and completion.

## Consequences

Experience findings become testable and less subjective, but human checks may
require host-specific environments. WCAG remains a baseline, not a complete
usability verdict.

## Verification

Run the documented journey, keyboard and responsive checks, accessibility
verification, and a real-world human completion case.
