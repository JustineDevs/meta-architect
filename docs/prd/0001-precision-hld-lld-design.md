# PRD 0001: Evidence-Backed HLD and LLD Design

**Status:** Partially implemented
**Date:** 2026-12-10
**Owner:** Meta-Architect
**Scope:** Meta-Architect's own architecture and implementation workflow

## 1. Summary

Meta-Architect currently produces a strong architecture brief through `$arch`,
but low-level implementation design is implicit across `$arch`, `$flow`, `$vet`,
`$tdd`, and `$build`. This PRD makes the HLD-to-LLD path explicit, structured,
traceable, and verifiable.

The feature must help an agent move from a real problem to an implementable
design without silently converting assumptions into facts. It must support
both high-level system architecture and low-level component design, while
preserving MA's evidence gates and real-world case-study requirement.

## 2. Problem

An architecture can look complete while still leaving implementation-critical
questions unanswered:

- Which API contracts, events, and error semantics are authoritative?
- Which modules own each responsibility and dependency?
- What are the schema, indexes, invariants, and migration boundaries?
- How do retries, timeouts, idempotency, concurrency, and recovery behave?
- Which sequence and state transitions must tests prove?
- Which decisions are facts, assumptions, proposals, or unresolved questions?

MA must distinguish HLD from LLD instead of treating a high-level blueprint as
implementation readiness.

## 3. Research basis

The design uses the following repositories as reference material and does not
copy their code, wording, diagrams, or content:

