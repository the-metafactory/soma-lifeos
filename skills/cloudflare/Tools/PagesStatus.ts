#!/usr/bin/env bun

interface Deployment {
  id: string;
  url: string;
  created_on: string;
  latest_stage: { name: string; status: string };
}

// https://developers.cloudflare.com/api/pages/deployments/methods/list/
const stageNames = new Set(["queued", "initialize", "clone_repo", "build", "deploy"]);
const stageStatuses = new Set(["success", "idle", "active", "failure", "canceled", "skipped"]);

function isDeployment(value: unknown): value is Deployment {
  if (!value || typeof value !== "object") return false;
  const { id, url, created_on, latest_stage } = value as Partial<Deployment>;
  return typeof id === "string" && /^[a-zA-Z0-9_-]+$/.test(id)
    && typeof url === "string" && URL.canParse(url) && new URL(url).protocol === "https:"
    && typeof created_on === "string" && Number.isFinite(Date.parse(created_on))
    && !!latest_stage && stageNames.has(latest_stage.name) && stageStatuses.has(latest_stage.status);
}

interface DeploymentLog {
  message: string;
  ts?: string | number;
  timestamp?: string | number;
}

function isDeploymentLog(value: unknown): value is DeploymentLog {
  if (!value || typeof value !== "object" || !("message" in value) || typeof value.message !== "string") {
    return false;
  }
  for (const field of ["ts", "timestamp"] as const) {
    const timestamp = (value as Partial<DeploymentLog>)[field];
    if (timestamp !== undefined && typeof timestamp !== "string" && typeof timestamp !== "number") return false;
  }
  return true;
}

interface Envelope<T> {
  success: boolean;
  result?: T;
  errors?: { code: number; message: string }[];
}

export async function readPagesStatus(
  account: string,
  project: string,
  token: string,
  deploymentId?: string,
  request: (url: URL, options: RequestInit) => Promise<Response> = fetch,
) {
  const deployments = new URL(
    `https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(account)}/pages/projects/${encodeURIComponent(project)}/deployments`,
  );

  async function get<T>(url: URL, operation: string): Promise<T> {
    const response = await request(url, {
      headers: { Authorization: `Bearer ${token}` },
      redirect: "error",
      signal: AbortSignal.timeout(15_000),
    });
    const body: Envelope<T> = await response.json().catch((error: unknown) => {
      throw new Error(`${operation} returned an invalid response (HTTP ${response.status})`, { cause: error });
    });
    if (!response.ok || body.success !== true || body.result == null) {
      const errors = body.errors?.map(({ code, message }) => `${code}: ${message}`).join("; ");
      throw new Error(`${operation} failed (HTTP ${response.status})${errors ? `: ${errors}` : ""}`);
    }
    return body.result;
  }

  let deployment: unknown;
  if (deploymentId !== undefined) {
    deployment = await get<unknown>(
      new URL(`${deployments}/${encodeURIComponent(deploymentId)}`),
      "Read Pages deployment",
    );
  } else {
    const latest = new URL(deployments);
    latest.searchParams.set("per_page", "1");
    const results = await get<unknown>(latest, "List Pages deployments");
    if (!Array.isArray(results) || results.length === 0) {
      throw new Error("Cloudflare returned no Pages deployments");
    }
    deployment = results[0];
  }
  if (!isDeployment(deployment) || (deploymentId !== undefined && deployment.id !== deploymentId)) {
    throw new Error("Cloudflare returned an invalid Pages deployment");
  }

  const failed = deployment.latest_stage.status === "failure";
  let logs: DeploymentLog[] = [];
  if (failed) {
    try {
      const result = await get<{ data: unknown }>(
        new URL(`${deployments}/${encodeURIComponent(deployment.id)}/history/logs`),
        `Read logs for failed deployment ${deployment.id} (${deployment.latest_stage.name})`,
      );
      if (!Array.isArray(result.data) || !result.data.every(isDeploymentLog)) {
        throw new Error(`Cloudflare returned invalid logs for failed deployment ${deployment.id}`);
      }
      logs = result.data;
    } catch (error) {
      return { deployment, logs, failed, logError: error instanceof Error ? error.message : String(error) };
    }
  }

  return { deployment, logs, failed };
}

function terminalText(text: string): string {
  return text.replace(/[\u0000-\u001f\u007f-\u009f]/g,
    character => `\\u${character.charCodeAt(0).toString(16).padStart(4, "0")}`);
}

if (import.meta.main) {
  const [account, project, deploymentId, ...extra] = Bun.argv.slice(2);
  const token = Bun.env.CLOUDFLARE_API_TOKEN;

  if (!account || !project || extra.length) {
    console.error("Usage: bun Tools/PagesStatus.ts ACCOUNT_ID PROJECT_NAME [DEPLOYMENT_ID]");
    process.exitCode = 2;
  } else if (!token) {
    console.error("Set CLOUDFLARE_API_TOKEN with access to the Pages project.");
    process.exitCode = 2;
  } else {
    try {
      const { deployment, failed, logs, logError } = await readPagesStatus(account, project, token, deploymentId);
      console.log(terminalText(`Deployment: ${deployment.id}`));
      console.log(terminalText(`Created: ${deployment.created_on}`));
      console.log(terminalText(`URL: ${deployment.url}`));
      console.log(terminalText(`Stage: ${deployment.latest_stage.name} (${deployment.latest_stage.status})`));
      if (failed) {
        if (logError) console.error(terminalText(`Failure logs unavailable: ${logError}`));
        for (const log of logs) {
          const timestamp = log.ts ?? log.timestamp;
          console.log(terminalText(timestamp !== undefined ? `[${timestamp}] ${log.message}` : log.message));
        }
        if (!logError && logs.length === 0) console.error("Cloudflare returned no failure log entries.");
        process.exitCode = 1;
      }
    } catch (error) {
      console.error(terminalText(error instanceof Error ? error.message : String(error)));
      process.exitCode = 2;
    }
  }
}
