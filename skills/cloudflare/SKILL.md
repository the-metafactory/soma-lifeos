---
name: cloudflare
description: "Deploy, verify or troubleshoot Cloudflare Workers, Pages sites and Worker-hosted MCP servers using Wrangler and deployment logs."
---

# Cloudflare

## Ideal result

A Worker or Pages deploy that succeeded, with the deployed URL rendering without errors, made only after the principal said yes to that deploy. A failed deploy ends with the cause named from wrangler's output or the deployment log.

## Guards

- Obtain an explicit yes for each deployment. Show the principal the project, environment and exact `wrangler deploy` or `wrangler pages deploy` command before asking. An explicit request naming this deployment and its target already counts as one yes. A fix, retry or change of target requires fresh approval. No answer or ambiguous approval means stop and report what is built.
- A Git push that triggers a deployment has the same approval requirement. [Troubleshooting](Workflows/Troubleshoot.md) covers deployment failures.

## Tools

- Use the project's `wrangler.toml` or `wrangler.jsonc` to resolve the project and environment. [Worker deployment](Workflows/Create.md) gives the OAuth command.
- For Pages, resolve the build directory and project name from the repository. Substitute the approved values in the OAuth command.

```sh
(unset CF_API_TOKEN CLOUDFLARE_API_TOKEN && wrangler pages deploy dist --project-name=PROJECT_NAME --commit-dirty=true)
```

- [PagesStatus.ts](Tools/PagesStatus.ts) reads Pages deployment status and failed deployment logs using `CLOUDFLARE_API_TOKEN`. Run it from the skill directory, with the account ID and Pages project name. Pass the deployment ID if it is known to avoid inspecting another deployment.

```sh
bun Tools/PagesStatus.ts ACCOUNT_ID PROJECT_NAME [DEPLOYMENT_ID]
```

- Open the exact deployed URL in Chrome via browser automation. Check rendered content and behavior, the browser console and failed network requests. An HTTP response alone cannot verify page rendering.

## Facts and gotchas

- The environment tokens used by the prior Pages setup lacked Pages deploy permissions and overrode Wrangler's OAuth login. The OAuth deployment commands unset both `CF_API_TOKEN` and `CLOUDFLARE_API_TOKEN` in a subshell. Last documented in the predecessor skill on 2026-12-09 (`083c232`). Unverified on 2026-12-11 because Wrangler was unavailable locally. The read-only Pages diagnostic uses an appropriately scoped token.
