# Deployment approval

## Guards

Before asking for deployment confirmation, scan the actual build output directory for secrets. Use the project's secret scanner when available. Otherwise set `OUT` to that directory and run `rg -l -i --hidden --no-ignore --text 'API_KEY|SECRET|PRIVATE_KEY|sk_live|sk_test' "$OUT"`. This reports filenames, keeping secret values out of the report. Exit 0 means matches to investigate, 1 means no matches, and any other exit means the scan failed. Resolve findings before deployment; remove secrets and rebuild before rescanning. Missing output or an incomplete scan leaves deployment blocked. Report the scanned path and scan result alongside the host, target and command.

Show the principal the host, project, preview or production target, and exact command. Deploy only after an explicit yes. A request naming this deploy and target is that yes for one deploy. Production needs its own yes after a preview. No answer, or anything short of yes, means no deploy: stop and report the build output path. A rollback needs the same explicit yes.

## Route notes

Use the project's configured build command and actual output directory. After the yes, a configured Cloudflare Pages project might use:

```bash
bunx wrangler pages deploy dist --project-name "$PROJECT"
```

After authorized publication, use the `interceptor` skill to inspect the live URL, exercise the main task and capture desktop/mobile layouts. Report console errors and any unverified launch criteria from [site launch](../references/SiteLaunch.md).
