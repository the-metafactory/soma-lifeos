import { expect, test } from "bun:test";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { readPagesStatus } from "../skills/cloudflare/Tools/PagesStatus";

const deployment = {
  id: "deployment-1",
  url: "https://deployment-1.example.pages.dev",
  created_on: "2026-12-09T14:30:00Z",
  latest_stage: { name: "build", status: "failure" },
};

test("a failed Pages deployment fetches logs for its exact ID", async () => {
  const paths: string[] = [];
  const logs = [{ ts: "2026-12-09T14:31:00Z", message: "Cannot find module 'example'" }];
  const result = await readPagesStatus("account", "project", "fixture", deployment.id, async (url, options) => {
    expect(url.origin).toBe("https://api.cloudflare.com");
    expect(options.redirect).toBe("error");
    expect(options.method ?? "GET").toBe("GET");
    expect(new Headers(options.headers).get("Authorization")).toBe("Bearer fixture");
    paths.push(url.pathname);
    return Response.json({
      success: true,
      result: paths.length === 1 ? deployment : { data: logs },
    });
  });
  const deploymentPath = "/client/v4/accounts/account/pages/projects/project/deployments/deployment-1";
  expect(paths).toEqual([deploymentPath, `${deploymentPath}/history/logs`]);
  expect(result).toEqual({ deployment, failed: true, logs });
});

test("an in-progress Pages deployment returns its stage without requesting logs", async () => {
  const pending = { ...deployment, latest_stage: { name: "build", status: "active" } };
  let requests = 0;
  const result = await readPagesStatus("account", "project", "fixture", undefined, async (url) => {
    requests++;
    expect(url.pathname).toEndWith("/deployments");
    expect(url.searchParams.get("per_page")).toBe("1");
    return Response.json({ success: true, result: [pending] });
  });
  expect(requests).toBe(1);
  expect(result).toEqual({ deployment: pending, failed: false, logs: [] });
});

test("failed Pages API responses retain the service error", async () => {
  await expect(readPagesStatus("account", "project", "fixture", undefined, async () => {
    return Response.json({
      success: false,
      errors: [{ code: 10000, message: "Authentication error" }],
    }, { status: 403 });
  })).rejects.toThrow("List Pages deployments failed (HTTP 403): 10000: Authentication error");
});

function runStatusCli(fixture: { logs?: unknown; error?: string; record?: unknown }) {
  const directory = mkdtempSync(join(tmpdir(), "cloudflare-status-"));
  try {
    const preload = join(directory, "fixture.ts");
    writeFileSync(preload, `
      const deployment = ${JSON.stringify(deployment)};
      const fixture = ${JSON.stringify(fixture)};
      globalThis.fetch = async (url) => {
        if (String(url).endsWith("/history/logs")) {
          if (fixture.error) throw new Error(fixture.error);
          return Response.json({ success: true, result: { data: fixture.logs } });
        }
        return Response.json({ success: true, result: fixture.record ?? deployment });
      };
    `);
    const result = Bun.spawnSync([
      process.execPath, "--preload", preload,
      resolve(import.meta.dir, "../skills/cloudflare/Tools/PagesStatus.ts"),
      "account", "project", deployment.id,
    ], { env: { CLOUDFLARE_API_TOKEN: "fixture" }, stdout: "pipe", stderr: "pipe" });
    return {
      exitCode: result.exitCode,
      stdout: result.stdout.toString(),
      stderr: result.stderr.toString(),
    };
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
}

test("the CLI preserves failed deployment status when log retrieval times out", () => {
  const result = runStatusCli({ error: "Log request timed out" });
  expect(result.stdout).toContain(`Deployment: ${deployment.id}`);
  expect(result.stdout).toContain(`URL: ${deployment.url}`);
  expect(result.stdout).toContain("Stage: build (failure)");
  expect(result.stderr).toContain("Log request timed out");
  expect(result.exitCode).toBe(1);
});

test("the CLI preserves failed deployment status when the service returns invalid logs", () => {
  const result = runStatusCli({ logs: null });
  expect(result.stdout).toContain(`Deployment: ${deployment.id}`);
  expect(result.stderr).toContain("invalid logs");
  expect(result.exitCode).toBe(1);
});

test("the CLI escapes terminal controls in log timestamps and messages", () => {
  const result = runStatusCli({ logs: [
    { ts: "time\r\u001b[2J", message: "error\u001b]52;c;clipboard\u0007\u009b2K\nnext" },
    { timestamp: "fallback\b", message: "second\u007f" },
  ] });
  expect(result.stdout).toContain("[time\\u000d\\u001b[2J] error\\u001b]52;c;clipboard\\u0007\\u009b2K\\u000anext");
  expect(result.stdout).toContain("[fallback\\u0008] second\\u007f");
  expect(result.stdout).not.toMatch(/[\u0000-\u0009\u000b-\u001f\u007f-\u009f]/);
  expect(result.exitCode).toBe(1);
});

test("malformed log entries preserve the known failure and never print partial logs", () => {
  for (const invalid of [null, {}, { message: 7 }, { message: "bad", ts: {} }]) {
    const result = runStatusCli({ logs: [{ message: "partial line" }, invalid] });
    expect(result.stdout).toContain("Stage: build (failure)");
    expect(result.stdout).not.toContain("partial line");
    expect(result.stderr).toContain("invalid logs");
    expect(result.exitCode).toBe(1);
  }
});

test("malformed status fails before the CLI reports success", () => {
  const result = runStatusCli({ record: { ...deployment, latest_stage: { name: "build", status: {} } } });
  expect(result.exitCode).toBe(2);
  expect(result.stdout).toBe("");
  expect(result.stderr).toContain("invalid Pages deployment");
});

test("invalid or mismatched deployment fields fail before fetching logs", async () => {
  for (const record of [
    { ...deployment, latest_stage: { name: "build", status: {} } },
    { ...deployment, latest_stage: { name: "build", status: "unknown" } },
    { ...deployment, latest_stage: { name: "", status: "success" } },
    { ...deployment, id: {} },
    { ...deployment, id: "different-deployment" },
    { ...deployment, url: "not a URL" },
    { ...deployment, created_on: "invalid" },
  ]) {
    let calls = 0;
    await expect(readPagesStatus("account", "project", "fixture", deployment.id, async () => {
      calls++;
      return Response.json({ success: true, result: record });
    })).rejects.toThrow("invalid Pages deployment");
    expect(calls).toBe(1);
  }
});
