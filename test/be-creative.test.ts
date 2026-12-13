import { afterAll, expect, test } from "bun:test";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const tool = resolve(import.meta.dir, "..", "skills", "be-creative", "Tools", "Diversity.ts");
const work = mkdtempSync(join(tmpdir(), "be-creative-"));
afterAll(() => rmSync(work, { recursive: true, force: true }));

const file = (name: string, content: string): string => {
  const path = join(work, name);
  writeFileSync(path, content);
  return path;
};
const run = (...args: string[]) => {
  const result = Bun.spawnSync([process.execPath, tool, ...args], { stdout: "pipe", stderr: "pipe" });
  return { code: result.exitCode, out: result.stdout.toString(), err: result.stderr.toString() };
};
const lines = (out: string) => out.trim().split("\n").map(line => JSON.parse(line));

test("index reports 1 for examples with no shared words and 0 for identical ones", () => {
  const distinct = file("distinct.json", JSON.stringify(["red apple pie", "blue ocean wave", "fast sorting algorithm"]));
  const same = file("same.jsonl", '{"example":"red apple pie"}\n{"example":"red apple pie"}\n');
  const result = run("index", distinct, same);
  expect(result.code).toBe(0);
  expect(lines(result.out).map(row => [row.n, row.diversityIndex])).toEqual([[3, 1], [2, 0]]);
});

test("dedupe rejects a copy of an accepted example or an earlier candidate and keeps a new one", () => {
  const accepted = file("accepted.json", JSON.stringify(["reset my password please"]));
  const candidates = file("candidates.json", JSON.stringify([
    { example: "reset my password please", confidence: 0.05 },
    { example: "the invoice total looks wrong", confidence: 0.04 },
    { example: "the invoice total looks wrong", confidence: 0.03 },
  ]));
  const result = run("dedupe", "--accepted", accepted, "--candidates", candidates);
  expect(result.code).toBe(0);
  expect(lines(result.out).map(row => [row.duplicate, row.nearest])).toEqual([[true, 0], [false, null], [true, 2]]);
});

test("identical examples without any words count as duplicates", () => {
  const accepted = file("emoji-accepted.json", JSON.stringify(["🎉🎉"]));
  const candidates = file("emoji-candidates.json", JSON.stringify(["🎉🎉", "?!", "?!", "🚀"]));
  const result = run("dedupe", "--accepted", accepted, "--candidates", candidates);
  expect(lines(result.out).map(row => row.duplicate)).toEqual([true, false, true, false]);
  expect(lines(run("index", file("emoji-same.json", '["🎉", "🎉"]')).out)[0].diversityIndex).toBe(0);
});

test("index is null for fewer than two examples", () => {
  const result = run("index", file("empty.jsonl", ""), file("single.json", '["red apple pie"]'));
  expect(result.code).toBe(0);
  expect(lines(result.out).map(row => [row.n, row.diversityIndex])).toEqual([[0, null], [1, null]]);
});

test("a malformed input file exits non-zero and names the file", () => {
  const broken = file("broken.jsonl", '{"example": "unterminated\n');
  const result = run("index", broken);
  expect(result.code).not.toBe(0);
  expect(result.err).toContain(`cannot parse ${broken}`);
  expect(result.out).toBe("");
});
