import assert from "node:assert/strict";
import test from "node:test";
import {
  buildSageCandidateMatrix,
  deriveSageRequirements,
  promoteSageCandidate,
} from "../src/runtime/sage-research.js";

test("Sage derives explicit requirements and ranks candidates without upgrading evidence", () => {
  const requirements = deriveSageRequirements({ idea: "choose an HTTP framework" });
  assert.equal(requirements.requirements.length >= 7, true);
  const matrix = buildSageCandidateMatrix({
    idea: "choose an HTTP framework",
    sourceEntries: [
      {
        repo: "one/framework",
        endpoint: "https://example.test/one",
        evidenceGrade: "VERIFIED",
        category: "upstream",
        sourceRole: "upstream",
        liveProbe: { serverVersion: "1" },
      },
      {
        repo: "two/framework",
        endpoint: "https://example.test/two",
        evidenceGrade: "PARTIAL",
        category: "upstream",
        sourceRole: "upstream",
      },
    ],
  });
  assert.equal(matrix.candidates.length, 2);
  assert.equal(matrix.candidates[0].candidate, "one/framework");
  assert.notEqual(matrix.candidates[0].status, "VERIFIED");
  assert.equal(matrix.recommendation, null);
  assert.equal(matrix.blockers.length > 0, true);
  assert.equal(matrix.candidates[0].score.rubricVersion, "1");
});

test("Sage promotion requires a pinned, attributable source", () => {
  const matrix = buildSageCandidateMatrix({
    idea: "queue-backed worker",
    sourceEntries: [
      {
        repo: "acme/queue",
        endpoint: "https://example.test/docs",
        category: "queue",
        evidenceGrade: "VERIFIED",
      },
    ],
  });
  const promoted = promoteSageCandidate(matrix.candidates[0], {
    commit: "a".repeat(40),
    version: "1.2.3",
    license: "MIT",
    docs: "https://example.test/docs/1.2.3",
  });
  assert.equal(promoted.sourceLock.commit, "a".repeat(40));
  assert.equal(promoted.status, "CONDITIONAL");
  assert.throws(() => promoteSageCandidate(matrix.candidates[0], { version: "1" }), /pinned/);
});

test("Sage keeps conflicting evidence blocked", () => {
  const matrix = buildSageCandidateMatrix({
    idea: "storage",
    sourceEntries: [
      { repo: "acme/storage", endpoint: "https://example.test", evidenceGrade: "CONFLICTING" },
    ],
  });
  assert.equal(matrix.candidates[0].status, "CONFLICTING");
  assert.throws(
    () =>
      promoteSageCandidate(matrix.candidates[0], {
        commit: "a".repeat(40),
        version: "1",
        license: "MIT",
        docs: "https://example.test",
      }),
    /conflicting/,
  );
});

test("Sage carries official library records into comparable candidate provenance", () => {
  const matrix = buildSageCandidateMatrix({
    idea: "choose a TypeScript validation library",
    sourceEntries: [
      {
        repo: "colinhacks/zod",
        candidate: "zod",
        endpoint: "https://registry.npmjs.org/zod",
        category: "library-registry:npm",
        sourceRole: "authoritative",
        registry: "npm",
        latestVersion: "4.0.0",
        license: "MIT",
        repository: "https://github.com/colinhacks/zod.git",
        documentation: "https://zod.dev/",
        evidenceGrade: "VERIFIED",
        liveProbe: {
          transport: "official-library-registry",
          repository: "https://github.com/colinhacks/zod.git",
          license: "MIT",
          latestVersion: "4.0.0",
        },
      },
    ],
  });
  const candidate = matrix.candidates[0];
  assert.equal(candidate.candidate, "zod");
  assert.equal(candidate.upstream.repo, "colinhacks/zod");
  assert.equal(candidate.upstream.version, "4.0.0");
  assert.equal(candidate.upstream.license, "MIT");
  assert.equal(candidate.upstream.docs, "https://zod.dev/");
  assert.equal(candidate.provenance.registry, "npm");
  assert.equal(
    candidate.claims.some((claim) => claim.claim === "package-license"),
    true,
  );
  assert.notEqual(candidate.status, "VERIFIED");
});
