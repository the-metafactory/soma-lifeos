# Diagnose a Cloudflare deployment

## Guards

Ask the principal and obtain an explicit yes before you push fixes that trigger a deployment. The approval covers that push and its target. No answer means stop and report the fixes unpushed. Each retry requires fresh approval under the [Cloudflare guards](../SKILL.md).

## Tools

Use Wrangler's error output for failed direct deployments and the [Pages status tool](../Tools/PagesStatus.ts) for Pages deployment stages and failure logs. Match the evidence to the intended deployment by ID when possible. A pending stage remains pending until the service reports a terminal result.

Use the failing log line or Wrangler error to name the cause. If the deployment completed but the site fails to render, inspect the deployed URL in Chrome and use its console and network errors to identify the runtime failure. Validate changes locally before requesting approval to deploy again.
