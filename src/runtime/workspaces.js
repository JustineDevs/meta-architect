import { createHash } from "node:crypto";
import { ensureDir, readJson, writeFileIfMissing, writeJson } from "../fs-utils.js";
import { getRuntimeSubsystemPath } from "../paths.js";

export function getWorkspacesRoot() {
  return getRuntimeSubsystemPath("workspaces");
}

export function getWorkspacesIndexPath() {
  return getRuntimeSubsystemPath("workspaces", "index.json");
}

export async function seedWorkspaceArtifacts() {
  await ensureDir(getWorkspacesRoot());
  await writeFileIfMissing(
    getWorkspacesIndexPath(),
    `${JSON.stringify(
      {
        schemaVersion: "0.1.0",
        items: [],
      },
      null,
      2,
    )}\n`,
  );
}

export async function registerWorkspace({ root, projectIndex = null } = {}) {
  if (typeof root !== "string" || root.trim() === "") {
    throw new Error("workspace registration requires a repository root");
  }

  const index = await readJson(getWorkspacesIndexPath()).catch(() => ({
    schemaVersion: "0.1.0",
    items: [],
  }));
  const resolvedRoot = root.trim();
  const id = `workspace-${createHash("sha256").update(resolvedRoot).digest("hex").slice(0, 16)}`;
  const existing = Array.isArray(index.items) ? index.items : [];
  const item = {
    id,
    name: projectIndex?.project?.name ?? "current-project",
    kind: "mission-workspace",
    scope: "project",
    root: ".",
    registeredAt:
      existing.find((entry) => entry.id === id)?.registeredAt ?? new Date().toISOString(),
    context: [
      ".ma/context/project-index.json",
      ".ma/context/agent-brief.md",
      ".ma/context/technology-capability-matrix.json",
    ],
    source: "ma-setup",
  };
  const next = {
    ...index,
    schemaVersion: "0.1.0",
    items: [...existing.filter((entry) => entry.id !== id), item],
  };
  await writeJson(getWorkspacesIndexPath(), next);
  return item;
}
