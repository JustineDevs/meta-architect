import fs from "node:fs";
import path from "node:path";
import updateNotifier from "update-notifier";
import { packageRoot } from "./paths.js";

const updateCheckInterval = 1000 * 60 * 60 * 24;

function loadPackageMetadata() {
  return JSON.parse(fs.readFileSync(path.join(packageRoot, "package.json"), "utf8"));
}

export function notifyAvailableUpdate({
  createNotifier = updateNotifier,
  isInteractive = Boolean(process.stdout.isTTY),
  environment = process.env,
} = {}) {
  if (!isInteractive || environment.CI || environment.NODE_ENV === "test") {
    return { status: "skipped", reason: "non_interactive_or_automated_run" };
  }

  const packageJson = loadPackageMetadata();
  const notifier = createNotifier({
    pkg: packageJson,
    updateCheckInterval,
    shouldNotifyInNpmScript: false,
  });

  notifier.notify({
    message:
      "Update available: {currentVersion} → {latestVersion}. " +
      "Run `npm install --global @jstn-sdk/ma@latest` to update MA.",
    isGlobal: true,
  });

  return { status: "started", package: packageJson.name, current: packageJson.version };
}

export const UPDATE_CHECK_INTERVAL_MS = updateCheckInterval;
