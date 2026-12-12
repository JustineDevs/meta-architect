import assert from "node:assert/strict";
import test from "node:test";
import {
  githubRepositoryIdentity,
  queryGitHubRepositorySource,
  queryPinnedGitHubSource,
} from "../src/runtime/github-source.js";

test("GitHub repository identities normalize registry repository URLs", () => {
  assert.equal(
    githubRepositoryIdentity("git+https://github.com/example/project.git"),
    "example/project",
  );
  assert.equal(githubRepositoryIdentity("git@github.com:example/project.git"), "example/project");
  assert.equal(githubRepositoryIdentity("git://github.com/example/project.git"), "example/project");
  assert.equal(githubRepositoryIdentity("https://gitlab.com/example/project"), null);
});

test("pinned GitHub fallback verifies repository identity and content", async () => {
  const calls = [];
  const result = await queryPinnedGitHubSource(
    { repo: "example/project", commit: "a".repeat(40) },
    {
      fetchImpl: async (url) => {
        calls.push(url);
        return {
          ok: true,
          async json() {
            if (url.includes("/commits/"))
              return { html_url: "https://github.com/example/project/commit/abc" };
            return [{ name: "README.md" }, { name: "src" }];
          },
        };
      },
    },
  );
  assert.equal(result.status, "VERIFIED");
  assert.equal(result.transport, "github-rest");
  assert.equal(result.contentEvidence.includes("readme.md"), true);
  assert.equal(calls.length, 2);
});

test("unpinned repository evidence stays unavailable", async () => {
  const result = await queryPinnedGitHubSource({ repo: "example/project", commit: "main" });
  assert.equal(result.status, "UNAVAILABLE");
});

test("pinned GitHub fallback uses raw content when the API is rate limited", async () => {
  const result = await queryPinnedGitHubSource(
    { repo: "example/project", commit: "b".repeat(40) },
    {
      fetchImpl: async (url) => {
        if (url.includes("api.github.com")) return { ok: false, status: 403 };
        return {
          ok: url.endsWith("README.md"),
          async text() {
            return "Pinned project documentation";
          },
        };
      },
    },
  );
  assert.equal(result.status, "VERIFIED");
  assert.equal(result.transport, "github-raw");
  assert.deepEqual(result.contentEvidence, ["readme.md"]);
});

test("un-pinned library repositories resolve a full default-branch commit before verification", async () => {
  const calls = [];
  const result = await queryGitHubRepositorySource(
    { repository: "git+https://github.com/example/project.git" },
    {
      fetchImpl: async (url) => {
        calls.push(url);
        return {
          ok: true,
          async json() {
            if (url.endsWith("/example/project")) return { default_branch: "main" };
            if (url.endsWith("/commits/main")) return { sha: "c".repeat(40) };
            return [{ name: "README.md" }, { name: "LICENSE" }];
          },
        };
      },
    },
  );
  assert.equal(result.status, "VERIFIED");
  assert.equal(result.commit, "c".repeat(40));
  assert.equal(result.defaultBranch, "main");
  assert.equal(result.resolvedFrom, "github-default-branch");
  assert.equal(calls.length, 4);
});

test("GitHub Atom feed fallback resolves a commit when REST is rate limited", async () => {
  const result = await queryGitHubRepositorySource(
    { repository: "example/project" },
    {
      fetchImpl: async (url) => {
        if (url.includes("api.github.com")) return { ok: false, status: 403 };
        if (url.endsWith("commits/HEAD.atom")) {
          return {
            ok: true,
            async text() {
              return `<id>tag:github.com,2008:Grit::Commit/${"d".repeat(40)}</id>`;
            },
          };
        }
        return {
          ok: url.endsWith("README.md"),
          async text() {
            return "Pinned project documentation";
          },
        };
      },
    },
  );
  assert.equal(result.status, "VERIFIED");
  assert.equal(result.commit, "d".repeat(40));
  assert.equal(result.resolvedFrom, "github-atom-feed");
  assert.equal(result.transport, "github-raw");
});
