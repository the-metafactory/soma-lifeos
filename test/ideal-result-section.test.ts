import { expect, test } from "bun:test";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, resolve } from "node:path";

const root = resolve(import.meta.dir, "..");
const skills = join(root, "skills");

const MAX_PARAGRAPHS = 1;
const MAX_WORDS = 120;
const BULLET_FORM = new Set(["skills/create-skill/SKILL.md", "skills/bright-data/SKILL.md"]);

function skillFiles(dir: string): string[] {
  const found: string[] = [];
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) found.push(...skillFiles(path));
    else if (name === "SKILL.md") found.push(path);
  }
  return found;
}

export function idealResultProblems(text: string): string[] {
  const lines = text.split("\n");
  const start = lines.findIndex((line) => /^#{1,6}\s*ideal result\s*$/i.test(line));
  if (start < 0) return [];
  if (lines[start] !== "## Ideal result") return [`heading must read exactly "## Ideal result", found "${lines[start]}"`];
  const body: string[] = [];
  let fence = false;
  for (const line of lines.slice(start + 1)) {
    if (line.startsWith("```")) fence = !fence;
    if (!fence && /^#{1,2} /.test(line)) break;
    body.push(line);
  }
  const problems: string[] = [];
  const prose = body.join("\n").trim();
  const paragraphs = prose.split(/\n\s*\n/).filter((p) => p.trim());
  const words = prose.split(/\s+/).filter(Boolean).length;
  if (paragraphs.length > MAX_PARAGRAPHS) problems.push(`${paragraphs.length} paragraphs (max ${MAX_PARAGRAPHS})`);
  if (words > MAX_WORDS) problems.push(`${words} words (max ${MAX_WORDS})`);
  if (body.some((l) => l.startsWith("```"))) problems.push("contains a code block");
  if (body.some((l) => /^#{3,6} /.test(l))) problems.push("contains a subheading");
  if (body.some((l) => /^\s*([-*+]|\d+\.) /.test(l))) problems.push("contains a list");
  if (body.some((l) => /^\s*\|/.test(l))) problems.push("contains a table");
  return problems;
}

test("an Ideal result section holds only the confirmed outcome", () => {
  const offenders = skillFiles(skills).flatMap((path) => {
    if (BULLET_FORM.has(relative(root, path))) return [];
    const problems = idealResultProblems(readFileSync(path, "utf8"));
    return problems.length ? [`${relative(root, path)}: ${problems.join(", ")}`] : [];
  });
  expect(offenders).toEqual([]);
});

test("the guard flags intro text left under Ideal result", () => {
  const bad = "# X\n\n## Ideal result\n\nOutcome.\n\nIntro prose.\n\n## Next\n";
  expect(idealResultProblems(bad)).toEqual(["2 paragraphs (max 1)"]);
  expect(idealResultProblems("# X\n\n## Ideal Result \n\nOutcome.\n").length).toBe(1);
  expect(idealResultProblems("# X\n\n## Ideal result\n\nOutcome.\n\n## Next\n\n- fine\n")).toEqual([]);
});