| Reference | Relevant contribution |
| --- | --- |
| [System Design Sheet](https://github.com/Gautam-aman/System-Design-Sheet) | A progression from fundamentals to HLD, LLD, advanced topics, patterns, and practice. |
| [Awesome Low-Level Design](https://github.com/ashishps1/awesome-low-level-design) | OOP, SOLID, DRY/KISS/YAGNI, UML/class diagrams, patterns, and machine-coding detail. |
| [System Design 101](https://github.com/ByteByteGoHq/system-design-101) | Visual decomposition and simple explanations of complex systems, scalability, and trade-offs. |
| [System Design Primer](https://github.com/donnemartin/system-design-primer) | Requirements, assumptions, capacity, core components, APIs, data models, bottlenecks, scaling, and real-world architectures. |

These sources are learning and reference inputs, not an authority for every
project. Project-specific requirements, technology evidence, and executable
verification remain authoritative.

## 4. Core concepts and safe terminology

MA may use contextual guidance, examples, constraints, and questions to help a
user discover a design decision. This is useful when it improves learning,
clarifies trade-offs, or keeps a workflow focused. It must never be used to
hide a material action, bypass consent, conceal risk, or manipulate a user.

| Term | MA meaning | Allowed use |
| --- | --- | --- |
| **Implicit instruction / subtextual direction** | Context, examples, rules, or constraints from which a design implication can be inferred. | Education and UX guidance only; the explicit decision and consequence must still be recorded. |
| **Oblique directive** | An indirect statement that points toward a goal without naming it directly. | May be analyzed as input; must not be used to disguise an action or approval request. |
| **Priming** | Prior context influencing interpretation of later information. | Treat as a bias risk and document it; never use covertly to force a technical or user decision. |
| **Indirect brief** | A dossier of case studies, constraints, and evidence that frames a design space. | Allowed when alternatives, assumptions, and decision ownership remain visible. |
| **Socratic dossier** | Questions and scenarios that expose requirements and trade-offs. | Preferred over covert direction; it must allow more than one valid outcome when the evidence allows it. |
| **Environmental storytelling** | Information embedded in diagrams, examples, workflows, or system context. | Allowed as an explanatory layer, never as a replacement for explicit requirements or safety warnings. |

The terms “subliminal” and “cryptic dossier” are not product features. They
describe fictional or manipulative framing and are excluded from MA behavior.

## 5. Goals

1. Produce a precise HLD artifact for system boundaries and major trade-offs.
2. Produce a precise LLD artifact for implementation contracts and behavior.
3. Maintain traceability from requirements to HLD decisions, LLD elements,
   tests, and real-world evidence.
4. Make uncertainty visible: facts, assumptions, proposals, rejected options,
   blockers, and open questions must not be conflated.
5. Use diagrams and plain-language explanations where they materially improve
   comprehension.
6. Prevent `$build` from claiming implementation readiness when the required
   LLD is incomplete or unverified.
7. Preserve the existing gated sequence and real-world case-study gate.

## 6. Non-goals

- Generating a universal architecture independent of requirements.
- Treating interview-preparation checklists as production architecture.
- Copying third-party repository content or diagrams into MA.
- Automatically choosing a technology because it appeared in a reference.
- Replacing human ownership for security, compliance, production, or approval
  decisions.
- Calling contextual guidance or an available capability evidence of execution.

## 7. User experience

### 7.1 HLD output

`$arch` must produce or update `.ma/specs/architecture.md` with:

- problem, users, scope, non-goals, and measurable definition of done
- functional and quality requirements
- workload and capacity assumptions
- context, container, component, and data-flow views as applicable
- subsystem responsibilities and interface ownership
- architecture style selection and rejected alternatives
- technology inventory and source-backed rationale
- availability, consistency, scalability, security, and operability decisions
- failure modes, migration, rollback, risks, and open questions
- explicit handoff to `$sage`

### 7.2 LLD output

The implementation-ready design must produce `.ma/specs/low-level-design.md`
with:

- component/module ownership and dependency direction
- public APIs, events, commands, schemas, validation, and compatibility rules
- database entities, indexes, constraints, retention, and migration strategy
- sequence diagrams for primary, failure, retry, and recovery paths
- state machines and invariants where state exists
- concurrency, idempotency, timeout, retry, and transaction behavior
- authorization checks and trust-boundary enforcement
- observability fields, error taxonomy, and operational signals
- test cases mapped to requirements and design elements
- unresolved decisions and the exact next bounded build slice

### 7.3 Evidence status

Every material design claim must be labeled as one of:

- `FACT`: observed in the repository, runtime, or authoritative source
- `ASSUMPTION`: explicitly introduced to proceed and subject to validation
- `PROPOSAL`: a design recommendation, not yet verified
- `VERIFIED`: supported by source evidence or successful execution
- `BLOCKED`: cannot be responsibly decided with current evidence

### 7.4 Precision requirements

The artifacts must be specific enough that another engineer can implement the
bounded slice without reconstructing the design from vague prose. The
following requirements are mandatory when applicable:

| Design area | Required detail | Invalid generic substitute |
| --- | --- | --- |
| Scope | Named actors, use cases, non-goals, and measurable success criteria. | “Build a scalable platform.” |
| Workload | Request rate, payload size, data volume, growth rate, latency target, availability target, and read/write ratio, each marked observed or assumed. | “It must handle high traffic.” |
| Boundaries | Named components, ownership, input/output, dependency direction, and trust boundary for each component. | “Use microservices for separation.” |
| API | Method/event name, version, request/response shape, validation, auth, idempotency, errors, timeout, and compatibility rule. | “Expose an API.” |
| Data | Entity fields, types, keys, constraints, indexes, consistency model, retention, migration, and deletion behavior. | “Store it in a database.” |
| Behavior | Happy path, failure path, retry policy, timeout behavior, recovery, and state transitions. | “Handle errors gracefully.” |
| Scalability | Identified bottleneck, trigger threshold, mitigation, cost, and trade-off. | “Add caching and horizontal scaling.” |
| Security | Asset, actor, trust boundary, threat, control, residual risk, and verification method. | “Use secure authentication.” |
| Operations | Logs, metrics, traces, alerts, runbook action, SLO impact, and rollback signal. | “Add monitoring.” |
| Testing | Requirement-to-test mapping with fixture, action, expected result, and failure evidence. | “Add unit and integration tests.” |

The validator must reject empty, duplicated, placeholder, or purely adjectival
values in required fields. Terms such as “scalable,” “secure,” “robust,”
“enterprise-grade,” and “best practice” are not evidence unless accompanied by
the measurable constraint, mechanism, and verification method they refer to.

### 7.5 Required design views

MA should select views based on the system rather than generate diagrams for
decoration:

1. **Context view:** actors, external systems, trust boundaries, and business
   responsibilities.
2. **Container/component view:** deployable units or modules, interfaces,
   ownership, dependencies, and data stores.
3. **Sequence view:** primary request plus at least one timeout, retry, or
   partial-failure path for every stateful or distributed flow.
4. **Data view:** entities, relationships, indexes, consistency, lifecycle,
   and migration boundaries.
5. **State view:** states, events, guards, invariants, terminal states, and
   recovery transitions when lifecycle behavior exists.

Each view must link back to named requirements and must not introduce a
component, data store, or interaction absent from the written contract.

## 8. Workflow and gates

```mermaid
flowchart LR
  A[Requirements] --> B[$arch: HLD]
  B --> C[$sage: technology evidence]
  C --> D[$flow: behavior and states]
  D --> E[$vet: security and failure review]
  E --> F[$vibe: usability and operability]
  F --> G[LLD contract]
  G --> H[$tdd and $build]
  H --> I[Real-world case study]
  I --> J[Release evidence]
```

The LLD gate must fail closed when required contracts, diagrams, invariants,
or test mappings are missing. A design may remain a documented proposal, but
it must not be labeled implementation-ready.

## 9. Acceptance criteria

- A representative project produces both HLD and LLD artifacts from one goal.
- HLD and LLD contain machine-readable status, assumptions, evidence, and
  blockers.
- Every LLD API, data model, sequence, and invariant maps to at least one
  acceptance or regression test.
- `$build` refuses a slice with an incomplete required LLD.
- A stale or mismatched design fingerprint is rejected after implementation
  changes.
- A real-world case study demonstrates the design path before the capability is
  considered complete or release-ready.
- User-facing output explains indirect context as context; it never presents
  hidden persuasion as an instruction or approval.
- Existing user projects remain unaffected when MA's own repository-only gates
  are evaluated.

### 9.1 Quality acceptance bar

The feature is not complete if the output only names patterns or technologies.
It must demonstrate all of the following in a real case study:

- a capacity model with explicit assumptions and units
- at least one rejected architecture alternative with a reason tied to a
  requirement or constraint
- a component boundary with a typed interface and owner
- a concrete schema or data contract with constraints and indexes where data
  is persisted
- a primary sequence and a failure/recovery sequence
- an invariant or state transition when the workflow is stateful
- a security control mapped to a threat and verification step
- a test mapping that executes successfully
- a documented limitation where the evidence does not support a stronger claim

## 10. Risks and mitigations

| Risk | Mitigation |
| --- | --- |
| Over-designed documents slow delivery | Require the smallest design surface that proves the current slice. |
| Generated diagrams look precise but are wrong | Tie diagrams to contracts, assumptions, and executable tests. |
| Reference repositories bias technology selection | Use them for method, then require project-specific evidence through `$sage`. |
| Indirect guidance hides important consequences | Require explicit decisions, alternatives, risks, and approval boundaries. |
| LLD becomes language-specific too early | Keep the contract language-neutral until the implementation boundary is chosen. |

## 11. License and attribution boundary

MA may link to and learn from the referenced repositories. It must not import
their content or code into the product without review. In particular, the
referenced repositories advertise different licenses, including GPL-3.0 for
Awesome Low-Level Design and CC BY-NC-ND 4.0 for ByteByteGo System Design 101.
Any future bundled material requires a separate provenance and license check.
