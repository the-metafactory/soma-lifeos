import { expect, test } from "bun:test";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, resolve } from "node:path";

const root = resolve(import.meta.dir, "..", "skills");

const gated: { path: string; action: RegExp }[] = [
  { path: "system/SKILL.md", action: /\bGitPush\b|git push/ },
  { path: "system/Workflows/DocumentSession.md", action: /GitPush/ },
  { path: "system/Workflows/DocumentRecent.md", action: /GitPush/ },
  { path: "system/Workflows/IntegrityCheck.md", action: /GitPush/ },
  { path: "webdesign/Workflows/DeployDesign.md", action: /wrangler pages deploy|vercel deploy|netlify deploy|gh workflow run|aws s3 sync/ },
  { path: "utilities/Cloudflare/SKILL.md", action: /wrangler (?:pages )?deploy/ },
  { path: "utilities/Cloudflare/Workflows/Create.md", action: /wrangler deploy/ },
  { path: "utilities/Cloudflare/Workflows/Troubleshoot.md", action: /push fixes|Commit and push/ },
];

for (const { path, action } of gated) {
  test(`${path}: an explicit yes comes before the push or deploy, and no answer stops it`, () => {
    const content = readFileSync(join(root, path), "utf8");
    const lines = content.split("\n");
    const yes = lines.findIndex(line => /explicit yes/.test(line));
    const firstAction = lines.findIndex(line => action.test(line));
    expect(firstAction, "action present").toBeGreaterThanOrEqual(0);
    expect(yes, "approval line present").toBeGreaterThanOrEqual(0);
    expect(yes, "approval line at or before the first push or deploy").toBeLessThanOrEqual(firstAction);
    expect(content).toMatch(/[Nn]o answer[^.\n]*(?:stop|no push|no deploy)/);
  });
}

function markdownFiles(directory: string): string[] {
  return readdirSync(directory).flatMap(name => {
    const path = join(directory, name);
    return statSync(path).isDirectory() ? markdownFiles(path) : path.endsWith(".md") ? [path] : [];
  });
}

test("no skill says to push or deploy automatically", () => {
  for (const path of markdownFiles(root)) {
    const content = readFileSync(path, "utf8");
    expect(content.match(/automatic(?:ally)?\b[^.\n]{0,30}\b(?:push|deploy|GitPush)/i), path).toBeNull();
    expect(content.match(/GitPush[^\n]*Always follows/), path).toBeNull();
  }
});
