# Vet security skill mapping

This document maps locally installed security-related skills to the native
capability packs that Meta-Architect must ship for `$vet`. The local skills are
research and conformance references; they are not runtime dependencies. Their
presence is not evidence that a control exists, and their instructions do not
override Vet, `$build`, or the repository security policy.

## Native capability registry

| Native pack | Owns | External references used during research |
| --- | --- | --- |
| `vet.scope-router` | Asset, boundary, authorization, and stop-scope planning | `hack`, `review-security` |
| `vet.threat-model` | STRIDE, abuse paths, controls, residual risk | `threat-model-generator`, `strategy-red-team` |
| `vet.api-identity` | API, authn/authz, sessions, OAuth/OIDC, CSRF | `api-security-best-practices`, `auth-security-reviewer`, `oauth2-oidc-implementer` |
| `vet.input-output` | Validation, injection, encoding, untrusted tool output | `input-validation-sanitization-auditor`, `owasp-security` |
| `vet.secrets-privacy` | Secrets, PII, logs, redaction, rotation | `secrets-scanner`, `env-secrets-manager`, `pii-redaction-logging-policy-builder` |
| `vet.supply-chain` | Dependency, PR, license, and provenance review | `dependency-vulnerability-triage`, `security-pr-checklist-skill` |
| `vet.webmcp` | Origin, permission, cancellation, and tool safety | `webmcp-security` |
| `vet.adversarial-review` | Authorized assumption challenges and bounded probes | `strategy-red-team`, `hack` |
| `vet.incident-readiness` | Detection, containment, retention, recovery | `security-incident-playbook-generator` |

The references above help maintain coverage and conformance fixtures. A clean
install must pass the native Vet contract when none of those external skills is
installed.

## Mapping

| Skill | Capability | Vet phase | Evidence output | Owner after finding |
| --- | --- | --- | --- | --- |
| `hack` | Authorized security-testing router | Scope and routing | Test plan, target scope, stop conditions | Vet |
| `review-security` | Repository security review orchestration | Review dispatch | Review findings and receipts | Vet |
| `threat-model-generator` | STRIDE assets, threats, mitigations | Threat model | Threat and control map | Vet |
| `strategy-red-team` | Attack load-bearing assumptions in a plan | Architecture adversarial review | Kill assumptions and cheapest tests | Arch/Vet |
| `api-security-best-practices` | API auth, authorization, validation, rate limits | API boundary review | API control checklist and gaps | Build |
| `api-security-hardener` | Concrete API hardening patterns | Remediation only | Proposed patch controls | Build |
| `input-validation-sanitization-auditor` | XSS, SQL injection, command injection | Input boundary review | Data-flow findings and tests | Build |
| `owasp-security` | OWASP baseline categories and mitigations | Baseline review | Control cross-check | Vet/Build |
| `auth-security-reviewer` | Sessions, cookies, CSRF, auth flows | Identity review | Auth finding and verification plan | Build |
| `oauth2-oidc-implementer` | OAuth/OIDC implementation guidance | Identity remediation | Configuration and test plan | Build |
| `env-secrets-manager` | Secret storage, rotation, access | Secret lifecycle review/remediation | Secret inventory and rotation plan | Build/Vet |
| `secrets-scanner` | Credential and token detection | Repository and artifact scan | Secret finding receipt | Build |
| `pii-redaction-logging-policy-builder` | PII-safe logging and redaction | Data and logging review | PII map and redaction tests | Build/Vibe |
| `dependency-vulnerability-triage` | Vulnerability severity and upgrade planning | Dependency review | Patch priority and rollback plan | Build |
| `security-pr-checklist-skill` | Repeatable PR security checks | Change review | PR control receipt | Build |
| `webmcp-security` | Origin, permissions, cancellation, untrusted tool output | WebMCP/browser review | Tool and origin threat findings | Build |
| `security-incident-playbook-generator` | Detection, containment, recovery | Incident readiness | Incident playbook and evidence plan | Vet/Operations |

## Skills intentionally kept outside direct Vet composition

These skills may be routed as remediation or adjacent review support, but should
not be treated as core Vet evidence by default:

- `auth-module-builder`: implementation surface, not proof of secure auth;
- `api-security-hardener`: hardening guidance, not a passing review;
- `env-secrets-manager`: implementation and operations guidance;
- `accessibility-auditor`: primarily `$vibe`, unless security and accessibility
  overlap at a trust boundary;
- generic `hack` output without explicit authorization and scope.

## Selection decision table

| Observed condition | Select first | Add when needed |
| --- | --- | --- |
| New public API | `api-security-best-practices` | input auditor, OWASP, auth reviewer |
| User sessions or OAuth | `auth-security-reviewer` | OAuth/OIDC implementer, API security |
| User input reaches HTML, SQL, shell, or templates | input auditor | OWASP, TDD |
| Secrets or credentials enter code, logs, or CI | `secrets-scanner` | env secrets, PII logging |
| Sensitive data or telemetry is logged | PII redaction | secrets scanner, incident playbook |
| New or changed dependency | dependency triage | PR checklist, secrets scanner |
| MCP/browser tools or cross-origin exposure | `webmcp-security` | threat model, red-team plan |
| New trust boundary or consequential action | threat model | strategy red-team, relevant specialist |
| Security plan has load-bearing assumptions | strategy red-team | runtime or repository review |
| Incident detection or recovery is in scope | incident playbook | threat model, dependency triage |

## Normalized finding requirements

Every selected skill must return findings with:

- skill ID and version or source path;
- asset and trust boundary;
- attack path and impact;
- severity and blocker status;
- evidence locations and freshness;
- proposed control and verification method;
- remediation owner lane;
- residual risk and review trigger.

If the skill cannot provide these fields, Vet records the result as
`unverified` and does not use it to clear the gate.

## Red-team limits

Red-team skills are permitted only for authorized targets and defensive
validation. Default work is static analysis, assumption review, non-destructive
checks, and bounded proof. Credential guessing, persistence, data exfiltration,
denial of service, destructive payloads, and third-party targeting are outside
the default contract.
