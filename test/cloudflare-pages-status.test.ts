import { expect, test } from "bun:test";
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
