#!/usr/bin/env bun
import { existsSync, readFileSync, writeFileSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { parseArgs } from "node:util";
import type { ContentType, ProcessingMethod } from "../Schema/schema.ts";
import { analyzeWithModel, DEFAULT_MODEL, parseAnalysis, type ModelAnalysis } from "../Lib/analyze.ts";
import { detectContentType, resolveSource, validateUrl, type Source } from "../Lib/detect.ts";
import { buildDocument } from "../Lib/document.ts";
import { defaultIndexPath, loadIndex, saveIndex } from "../Lib/entities.ts";
import { fromHtml, fromText, type RawContent } from "../Lib/extract.ts";
import { validate } from "../Lib/validate.ts";

const USAGE = `Usage: bun Tools/parse.ts <url|file>... [--analysis <file|->] [--analyze [--model <name>]]
                           [--entity-index <path>] [--type <content type>] [--out <file>]

  One schema-valid JSON document per input on stdout (an array for several inputs).
  --analysis   JSON with the entity and summary fields (see Prompts/fill.md); one input only.
  --analyze    Ask the model to fill those fields (GEMINI_API_KEY; model from --model or PARSER_MODEL).
  Exit 0 when every input parsed, 1 when any failed, 2 on bad arguments.`;

const CONTENT_TYPES: ContentType[] = ["article", "video", "pdf", "newsletter", "podcast", "tweet_thread", "generic"];

const log = (message: string) => process.stderr.write(message + "\n");

async function run(command: string[], what: string): Promise<string> {
  let process_;
  try {
    process_ = Bun.spawn(command, { stdout: "pipe", stderr: "pipe" });
  } catch (error) {
    throw new Error(`${command[0]} is not available (needed for ${what})`, { cause: error });
  }
  const [out, err, code] = await Promise.all([new Response(process_.stdout).text(), new Response(process_.stderr).text(), process_.exited]);
  if (code !== 0) throw new Error(`${command[0]} failed for ${what}: ${err.trim().split("\n").pop() ?? code}`);
  return out;
}

async function pdfText(path: string): Promise<string> {
  return run(["pdftotext", path, "-"], "PDF text extraction");
}

async function fetchResponse(url: URL): Promise<Response> {
  const response = await fetch(url, { redirect: "follow", signal: AbortSignal.timeout(30_000), headers: { "user-agent": "soma-parser/2" } });
  if (!response.ok) throw new Error(`Fetching ${url} failed: HTTP ${response.status}`);
  validateUrl(response.url);
  return response;
}

async function extract(source: Source, type: ContentType, warnings: string[]): Promise<RawContent> {
  if (source.kind === "file") {
    if (type === "pdf") return fromText(await pdfText(source.path), basename(source.path));
    return fromText(readFileSync(source.path, "utf8"), basename(source.path).replace(/\.[^.]+$/, ""));
  }
  const response = await fetchResponse(source.url);
  if (type === "pdf" || (response.headers.get("content-type") ?? "").includes("application/pdf")) {
    const directory = mkdtempSync(join(tmpdir(), "parser-"));
    try {
      const path = join(directory, "download.pdf");
      writeFileSync(path, new Uint8Array(await response.arrayBuffer()));
      return fromText(await pdfText(path), source.url.pathname.split("/").pop() || source.url.hostname);
    } finally {
      rmSync(directory, { recursive: true, force: true });
    }
  }
  const page = fromHtml(await response.text());
  if (type === "video") {
    try {
      page.text = (await run(["fabric", "-y", source.url.toString(), "--transcript"], "the video transcript")).trim();
    } catch (error) {
      warnings.push(`No transcript: ${(error as Error).message}. The page description stands in for it.`);
    }
  }
  if (type === "tweet_thread" && page.text.length < 200) {
    warnings.push("The page returned little text; the thread may need a logged-in or rendered fetch.");
  }
  return page;
}

async function parseOne(input: string, flags: ReturnType<typeof readFlags>, analysis: ModelAnalysis | null, index: ReturnType<typeof loadIndex>) {
  const source = resolveSource(input, existsSync);
  const type = flags.type ?? detectContentType(source);
  const warnings: string[] = [];
  const raw = await extract(source, type, warnings);
  if (!raw.text) throw new Error("No text could be extracted");
  const sourceUrl = source.kind === "url" ? source.url.toString() : pathToFileURL(resolve(source.path)).toString();
  let method: ProcessingMethod = "manual";
  if (analysis) method = "hybrid";
  else if (flags.analyze) {
    const apiKey = Bun.env.GEMINI_API_KEY;
    if (!apiKey) throw new Error("--analyze needs GEMINI_API_KEY");
    analysis = await analyzeWithModel(
      { text: raw.text, url: sourceUrl, type, title: raw.title },
      { apiKey, model: flags.model ?? Bun.env.PARSER_MODEL ?? DEFAULT_MODEL },
    );
    method = "gemini";
  }
  const document = buildDocument({ origin: source, sourceUrl, type, raw, analysis, method, warnings, index });
  const errors = validate(document);
  if (errors.length) throw new Error(`Output does not validate against Schema/content-schema.json:\n  ${errors.join("\n  ")}`);
  return document;
}

function readFlags() {
  const { values, positionals } = parseArgs({
    args: Bun.argv.slice(2),
    allowPositionals: true,
    options: {
      analysis: { type: "string" }, analyze: { type: "boolean" }, model: { type: "string" },
      "entity-index": { type: "string" }, type: { type: "string" }, out: { type: "string" }, help: { type: "boolean", short: "h" },
    },
  });
  return { ...values, inputs: positionals, type: values.type as ContentType | undefined, indexPath: values["entity-index"] ?? defaultIndexPath() };
}

async function main(): Promise<number> {
  let flags: ReturnType<typeof readFlags>;
  try {
    flags = readFlags();
  } catch (error) {
    log((error as Error).message + "\n" + USAGE);
    return 2;
  }
  if (flags.help || flags.inputs.length === 0) {
    log(USAGE);
    return flags.help ? 0 : 2;
  }
  if (flags.type && !CONTENT_TYPES.includes(flags.type)) {
    log(`--type must be one of ${CONTENT_TYPES.join(", ")}`);
    return 2;
  }
  if (flags.analysis && flags.inputs.length > 1) {
    log("--analysis describes one input; pass one URL or file");
    return 2;
  }
  let analysis: ModelAnalysis | null = null;
  if (flags.analysis) {
    try {
      analysis = parseAnalysis(flags.analysis === "-" ? await Bun.stdin.text() : readFileSync(flags.analysis, "utf8"));
    } catch (error) {
      log((error as Error).message);
      return 2;
    }
  }

  const index = loadIndex(flags.indexPath);
  const documents: unknown[] = [];
  let failed = 0;
  for (const input of flags.inputs) {
    try {
      documents.push(await parseOne(input, flags, analysis, index));
    } catch (error) {
      failed++;
      log(`${input}: ${(error as Error).message}`);
    }
  }
  if (documents.length) saveIndex(flags.indexPath, index);
  if (documents.length) {
    const json = JSON.stringify(flags.inputs.length === 1 ? documents[0] : documents, null, 2);
    if (flags.out) writeFileSync(flags.out, json + "\n");
    process.stdout.write(json + "\n");
  }
  return failed ? 1 : 0;
}

process.exit(await main());
