import { expect, test } from "bun:test";
import { join } from "node:path";

const SKILLS = join(import.meta.dir, "..", "skills");

const TOOLS = [
  "agents/Tools/CrossVendorAudit.ts",
  "interview/Tools/InterviewScan.ts",
  "migrate/Tools/MigrateScan.ts",
  "migrate/Tools/MigrateApprove.ts",
  "knowledge/Tools/KnowledgeHarvester.ts",
  "knowledge/Tools/KnowledgeGraph.ts",
  "knowledge/Tools/MemoryRetriever.ts",
  "knowledge/Tools/SessionHarvester.ts",
];

test.each(TOOLS)("%s starts and prints usage with --help", async (tool) => {
  const proc = Bun.spawn([process.execPath, join(SKILLS, tool), "--help"], {
    stdout: "pipe",
    stderr: "pipe",
    env: { ...process.env, SOMA_HOME: join(import.meta.dir, "fixtures", "no-such-soma-home") },
  });
  const [out, code] = await Promise.all([new Response(proc.stdout).text(), proc.exited]);
  expect(code).toBe(0);
  expect(out).toMatch(/usage|commands/i);
});

test.each(TOOLS)("%s has no Claude home path", async (tool) => {
  const text = await Bun.file(join(SKILLS, tool)).text();
  expect(text).not.toMatch(/\.claude|PAI_DIR/);
});
