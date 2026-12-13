# ADR 0017: Compose Local Security Skills Behind the Vet Gate

**Status:** Proposed
**Date:** 2026-12-11
**Decision owners:** Meta-Architect maintainers

## Context

The local environment contains specialized security skills that are useful
references for improving Vet's coverage. They are not equivalent: some review
code, some build controls, some route authorized testing, some model threats,
and some prepare incident response. Loading all of them together would waste
context, duplicate findings, and blur the line between security evidence and
remediation instructions. Making them runtime dependencies would also make a
clean install and a hosted run incomplete.

## Decision

`$vet` will ship native security capability packs and use a capability mapping
and bounded composition plan. It will select the smallest relevant native pack
set from the target's assets, trust boundaries, data, exposure, and requested
review objective.

The composition is evidence-producing. The Vet gate remains the only authority
for security status. Local skills remain optional research references or
explicit adapters; they are never copied, mirrored, required, or trusted merely
because they are installed.

The native baseline includes scope routing, threat modeling, API and identity,
input/output safety, secrets and privacy, supply chain, WebMCP, authorized
adversarial review, and incident readiness. Each pack returns the shared Vet
finding and receipt format.

The mapping will distinguish:

- review and evidence skills;
- implementation and hardening skills;
- routing skills;
- threat and red-team skills;
- incident-response skills.

Implementation output must route to `$build` for verification. Red-team output
must include authorization and bounded scope. Incident playbooks must not be
treated as proof that preventive controls exist.

## Security boundaries

- No skill can expand the target or authorize an attack.
- No unverified skill output can clear a finding.
- No live adversarial probe runs without explicit scope, timeout, rate limit,
  cleanup, and prohibited-action rules.
- No credentials, secrets, private paths, raw exploit payloads, or sensitive
  personal data enter shared receipts.
- Findings are normalized and deduplicated while preserving provenance.

## Consequences

### Positive

- Vet can cover specialized risks without becoming a giant generic checklist.
- Local expertise becomes discoverable and reusable.
- Review and remediation remain separate.
- Red-team work becomes safer and more auditable.
- Findings have clear owners and downstream actions.

### Costs

- The native capability registry must be versioned and tested as part of MA.
- Composition requires more planning before a security verdict.
- External adapters may remain unavailable in hosted or restricted environments,
  but the native baseline must not degrade because of that absence.
- Live probes require a separate authorization and cleanup contract.

## Rejected alternatives

- **Load every security skill:** creates context noise, overlap, and unsafe
  execution ambiguity.
- **Treat installed skills as evidence:** a prompt cannot prove a control.
- **Create a separate red-team gate:** fragments security ownership and can
  bypass the single Vet decision.
- **Allow hardening skills to mutate Vet status:** confuses remediation with
  verification.
- **Run offensive probes by default:** lacks authorization and creates avoidable
  operational risk.

## Verification requirements

- Validate the mapping and composition-plan schema.
- Test selection for API, identity, secrets, dependency, WebMCP, and incident
  scenarios.
- Test that implementation skills cannot produce approval evidence.
- Test that red-team work blocks without authorization and scope.
- Test finding deduplication and provenance preservation.
- Test redaction of secrets and sensitive payloads.
- Run the required real-world cases before enabling the feature by default.
