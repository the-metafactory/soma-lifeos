import { expect, test } from "bun:test";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { analyzeWithModel } from "../skills/parser/Lib/analyze.ts";
import { detectContentType, resolveSource, validateUrl } from "../skills/parser/Lib/detect.ts";
import { companyId, emptyIndex } from "../skills/parser/Lib/entities.ts";
import { validate } from "../skills/parser/Lib/validate.ts";

const root = new URL("../", import.meta.url).pathname;
const cli = join(root, "skills/parser/Tools/parse.ts");
const article = join(root, "test/fixtures/parser-article.md");
const analysis = join(root, "test/fixtures/parser-analysis.json");
const schemaPath = join(root, "skills/parser/Schema/content-schema.json");

async function parse(args: string[], index: string) {
  const process_ = Bun.spawn(["bun", cli, ...args, "--entity-index", index], { stdout: "pipe", stderr: "pipe" });
  const [out, err, code] = await Promise.all([new Response(process_.stdout).text(), new Response(process_.stderr).text(), process_.exited]);
  return { out, err, code };
}

function missingFields(value: unknown, schema: any, at = "$"): string[] {
  if (!value || typeof value !== "object") return [];
  if (Array.isArray(value)) return value.flatMap((item, i) => missingFields(item, schema.items, `${at}[${i}]`));
  return Object.entries(schema.properties ?? {}).flatMap(([key, child]) =>
    key in value ? missingFields((value as any)[key], child, `${at}.${key}`) : [`${at}.${key}`],
  );
}

const ids = (document: any) => ({
  people: document.people.map((p: any) => [p.name, p.id]),
  companies: document.companies.map((c: any) => [c.name, c.id]),
});

test("the CLI prints schema-valid JSON with every schema field, and the same GUIDs on a second run", async () => {
  const index = join(mkdtempSync(join(tmpdir(), "parser-test-")), "entity-index.json");
  const schema = JSON.parse(readFileSync(schemaPath, "utf8"));

  const first = await parse([article], index);
  expect(first.code).toBe(0);
  const plain = JSON.parse(first.out);
  expect(validate(plain)).toEqual([]);
  expect(missingFields(plain, schema)).toEqual([]);
  expect(plain.content.type).toBe("article");
  expect(plain.people.map((p: any) => p.name)).toEqual(["Maria Keller"]);

  const filled = await parse([article, "--analysis", analysis], index);
  expect(filled.code).toBe(0);
  const one = JSON.parse(filled.out);
  expect(validate(one)).toEqual([]);
  expect(missingFields(one, schema)).toEqual([]);
  expect(one.companies).toHaveLength(2);
  expect(one.people.map((p: any) => p.name).sort()).toEqual(["Maria Keller", "Priya Raman", "Tom Brandt"]);
  expect(one.people.find((p: any) => p.name === "Maria Keller").id).toBe(plain.people[0].id);
  expect(one.content.id).toBe(plain.content.id);

  const second = JSON.parse((await parse([article, "--analysis", analysis], index)).out);
  expect(ids(second)).toEqual(ids(one));
});

test("the same person in two documents is filed once", async () => {
  const index = join(mkdtempSync(join(tmpdir(), "parser-test-")), "entity-index.json");
  const dir = mkdtempSync(join(tmpdir(), "parser-docs-"));
  const other = join(dir, "other.md");
  await Bun.write(other, "# Another piece\n\nBy MARIA  KELLER\n\nA second article that is long enough to summarise and mentions the same author again.\n");
  const a = JSON.parse((await parse([article], index)).out);
  const b = JSON.parse((await parse([other], index)).out);
  expect(b.people[0].id).toBe(a.people[0].id);
  const saved = JSON.parse(readFileSync(index, "utf8"));
  expect(Object.keys(saved.people)).toEqual(["maria keller"]);
  expect(saved.people["maria keller"].occurrences).toBe(2);
});

test("a company filed without a domain is found again once a domain appears", () => {
  const index = emptyIndex();
  const first = companyId({ name: "Contoso Labs", domain: null }, index, "c1");
  const second = companyId({ name: "contoso labs", domain: "contoso.example" }, index, "c2");
  const third = companyId({ name: "Other name", domain: "www.contoso.example" }, index, "c3");
  expect([second, third]).toEqual([first, first]);
  expect(Object.keys(index.companies)).toHaveLength(1);
});

