# Sage library registry evidence and dossiers

Sage uses a separate read-only registry catalog for exact package metadata. The
catalog currently covers npm, PyPI, crates.io, and NuGet. A lookup records the
package identity, the latest stable registry version when the registry exposes
version ordering, the latest available version separately when it is a
prerelease, the license field when published, source repository or homepage,
and the authoritative metadata URL.

Registry metadata is candidate evidence, not approval. Sage also writes a
reusable dossier for each lookup under
`.ma/evidence/sage/library-dossiers/`. Each dossier separates observed facts
from claims and unknowns. It does not prove
security, maintenance, operational fit, compatibility with this workspace, or
migration cost. Those claims remain explicit Sage requirements and must be
backed by the upstream project, official documentation, and bounded runtime
checks.

`mcp/library-collections.json` routes dossiers by ecosystem and allowed lane.
It is a routing catalog, not a ranking list. Dossiers contain no invented
capability claims; an empty claims list is intentional until official
documentation or pinned upstream evidence supports a claim.

When Sage compares technologies, it carries these records into the candidate
matrix instead of reducing a package to a name. Candidate provenance includes
the registry identity, observed version, published license, package repository,
official project homepage or documentation, registry record, and the exact
GitHub repository/commit when upstream resolution succeeds. This makes a
registry record reusable context while keeping the approval boundary explicit:
package metadata and repository access can establish provenance, but they do
not establish workload fit, security, operations, maintenance, or migration
suitability.

The resulting flow is:

```text
official registry record
        ↓
reusable library dossier
        ↓
candidate matrix with provenance and claim receipts
        ↓
project-specific probes and lane gates
        ↓
recommendation, or an explicit block
```

Sage may compare multiple real candidates and show a score breakdown, but a
high score cannot upgrade a `PARTIAL`, `MISSING`, or `CONFLICTING` candidate.
For example, Hono and Fastify can be compared from npm records and pinned
GitHub content, while the recommendation remains blocked until the AmbiOS-AI
runtime, security, operations, and migration requirements are actually
verified.

For repository evidence, Sage preserves the full commit pin from
`mcp/source-registry.json`. For a package whose registry metadata points to a
GitHub repository, Sage also resolves the repository's current commit through
the official GitHub API. If unauthenticated REST requests are rate-limited, it
uses the repository's official Atom commit feed, then verifies `README` and
`LICENSE` content through GitHub's raw-content endpoint at that exact commit.
The resulting commit and content files are recorded in the dossier. A package
with no verifiable repository content remains `PARTIAL`; Sage never upgrades it
from registry metadata alone.

The configured MCP transport remains available for curated reference sources
and explicit refreshes. It is not required for ordinary package registry and
package-upstream evidence, so a GitMCP outage does not erase or inflate the
library records.

Manufact is used for publishing checks and end-to-end MCP evaluations of the
deployed server. It is not treated as a library registry. This separation keeps
package metadata, repository provenance, and hosted MCP verification from being
confused with one another.
