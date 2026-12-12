import assert from "node:assert/strict";
import test from "node:test";
import {
  collectLibraryRegistryEvidence,
  queryLibraryRegistry,
  validateLibraryRegistryCatalog,
} from "../src/runtime/library-registry.js";

test("library registry catalog is explicit, read-only, and non-promoting", () => {
  const catalog = validateLibraryRegistryCatalog();
  assert.equal(catalog.policy.readOnly, true);
  assert.equal(catalog.policy.registryMetadataUnlocksRecommendation, false);
  assert.ok(catalog.registries.some((registry) => registry.id === "npm"));
});

test("Sage can fan out exact package lookups without treating them as approval", async () => {
  const calls = [];
  const result = await collectLibraryRegistryEvidence({
    technologies: [
      { name: "zod", ecosystem: "javascript" },
      { name: "requests", ecosystem: "python" },
    ],
    fetchImpl: async (url) => {
      calls.push(url);
      return {
        ok: true,
        async json() {
          if (url.includes("pypi.org")) {
            return {
              info: {
                version: "2.32.0",
                license: "Apache-2.0",
                home_page: "https://example.test/requests",
              },
            };
          }
          return {
            "dist-tags": { latest: "3.0.0" },
            versions: { "3.0.0": { license: { type: "MIT" }, dist: { integrity: "sha512-test" } } },
            repository: { url: "git+https://github.com/colinhacks/zod.git" },
          };
        },
      };
    },
  });
  assert.equal(
    result.every((entry) => entry.status === "VERIFIED"),
    true,
  );
  assert.equal(
    result.some((entry) => entry.package === "zod" && entry.latestVersion === "3.0.0"),
    true,
  );
  assert.equal(
    result.some((entry) => entry.package === "requests" && entry.registry === "pypi"),
    true,
  );
  assert.equal(calls.length, 2);
});

test("registry failures remain explicit and do not become missing package claims", async () => {
  const result = await queryLibraryRegistry(
    {
      id: "npm",
      authority: "npm Registry",
      metadataUrl: "https://registry.npmjs.org/{package}",
      packageNamePattern: "^[A-Za-z0-9_.-]+$",
    },
    "unknown-package",
    { fetchImpl: async () => ({ ok: false, status: 404 }) },
  );
  assert.equal(result.status, "UNAVAILABLE");
  assert.equal(result.httpStatus, 404);
});

test("NuGet registration metadata preserves the latest package facts", async () => {
  const registry = validateLibraryRegistryCatalog().registries.find(
    (candidate) => candidate.id === "nuget",
  );
  const result = await queryLibraryRegistry(registry, "Example.Package", {
    fetchImpl: async () => ({
      ok: true,
      async json() {
        return {
          items: [
            {
              items: [
                {
                  catalogEntry: {
                    version: "8.0.1-beta1",
                    listed: true,
                    licenseExpression: "MIT",
                    projectUrl: "https://example.test/project",
                    repository: { url: "https://github.com/example/project" },
                  },
                },
                {
                  catalogEntry: {
                    version: "8.0.0",
                    listed: true,
                    licenseExpression: "MIT",
                    projectUrl: "https://example.test/project",
                    repository: { url: "https://github.com/example/project" },
                  },
                },
                {
                  catalogEntry: {
                    version: "8.1.0-beta1",
                    listed: true,
                    licenseExpression: "MIT",
                    projectUrl: "https://example.test/project",
                    repository: { url: "https://github.com/example/project" },
                  },
                },
              ],
            },
          ],
        };
      },
    }),
  });
  assert.equal(result.status, "VERIFIED");
  assert.equal(result.latestVersion, "8.0.0");
  assert.equal(result.latestAvailableVersion, "8.1.0-beta1");
  assert.equal(result.license, "MIT");
  assert.equal(result.repository, "https://github.com/example/project");
  assert.equal(result.homepage, "https://example.test/project");
});
