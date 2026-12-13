# Documentation index

Use the public site for the shortest user path. Use this directory for the
repository-level contracts, release evidence, and implementation notes.

## 1. Start here

<table>
  <tr><th>Guide</th><th>Purpose</th></tr>
  <tr><td><a href="./getting-started.md">Getting started</a></td><td>Install, set up, and run the first gated workflow.</td></tr>
  <tr><td><a href="./onboarding.md">Onboarding</a></td><td>Compact contributor and operator path.</td></tr>
  <tr><td><a href="./skills.md">Skills reference</a></td><td>Umbrella, gated lanes, and non-gating helpers.</td></tr>
  <tr><td><a href="./mcp-setup.md">MCP setup</a></td><td>Evidence sources and first-party read-only capabilities.</td></tr>
</table>

## 2. Operate the workflow

<table>
  <tr><th>Guide</th><th>Guide</th><th>Guide</th></tr>
  <tr><td><a href="./maestro-jev.md">Maestro decision core</a></td><td><a href="./autonomous-tasks.md">Autonomous tasks</a></td><td><a href="./setup-lifecycle.md">Setup lifecycle</a></td></tr>
  <tr><td><a href="./continuity-graph.md">Continuity graph</a></td><td><a href="./runtime-retention.md">Runtime retention</a></td><td><a href="./project-context.md">Project context</a></td></tr>
  <tr><td><a href="./installed-sdk.md">Installed support bundle</a></td><td></td><td></td></tr>
</table>

## 3. Integrate and publish

<table>
  <tr><th>Guide</th><th>Guide</th><th>Guide</th></tr>
  <tr><td><a href="./codex-integration.md">Codex integration</a></td><td><a href="./chatgpt-integration.md">ChatGPT integration</a></td><td><a href="./skills-publishing.md">Skills publishing</a></td></tr>
  <tr><td><a href="./vendor-plugin-publishing.md">Vendor plugin publishing</a></td><td><a href="../plugins/meta-architect/README.md">Plugin bundle</a></td><td><a href="./release-spec.md">Release specification</a></td></tr>
</table>

## 4. Verify and secure

<table>
  <tr><th>Guide</th><th>Guide</th><th>Guide</th></tr>
  <tr><td><a href="./conformance-matrix.md">Conformance matrix</a></td><td><a href="./vendor-support-matrix.md">Vendor support matrix</a></td><td><a href="./live-regression.md">Live regression workflow</a></td></tr>
  <tr><td><a href="./ossf-best-practices.md">Security evidence</a></td><td><a href="./disk-optimization.md">Disk-bounded test runs</a></td><td><a href="./architect-review.md">External architect review</a></td></tr>
</table>

## 5. Design contracts

