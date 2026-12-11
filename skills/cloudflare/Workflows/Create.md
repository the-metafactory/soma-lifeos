# Deploy a Worker

## Guards

Obtain an explicit yes for this deployment under the [Cloudflare guards](../SKILL.md). No answer means stop and report what is built.

## Tools

For OAuth deployment, run the approved command from the Worker project directory. Include the agreed environment or config flags where needed.

```sh
(unset CF_API_TOKEN CLOUDFLARE_API_TOKEN && wrangler deploy)
```

Use the URL from Wrangler for browser verification. For a Worker-hosted MCP server, verify the configured MCP endpoint responds as expected.