test("the CLI exits 1 for a bad input and 2 for bad arguments, and prints nothing invalid", async () => {
  const index = join(mkdtempSync(join(tmpdir(), "parser-test-")), "entity-index.json");
  const missing = await parse(["no-such-file.md"], index);
  expect(missing.code).toBe(1);
  expect(missing.out).toBe("");
  const local = await parse(["http://127.0.0.1:9/x"], index);
  expect(local.code).toBe(1);
  expect(local.err).toContain("private host");
  expect((await parse([article, article, "--analysis", analysis], index)).code).toBe(2);
});

test("content types and URLs are detected and validated in code", () => {
  const type = (input: string) => detectContentType(resolveSource(input, () => false));
  expect(type("https://www.youtube.com/watch?v=abc")).toBe("video");
  expect(type("https://youtu.be/abc")).toBe("video");
  expect(type("https://x.com/someone/status/123")).toBe("tweet_thread");
  expect(type("https://someone.substack.com/p/post")).toBe("newsletter");
  expect(type("https://arxiv.org/abs/1706.03762")).toBe("pdf");
  expect(type("https://example.org/paper.PDF")).toBe("pdf");
  expect(type("https://example.org/post")).toBe("article");
  expect(() => validateUrl("ftp://example.org/x")).toThrow("http and https");
  expect(() => validateUrl("http://localhost:3000/")).toThrow("private host");
  expect(() => validateUrl("http://192.168.1.4/")).toThrow("private host");
  expect(() => validateUrl("http://intranet/")).toThrow("private host");
  expect(() => validateUrl("not a url")).toThrow("Invalid URL");
});

test("the schema validator rejects what the schema forbids", () => {
  const schema = JSON.parse(readFileSync(schemaPath, "utf8"));
  expect(validate({}, schema).length).toBe(schema.required.length);
  expect(validate({ ...schema, version: 3 }).length).toBeGreaterThan(0);
});

test("the newsletter-only fields are gone from the schema and the types", () => {
  const schema = readFileSync(schemaPath, "utf8");
  const types = readFileSync(join(root, "skills/parser/Schema/schema.ts"), "utf8");
  for (const text of [schema, types]) {
    expect(text).not.toContain("newsletter_metadata");
    expect(text).not.toContain("newsletter_sections");
  }
});

test("the model call sends the prompt with the content and parses the JSON reply", async () => {
  let seen: { url: string; body: any; key: string | null } | undefined;
  const fetchImpl = (async (url: string, init: RequestInit) => {
    seen = { url, body: JSON.parse(String(init.body)), key: new Headers(init.headers).get("x-goog-api-key") };
    return new Response(JSON.stringify({ candidates: [{ content: { parts: [{ text: '```json\n{"people":[{"name":"A B"}]}\n```' }] } }] }));
  }) as unknown as typeof fetch;
  const result = await analyzeWithModel({ text: "Body text", url: "https://example.org/a", type: "article", title: "T" }, { apiKey: "k", model: "m-1", fetchImpl });
  expect(result.people?.[0].name).toBe("A B");
  expect(seen?.url).toContain("/models/m-1:generateContent");
  expect(seen?.key).toBe("k");
  const prompt: string = seen?.body.contents[0].parts[0].text;
  expect(prompt).toContain('"""\nBody text\n"""');
  expect(prompt).not.toContain("{content_text}");
  expect(prompt).not.toContain("## Template");
  const literal = await analyzeWithModel({ text: "see {url} and {title}", url: "https://example.org/a", type: "article", title: "T" }, { apiKey: "k", model: "m-1", fetchImpl });
  expect(literal).toBeDefined();
  expect(seen?.body.contents[0].parts[0].text).toContain('"""\nsee {url} and {title}\n"""');
  const failing = (async () => new Response("no", { status: 500 })) as unknown as typeof fetch;
  await expect(analyzeWithModel({ text: "x", url: "u", type: "article", title: "t" }, { apiKey: "k", model: "m", fetchImpl: failing })).rejects.toThrow("HTTP 500");
});
