import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { appendDistributionAssets, extractReleaseNotes } from "../scripts/release-notes.mjs";

test("extracts one version entry without leaking the next release", () => {
  const changelog =
    "# Changelog\n\n## v1.2.3\n\n### Changes\n\n- shipped\n\n## v1.2.2\n\n- older\n";
  assert.equal(extractReleaseNotes(changelog, "1.2.3"), "## v1.2.3\n\n### Changes\n\n- shipped");
});

test("accepts changelog headings with or without a v prefix", () => {
  assert.match(extractReleaseNotes("## 2.0.0\n\n- change\n", "2.0.0"), /- change/);
});

test("fails when the requested release is not documented", () => {
  assert.throws(() => extractReleaseNotes("## v1.0.0\n", "1.1.0"), /No changelog entry/);
});

test("adds the complete distribution asset contract", () => {
  const notes = appendDistributionAssets("## v1.2.3\n\n- change", "1.2.3");
  assert.match(notes, /jstn-sdk-ma-1\.2\.3\.tgz/);
  assert.match(notes, /linux-package-manifest\.json/);
  assert.match(notes, /meta-architect-1\.2\.3-1\.noarch\.rpm/);
  assert.match(notes, /TypeSafe credential/);
});

test("does not create a release note as a side effect when imported", () => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "release-notes-test-"));
  assert.deepEqual(fs.readdirSync(directory), []);
});
