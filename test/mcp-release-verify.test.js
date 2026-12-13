import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import test from "node:test";

const root = process.cwd();
const verifier = path.join(root, "scripts", "mcp-release-verify.mjs");
const packageVersion = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8")).version;
const canonicalEndpoint = "https://calm-cloud-0d8ea.run.mcp-use.com/mcp";

test("canonical hosted MCP endpoint is consistent across release and plugin configuration", () => {
  const verifierSource = fs.readFileSync(verifier, "utf8");
  const pluginConfig = fs.readFileSync(
    path.join(root, "plugins", "meta-architect", ".mcp.json"),
    "utf8",
  );
  const readme = fs.readFileSync(path.join(root, "README.md"), "utf8");
  assert.match(verifierSource, new RegExp(canonicalEndpoint.replaceAll(".", "\\.")));
  assert.match(pluginConfig, new RegExp(canonicalEndpoint.replaceAll(".", "\\.")));
  assert.match(readme, new RegExp(canonicalEndpoint.replaceAll(".", "\\.")));
  assert.doesNotMatch(verifierSource, /https:\/\/ma\.jstn\.site\/mcp/);
  assert.doesNotMatch(pluginConfig, /https:\/\/ma\.jstn\.site\/mcp/);
});

test("MCP deployment host validation is runtime-configured for hosted platforms", () => {
  const source = fs.readFileSync(path.join(root, "mcp", "meta-architect-mcp", "index.ts"), "utf8");
  assert.match(source, /process\.env\.MCP_ALLOWED_HOSTS/);
  assert.match(source, /host: "0\.0\.0\.0"/);
  assert.match(source, /\.\.\.\(allowedHosts\.length > 0 \? \{ allowedHosts \} : \{\}\)/);
  assert.doesNotMatch(source, /calm-cloud-0d8ea\.run\.mcp-use\.com/);
  assert.doesNotMatch(source, /allowedOrigins: \[/);
});

async function runVerifier(version) {
  const server = http.createServer((_request, response) => {
    response.writeHead(200, { "content-type": "text/event-stream" });
    response.end(
      `event: message\ndata: ${JSON.stringify({ result: { serverInfo: { version } } })}\n\n`,
    );
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const port = server.address().port;
  const child = spawn(process.execPath, [verifier], {
    cwd: root,
    env: { ...process.env, MCP_RELEASE_URL: `http://127.0.0.1:${port}/mcp` },
    stdio: ["ignore", "pipe", "pipe"],
  });
  let stdout = "";
  let stderr = "";
  child.stdout.on("data", (chunk) => (stdout += chunk));
  child.stderr.on("data", (chunk) => (stderr += chunk));
  const exitCode = await new Promise((resolve) => child.on("close", resolve));
  await new Promise((resolve) => server.close(resolve));
  return { exitCode, stdout, stderr };
}

test("MCP release verifier accepts the package version", async () => {
  const result = await runVerifier(packageVersion);
  assert.equal(result.exitCode, 0, result.stderr);
  assert.match(
    result.stdout,
    new RegExp(`"serverVersion":"${packageVersion.replaceAll(".", "\\.")}"`),
  );
});

test("MCP release verifier rejects version drift", async () => {
  const result = await runVerifier("0.15.2");
  assert.notEqual(result.exitCode, 0);
  assert.match(`${result.stdout}${result.stderr}`, /MCP version drift/);
});
