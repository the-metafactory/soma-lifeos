import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { Analysis, Company, Link, Person, Source, Summary, Topics } from "../Schema/schema.ts";

/** What the model fills: entities, summaries, topics and scores. Every key is optional; document.ts fills the rest. */
export interface ModelAnalysis {
  summary?: Partial<Summary>;
  excerpts?: string[];
  people?: Partial<Person>[];
  companies?: Partial<Company>[];
  links?: Partial<Link>[];
  sources?: Partial<Source>[];
  topics?: Partial<Topics>;
  analysis?: Partial<Analysis>;
}

export const DEFAULT_MODEL = "gemini-2.5-flash";
export const PROMPT_PATH = join(import.meta.dir, "..", "Prompts", "fill.md");
const MAX_TEXT = 120_000;

export interface PromptValues {
  text: string;
  url: string;
  type: string;
  title: string;
}

export function renderPrompt(values: PromptValues, template = readFileSync(PROMPT_PATH, "utf8")): string {
  const text = values.text.length > MAX_TEXT ? values.text.slice(0, MAX_TEXT) : values.text;
  const block = template.split("## Template")[1]?.match(/```\n([\s\S]*?)\n```/)?.[1];
  if (!block) throw new Error("Prompts/fill.md has no fenced block under '## Template'");
  const fill: Record<string, string> = { content_text: text, url: values.url, type: values.type, title: values.title };
  return block.replace(/\{(content_text|url|type|title)\}/g, (_, key: string) => fill[key]);
}

export async function analyzeWithModel(
  values: PromptValues,
  options: { apiKey: string; model: string; fetchImpl?: typeof fetch },
): Promise<ModelAnalysis> {
  const send = options.fetchImpl ?? fetch;
  const response = await send(
    `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(options.model)}:generateContent`,
    {
      method: "POST",
      headers: { "content-type": "application/json", "x-goog-api-key": options.apiKey },
      body: JSON.stringify({
        contents: [{ parts: [{ text: renderPrompt(values) }] }],
        generationConfig: { responseMimeType: "application/json", temperature: 0.2 },
      }),
    },
  );
  if (!response.ok) throw new Error(`Model call failed: HTTP ${response.status}`);
  const body = (await response.json()) as { candidates?: { content?: { parts?: { text?: string }[] } }[] };
  const reply = body.candidates?.[0]?.content?.parts?.map((part) => part.text ?? "").join("") ?? "";
  return parseAnalysis(reply);
}

export function parseAnalysis(reply: string): ModelAnalysis {
  const fenced = reply.match(/```(?:json)?\s*([\s\S]*?)```/);
  let parsed: unknown;
  try {
    parsed = JSON.parse((fenced ? fenced[1] : reply).trim());
  } catch (error) {
    throw new Error("Analysis is not valid JSON", { cause: error });
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("Analysis must be a JSON object");
  return parsed as ModelAnalysis;
}
