# PRD 0010: Vet Security Skill Composition and Adversarial Evidence

**Status:** Implemented
**Date:** 2026-12-11
**Owner:** Meta-Architect maintainers

## Summary

Extend `$vet` so it ships native security capability packs and can compose them
into a bounded security review. Local security skills are research and
conformance references, not runtime dependencies. Vet must select capabilities
by asset, boundary, data type,
attack surface, and review objective. It must not load every security skill,
execute implementation guidance as if it were evidence, or allow an offensive
skill to mutate the gate directly.

The mapping is defined in
[`docs/reference/vet-skill-mapping.md`](../reference/vet-skill-mapping.md).

## Problem

The local skill inventory contains strong security capabilities: threat
modeling, API hardening, authentication review, input validation, secrets
scanning, dependency triage, incident response, WebMCP security, and red-team
planning. They currently exist as separate prompts. Without a Vet composition
contract, the agent may:

- choose a generic checklist instead of the skill that matches the boundary;
- treat implementation advice as proof that a control exists;
- duplicate findings across overlapping skills;
- invoke a red-team skill without confirming target authorization and scope;
- route remediation into a security prompt instead of the owning lane;
- overstate a static scan or review as a complete security assessment.

## Native capability contract

A clean Meta-Architect installation must include the security capabilities
needed for the Vet contract. Users do not need to discover or install a separate
red-team, API, secrets, dependency, or threat-model skill to receive the
baseline review. External skills may improve research or provide a vendor
adapter, but they cannot be required for the native path and cannot directly
set Vet status.

Native packs are:

| Pack | Responsibility |
| --- | --- |
| `vet.scope-router` | Build the asset, boundary, authorization, and review-scope plan |
| `vet.threat-model` | Model assets, actors, STRIDE threats, abuse paths, controls, and residual risk |
| `vet.api-identity` | Review API, session, authorization, OAuth/OIDC, cookie, and CSRF controls |
| `vet.input-output` | Trace untrusted input, injection, output encoding, validation, and tool-result handling |
| `vet.secrets-privacy` | Detect secret exposure, PII leakage, unsafe telemetry, and redaction gaps |
| `vet.supply-chain` | Review dependencies, licenses, provenance, package changes, and PR controls |
| `vet.webmcp` | Review origins, permissions, cancellation, tool manifests, and consequential actions |
| `vet.adversarial-review` | Challenge load-bearing assumptions and run only explicitly authorized bounded probes |
| `vet.incident-readiness` | Review detection, containment, evidence retention, recovery, and handoff |

The native packs use one normalized finding and receipt contract. If a pack is
unavailable or cannot prove a claim, Vet records the gap as unresolved rather
than silently falling back to a local prompt.

## Goals

- Map local security skills to native Vet capabilities for research,
  conformance, and optional host adapters without making them dependencies.
- Ship the mapped baseline capabilities inside Meta-Architect itself.
- Select the smallest skill set that covers the observed risk surface.
- Compose review, threat modeling, API, identity, data, supply-chain, incident,
  WebMCP, and authorized red-team capabilities without creating a second gate.
- Require structured findings with attack path, impact, evidence, control,
  verification method, owner, severity, and residual risk.
- Keep offensive or adversarial work authorized, bounded, non-destructive, and
  separate from approval decisions.
- Preserve fail-closed behavior when a required specialist is unavailable or a
  finding cannot be classified.

## Non-goals

- Shipping or copying every user-installed skill into the Meta-Architect bundle;
  only the native capability contract is shipped.
- Treating a skill's instructions as security evidence.
- Running unauthorized exploitation, persistence, credential attacks, denial of
  service, or destructive probes.
- Replacing professional penetration testing, incident response, or compliance
  certification.
- Creating a second security gate outside `$vet`.
- Automatically applying security fixes without `$build` scope and verification.

## Vet composition model

Vet must first create a review contract:

```text
assets + actors + trust boundaries + data + exposure + requested objective
                                ↓
                       skill capability plan
                                ↓
             bounded reviews and optional authorized probes
                                ↓
                   normalized findings and controls
                                ↓
              verified, blocked, or accepted-risk decision
```

The plan must include:

- target subject and commit or workspace fingerprint;
- authorized scope and excluded targets;
- asset and boundary inventory;
- applicable skill IDs and why each was selected;
- tools, commands, network access, and mutation limits;
- expected evidence and stop conditions;
- remediation owner and downstream lane.

## Capability groups