<table>
  <tr><th>Document</th><th>Purpose</th></tr>
  <tr><td><a href="./prd/0001-precision-hld-lld-design.md">HLD and LLD design PRD</a></td><td>Product requirements for precise, evidence-backed system and implementation design.</td></tr>
  <tr><td><a href="./adr/0008-evidence-backed-hld-lld-contract.md">ADR 0008</a></td><td>Decision record separating HLD from LLD and keeping contextual guidance explicit and safe.</td></tr>
  <tr><td><a href="./prd/0002-project-dna-profile.md">Project DNA profile PRD</a></td><td>Requirements for <code>$profile</code>, evidence-aware diagrams, drift, diffs, and architecture rehearsal.</td></tr>
  <tr><td><a href="./adr/0009-project-dna-profile.md">ADR 0009</a></td><td>Decision record for the read-only Project DNA and architecture evidence surface.</td></tr>
  <tr><td><a href="./prd/0003-sage-candidate-research.md">Sage candidate research PRD</a></td><td>Requirements for evidence-backed candidate discovery, comparison, and promotion.</td></tr>
  <tr><td><a href="./adr/0010-sage-candidate-research.md">ADR 0010</a></td><td>Decision record for deterministic, evidence-aware Sage candidate research.</td></tr>
  <tr><td><a href="./prd/0004-arch-evidence-contract.md">Arch evidence PRD</a></td><td>Project-grounded architecture, HLD, LLD, and tradeoff requirements.</td></tr>
  <tr><td><a href="./adr/0011-arch-evidence-contract.md">ADR 0011</a></td><td>Decision record for the project-grounded Arch contract.</td></tr>
  <tr><td><a href="./prd/0005-flow-evidence-contract.md">Flow evidence PRD</a></td><td>State, transition, failure, retry, and recovery verification requirements.</td></tr>
  <tr><td><a href="./adr/0012-flow-evidence-contract.md">ADR 0012</a></td><td>Decision record for Flow state and failure evidence.</td></tr>
  <tr><td><a href="./prd/0006-vet-evidence-contract.md">Vet evidence PRD</a></td><td>Threat, trust-boundary, control, and residual-risk requirements.</td></tr>
  <tr><td><a href="./adr/0013-vet-evidence-contract.md">ADR 0013</a></td><td>Decision record for Vet threat-to-control verification.</td></tr>
  <tr><td><a href="./prd/0007-vibe-evidence-contract.md">Vibe evidence PRD</a></td><td>Human, developer, operator, and accessibility experience requirements.</td></tr>
  <tr><td><a href="./adr/0014-vibe-evidence-contract.md">ADR 0014</a></td><td>Decision record for Vibe human and developer experience evidence.</td></tr>
  <tr><td><a href="./prd/0008-tdd-evidence-contract.md">TDD evidence PRD</a></td><td>Regression-first behavior contracts and traceability requirements.</td></tr>
  <tr><td><a href="./adr/0015-tdd-evidence-contract.md">ADR 0015</a></td><td>Decision record for the TDD verification handoff.</td></tr>
  <tr><td><a href="./prd/0009-build-release-evidence-contract.md">Build evidence PRD</a></td><td>Bounded implementation, artifact, deployment, rollback, and release requirements.</td></tr>
  <tr><td><a href="./adr/0016-build-release-evidence-contract.md">ADR 0016</a></td><td>Decision record for Build release evidence and readiness boundaries.</td></tr>
  <tr><td><a href="./prd/0010-vet-security-skill-composition.md">Vet security composition PRD</a></td><td>Requirements for native security capability packs and safe optional skill references.</td></tr>
  <tr><td><a href="./adr/0017-vet-security-skill-composition.md">ADR 0017</a></td><td>Decision record for native security capabilities behind Vet.</td></tr>
  <tr><td><a href="./reference/vet-skill-mapping.md">Vet skill mapping</a></td><td>Mapping from local research skills to native Vet capability packs.</td></tr>
</table>

Every lane contract is native-first: Arch, Sage, Flow, Vet, Vibe, TDD, and
Build ship their baseline capabilities with Meta-Architect. Installed vendor or
user skills are optional research references or adapters and never a prerequisite
for a clean install.

## 6. Demonstrate the product

<table>
  <tr><th>Guide</th><th>Guide</th><th>Guide</th></tr>
  <tr><td><a href="../DEMO.md">Production demo</a></td><td><a href="./demo/REAL_DEMO_RUNBOOK.md">Real demo runbook</a></td><td><a href="./demo/DEMO_STORY.md">Demo story</a></td></tr>
  <tr><td><a href="./demo/PROSPECT_CHECKLIST.md">Prospect checklist</a></td><td><a href="../COVERAGE.md">Coverage matrix</a></td><td></td></tr>
</table>

## 7. Release evidence

<table>
  <tr><th>Record</th><th>Record</th><th>Record</th></tr>
  <tr><td><a href="./qa/release-readiness-0.15.5.md">Release readiness for 0.15.5</a></td><td><a href="./qa/release-issue-gates-0.15.5.json">Release issue gates for 0.15.5</a></td><td><a href="../CHANGELOG.md">Current changelog</a></td></tr>
</table>

Release-readiness files and live-regression JSON are evidence records. They are
not evergreen setup instructions and must be read with their release version.

## 8. Repository policies

<table>
  <tr><th>Policy</th><th>Policy</th><th>Policy</th><th>Policy</th></tr>
  <tr><td><a href="../README.md">README</a></td><td><a href="../CONTRIBUTING.md">Contributing</a></td><td><a href="../SECURITY.md">Security policy</a></td><td><a href="../CODE_OF_CONDUCT.md">Code of conduct</a></td></tr>
</table>

The dated ADRs, QA snapshots, and integration reports remain available for
traceability. They are historical records, not current compatibility claims.
