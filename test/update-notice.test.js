import assert from "node:assert/strict";
import test from "node:test";
import { notifyAvailableUpdate, UPDATE_CHECK_INTERVAL_MS } from "../src/update-notice.js";

test("update notice uses the cached OSS notifier contract and explicit global command", () => {
  let options;
  let notification;
  const result = notifyAvailableUpdate({
    createNotifier(input) {
      options = input;
      return {
        notify(inputNotification) {
          notification = inputNotification;
        },
      };
    },
    isInteractive: true,
    environment: {},
  });

  assert.equal(result.status, "started");
  assert.equal(options.updateCheckInterval, UPDATE_CHECK_INTERVAL_MS);
  assert.equal(options.shouldNotifyInNpmScript, false);
  assert.match(notification.message, /npm install --global @jstn-sdk\/ma@latest/);
  assert.equal(notification.isGlobal, true);
});

test("update notice stays silent for automated or non-interactive runs", () => {
  let called = false;
  const createNotifier = () => {
    called = true;
    return { notify() {} };
  };

  assert.deepEqual(
    notifyAvailableUpdate({ createNotifier, isInteractive: false, environment: {} }),
    { status: "skipped", reason: "non_interactive_or_automated_run" },
  );
  assert.deepEqual(
    notifyAvailableUpdate({ createNotifier, isInteractive: true, environment: { CI: "1" } }),
    { status: "skipped", reason: "non_interactive_or_automated_run" },
  );
  assert.equal(called, false);
});