| Group | Capabilities | Typical skills |
| --- | --- | --- |
| Routing | Select the smallest security review path | `hack`, `review-security` |
| Threat modeling | STRIDE, abuse cases, attack paths, kill assumptions | `threat-model-generator`, `strategy-red-team` |
| API security | Auth, authorization, validation, rate limits, headers, injection | `api-security-best-practices`, `api-security-hardener`, `input-validation-sanitization-auditor`, `owasp-security` |
| Identity | Sessions, cookies, CSRF, OAuth/OIDC, authorization | `auth-security-reviewer`, `oauth2-oidc-implementer` |
| Data and secrets | PII redaction, environment secrets, secret detection | `pii-redaction-logging-policy-builder`, `env-secrets-manager`, `secrets-scanner` |
| Supply chain | Dependency vulnerabilities, PR checks, package provenance | `dependency-vulnerability-triage`, `security-pr-checklist-skill` |
| WebMCP | Origin, permissions, cancellation, untrusted tool output | `webmcp-security` |
| Response | Detection, containment, evidence collection, recovery | `security-incident-playbook-generator` |
| Implementation | Build or harden a control after approval | `api-security-hardener`, `auth-module-builder`, `env-secrets-manager` |

Implementation skills are not review evidence. Vet may recommend them as
remediation owners, but `$build` must verify the resulting change.

## Selection rules

1. Select skills from the actual asset and boundary inventory, not keyword count.
2. Prefer one router and the smallest set of specialists covering the risk.
3. Use `threat-model-generator` for structured STRIDE coverage when the system
   has new trust boundaries or consequential data flows.
4. Use `strategy-red-team` only for authorized assumption attacks against a
   PRD, architecture, or security plan. Its output is a challenge plan, not an
   exploit authorization.
5. Use `hack` only as an authorized security-testing router. It cannot expand
   target scope or grant permission.
6. Select API and identity skills only when the relevant endpoint, session,
   token, OAuth, cookie, or authorization boundary exists.
7. Select secrets and PII skills when sensitive values can enter code,
   configuration, logs, telemetry, receipts, or outbound responses.
8. Select dependency and PR skills for changed or release-facing dependencies.
9. Select `webmcp-security` for browser tools, cross-origin exposure, tool
   manifests, untrusted content, or consequential actions.
10. Select incident-response skills for detection, containment, recovery, or
    evidence-retention planning, not as a substitute for preventive review.

## Finding contract

Every composed skill must return findings in this shape:

```json
{
  "id": "VET-001",
  "skill": "threat-model-generator",
  "category": "elevation-of-privilege",
  "asset": "tenant-invoice-data",
  "boundary": "public-api-to-tenant-service",
  "attackPath": "...",
  "impact": "...",
  "severity": "high",
  "evidence": [],
  "control": "...",
  "verification": [],
  "ownerLane": "build",
  "status": "blocker",
  "residualRisk": "..."
}
```

Duplicate findings must merge by asset, boundary, category, and attack path,
while preserving every source skill and evidence receipt. A skill that cannot
produce evidence must return `unverified`, not a passing result.

## Red-team safety contract

- Target authorization must be explicit and recorded.
- Scope must include hosts, repositories, routes, accounts, time window, and
  prohibited actions where relevant.
- Default mode is analysis and non-destructive validation.
- No credential guessing, persistence, destructive payloads, denial of service,
  data exfiltration, or third-party targeting.
- Any live probe requires a bounded command, timeout, rate limit, cleanup plan,
  and evidence destination.
- Red-team findings cannot mutate Vet status directly. Vet evaluates the finding
  and assigns the blocker or accepted-risk decision.

## Outputs

- `.ma/evidence/vet/skill-composition-plan.json`;
- `.ma/evidence/vet/threat-model.json`;
- `.ma/evidence/vet/findings.jsonl`;
- `.ma/evidence/vet/control-map.json`;
- `.ma/evidence/vet/authorization-scope.json` when adversarial work is used;
- a consolidated Vet receipt with blockers, accepted risks, owners, and next
  lane.

Generated artifacts must redact secrets, private paths, tokens, exploit payloads,
and sensitive personal data.

## Acceptance criteria

- [ ] The local security inventory maps to Vet capability groups and owners.
- [ ] Vet selects skills from assets and boundaries, not generic security terms.
- [ ] Review skills, implementation skills, incident skills, and red-team skills
      have distinct execution and evidence rules.
- [ ] Threat, API, identity, secrets, dependency, WebMCP, and incident paths can
      be selected independently.
- [ ] Duplicate findings merge without losing provenance.
- [ ] Unverified specialist output cannot pass the security gate.
- [ ] Red-team work requires explicit authorization, scope, limits, and cleanup.
- [ ] Remediation routes to `$build` or another owning lane instead of mutating
      Vet directly.
- [ ] Credentials, private paths, and sensitive payloads are redacted.
- [ ] A real-world case study covers one public API, one MCP/browser surface,
      and one dependency or secret finding.
