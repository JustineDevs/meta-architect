import assert from "node:assert/strict";
import test from "node:test";
import {
  createLibraryDossier,
  validateLibraryCollectionCatalog,
} from "../src/runtime/library-dossiers.js";

test("library dossier preserves observed facts and explicit unknowns", () => {
  const dossier = createLibraryDossier({
    entry: {
      status: "VERIFIED",
      package: "example-lib",
      registry: "npm",
      authority: "npm Registry",
      latestVersion: "1.2.3",
      license: "MIT",
      repository: "https://github.com/example/example-lib.git",
      sourceUrl: "https://registry.npmjs.org/example-lib",
      documentation: "https://example.test/registry",
    },
    sourceEntry: {
      repo: "example/example-lib",
      pinnedCommit: "a".repeat(40),
      evidenceGrade: "VERIFIED",
      liveProbe: { transport: "github-raw" },
    },
    recordedAt: "2026-12-12T00:00:00.000Z",
  });
  assert.equal(dossier.collection, "javascript-libraries");
  assert.equal(dossier.dossierStatus, "VERIFIED");
  assert.equal(dossier.claims.length, 0);
  assert.ok(dossier.unknowns.includes("runtime capability fit"));
  assert.equal(dossier.sourceEvidence.upstream.commit, "a".repeat(40));
});

test("library collection catalog is read-only and non-promoting", () => {
  const catalog = validateLibraryCollectionCatalog();
  assert.equal(catalog.policy.readOnly, true);
  assert.equal(catalog.policy.dossierUnlocksRecommendation, false);
  assert.ok(catalog.collections.some((collection) => collection.id === "javascript-libraries"));
});
