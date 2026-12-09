import { afterEach, expect, test } from "bun:test";
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const member = resolve(import.meta.dir, "../skills/create-skill");
const dirs: string[] = [];

afterEach(() => {
  for (const dir of dirs.splice(0)) rmSync(dir, { recursive: true, force: true });
});

function temporary(): string {
  const path = mkdtempSync(join(tmpdir(), "create-skill-test-"));
  dirs.push(path);
  return path;
}

function scaffold(args: string[]) {
  const run = Bun.spawnSync([process.execPath, "Tools/Scaffold.ts", ...args], { cwd: member, stdout: "pipe", stderr: "pipe" });
  return { code: run.exitCode, out: run.stdout.toString(), err: run.stderr.toString() };
}

// The lint lives in Soma. SOMA_CLI names a Soma checkout's src/cli.ts (CI sets it); otherwise a `soma` on PATH
// that knows `skill check` is used, and the lint tests are skipped when neither exists.
function somaCommand(): string[] | null {
  if (process.env.SOMA_CLI) return [process.execPath, process.env.SOMA_CLI];
  if (!Bun.which("soma")) return null;
  const probe = Bun.spawnSync(["soma", "skill", "check", "--help"], { stdout: "pipe", stderr: "pipe" });
  return probe.exitCode === 0 ? ["soma"] : null;
}
const soma = somaCommand();

function skillCheck(dir: string) {
  const run = Bun.spawnSync([...soma!, "skill", "check", dir], { stdout: "pipe", stderr: "pipe" });
  return { code: run.exitCode, out: run.stdout.toString() + run.stderr.toString() };
}

function markdownFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((entry) => {
    const path = join(dir, entry);
    if (statSync(path).isDirectory()) return markdownFiles(path);
    return path.endsWith(".md") ? [path] : [];
  });
}

const full = [
  "--description", "Save recipes to the recipe store. Use when the principal shares a recipe URL. NOT FOR meal planning.",
  "--ideal-result", "The store holds exactly one entry per recipe, with title, ingredients, steps and source URL.",
  "--ideal-result", "A recipe already present by source URL is updated in place, and the reply says so.",
  "--purpose", "Keeps the principal's recipe store deduplicated.",
  "--tool", "`bun Tools/Recipes.ts add --url <url>`",
  "--guard", "Never invents a quantity the source does not give.",
  "--fact", "Some recipe sites serve the ingredient list only to a browser.",
  "--route-note", "small-local=Read the store file before adding.",
];

test("a scaffolded skill carries the five kinds in their sections", () => {
  const root = temporary();
  const result = scaffold([join(root, "recipe-box"), ...full]);
  expect(result.code).toBe(0);
  const text = readFileSync(join(root, "recipe-box", "SKILL.md"), "utf8");
  expect(text).toStartWith("---\nname: recipe-box\ndescription: ");
  const headings = text.split("\n").filter((line) => line.startsWith("## "));
  expect(headings).toEqual(["## Ideal result", "## Tools", "## Guards", "## Facts and gotchas", "## Route notes (model: small-local)"]);
  expect(text).toContain("- A recipe already present by source URL is updated in place, and the reply says so.");
});

test.skipIf(!soma)("a scaffolded skill passes soma skill check", () => {
  const root = temporary();
  expect(scaffold([join(root, "recipe-box"), ...full]).code).toBe(0);
  expect(scaffold([join(root, "minimal"), "--description", "Do one thing. Use when asked.", "--ideal-result", "The thing is done."]).code).toBe(0);
  for (const name of ["recipe-box", "minimal"]) {
    const lint = skillCheck(join(root, name));
    expect(lint.out).toContain("0 violations");
    expect(lint.code).toBe(0);
  }
});

test("blank section values write no empty section", () => {
  const root = temporary();
  const result = scaffold([join(root, "blank"), "--description", "Do one thing. Use when asked.", "--ideal-result", "Done.", "--tool", " ", "--guard", ""]);
  expect(result.code).toBe(0);
  expect(readFileSync(join(root, "blank", "SKILL.md"), "utf8")).not.toContain("## Tools");
  expect(result.out).toContain("no content given for: Tools, Guards, Facts and gotchas");
});

test("a scaffold without an ideal result is refused and asks for one", () => {
  const root = temporary();
  const result = scaffold([join(root, "recipe-box"), "--description", "Save recipes. Use when a recipe URL is shared."]);
  expect(result.code).toBe(1);
  expect(result.err).toContain("ask the principal what a finished result looks like");
  expect(existsSync(join(root, "recipe-box"))).toBe(false);
});

test("the scaffold refuses an invalid name, a multi-line description and an existing directory", () => {
  const root = temporary();
  expect(scaffold([join(root, "RecipeBox"), ...full]).code).toBe(1);
  expect(scaffold([join(root, "recipes"), "--description", "a\nb", "--ideal-result", "x"]).code).toBe(1);
  expect(scaffold([join(root, "recipe-box"), ...full]).code).toBe(0);
  const before = readFileSync(join(root, "recipe-box", "SKILL.md"), "utf8");
  const again = scaffold([join(root, "recipe-box"), "--description", "Other. Use when other.", "--ideal-result", "Other."]);
  expect(again.code).toBe(1);
  expect(again.err).toContain("never overwrites");
  expect(readFileSync(join(root, "recipe-box", "SKILL.md"), "utf8")).toBe(before);
});

test("the create-skill text carries no TitleCase naming rule and no PAI directory path", () => {
  for (const path of markdownFiles(member)) {
    const text = readFileSync(path, "utf8");
    expect({ path, hits: text.match(/TitleCase|PascalCase|_ALLCAPS/g) }).toEqual({ path, hits: null });
    expect({ path, hits: text.match(/~\/\.claude\/(?:PAI|skills\/PAI|LIFEOS)|PAI_DIR|KAI_DIR|UNMAPPED\/PAI|~\/\.pai\b|LIFEOS\//g) }).toEqual({ path, hits: null });
  }
});

test.skipIf(!soma)("the create-skill member passes soma skill check", () => {
  const lint = skillCheck(member);
  expect(lint.out).toContain("0 violations");
  expect(lint.code).toBe(0);
});
