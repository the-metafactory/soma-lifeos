# Deployment approval

## Guards

Show the principal the host, project, preview or production target, and exact command. Deploy only after an explicit yes. A request naming this deploy and target is that yes for one deploy. Production needs its own yes after a preview. No answer, or anything short of yes, means no deploy: stop and report the build output path. A rollback needs the same explicit yes.

## Route notes

Use the project's configured build command and actual output directory. After the yes, a configured Cloudflare Pages project might use:

```bash
bunx wrangler pages deploy dist --project-name "$PROJECT"
```

After authorized publication, use the `interceptor` skill to inspect the live URL, exercise the main task and capture desktop/mobile layouts. Report console errors and any unverified launch criteria from [site launch](../references/SiteLaunch.md).
