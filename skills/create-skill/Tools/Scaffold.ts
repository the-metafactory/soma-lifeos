#!/usr/bin/env bun
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { basename, dirname, resolve } from "node:path";
import { parseArgs } from "node:util";

export const NAME = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const DESCRIPTION_MAX = 1024;

export const HELP = `Usage: bun Tools/Scaffold.ts <skill-dir> --description <text> --ideal-result <text> [options]

Writes <skill-dir>/SKILL.md with the five kinds of the skill contract.
The directory's base name becomes the skill name and must be lowercase-hyphenated.

  --description <text>    single line, at most ${DESCRIPTION_MAX} characters: what the skill does and when to use it (required)
  --ideal-result <text>   one bullet of what done looks like (required, repeatable)
  --purpose <text>        one paragraph under the title
  --tool <text>           one bullet under Tools (repeatable)
  --guard <text>          one bullet under Guards (repeatable)
  --fact <text>           one bullet under Facts and gotchas (repeatable)
  --route-note <m>=<text> one bullet under "Route notes (model: <m>)" (repeatable)
  -h, --help              this text

Exit codes: 0 written; 1 refused (bad arguments, invalid name, no ideal result,
target exists); 2 write failed. Never overwrites. Lint the result with
\`soma skill check <skill-dir>\`.`;

export class Refusal extends Error {}

export interface SkillSpec {
  name: string;
  description: string;
  idealResult: string[];
  purpose?: string;
  tools: string[];
  guards: string[];
  facts: string[];
  routeNotes: { model: string; text: string }[];
}

const bullets = (items: string[]): string => items.map((item) => `- ${item.trim()}`).join("\n");

export function validate(spec: SkillSpec): void {
  if (!NAME.test(spec.name)) throw new Refusal(`invalid skill name "${spec.name}": use lowercase letters, digits and single hyphens`);
  const description = spec.description.trim();
  if (!description) throw new Refusal("--description is required");
  if (/[\r\n]/.test(description)) throw new Refusal("--description must be a single line");
  if (description.length > DESCRIPTION_MAX) throw new Refusal(`--description is ${description.length} characters; the cap is ${DESCRIPTION_MAX}`);
  if (!spec.idealResult.some((item) => item.trim())) {
    throw new Refusal("no --ideal-result given: ask the principal what a finished result looks like; do not invent one");
  }
}

const OPTIONAL_SECTIONS = [
  ["Tools", (spec: SkillSpec) => spec.tools],
  ["Guards", (spec: SkillSpec) => spec.guards],
  ["Facts and gotchas", (spec: SkillSpec) => spec.facts],
] as const;

export function render(spec: SkillSpec): string {
  validate(spec);
  const sections = [
    `---\nname: ${spec.name}\ndescription: ${JSON.stringify(spec.description.trim())}\n---`,
    spec.purpose?.trim() ? `# ${spec.name}\n\n${spec.purpose.trim()}` : `# ${spec.name}`,
    `## Ideal result\n\n${bullets(spec.idealResult.filter((item) => item.trim()))}`,
  ];
  for (const [heading, items] of OPTIONAL_SECTIONS) {
    if (items(spec).length) sections.push(`## ${heading}\n\n${bullets(items(spec))}`);
  }
  const models = [...new Set(spec.routeNotes.map((note) => note.model))];
  for (const model of models) {
    const notes = spec.routeNotes.filter((note) => note.model === model).map((note) => note.text);
    sections.push(`## Route notes (model: ${model})\n\n${bullets(notes)}`);
  }
  return `${sections.join("\n\n")}\n`;
}

export function omittedSections(spec: SkillSpec): string[] {
  return OPTIONAL_SECTIONS.filter(([, items]) => !items(spec).length).map(([heading]) => heading);
}

const nonBlank = (items: string[] | undefined): string[] => (items ?? []).filter((item) => item.trim());

function parseRouteNote(value: string): { model: string; text: string } {
  const split = value.indexOf("=");
  if (split < 1 || !value.slice(split + 1).trim()) throw new Refusal(`--route-note "${value}" must be <model>=<text>`);
  return { model: value.slice(0, split).trim(), text: value.slice(split + 1).trim() };
}

export function parse(argv: string[]): { dir: string; spec: SkillSpec } | "help" {
  let parsed;
  try {
    parsed = parseArgs({
      args: argv,
      allowPositionals: true,
      options: {
        description: { type: "string" },
        "ideal-result": { type: "string", multiple: true },
        purpose: { type: "string" },
        tool: { type: "string", multiple: true },
        guard: { type: "string", multiple: true },
        fact: { type: "string", multiple: true },
        "route-note": { type: "string", multiple: true },
        help: { type: "boolean", short: "h" },
      },
    });
  } catch (error) {
    throw new Refusal(error instanceof Error ? error.message : String(error));
  }
  const { values, positionals } = parsed;
  if (values.help) return "help";
  if (positionals.length !== 1) throw new Refusal("give exactly one <skill-dir>");
  const dir = resolve(positionals[0]!);
  return {
    dir,
    spec: {
      name: basename(dir),
      description: values.description ?? "",
      idealResult: nonBlank(values["ideal-result"]),
      purpose: values.purpose,
      tools: nonBlank(values.tool),
      guards: nonBlank(values.guard),
      facts: nonBlank(values.fact),
      routeNotes: (values["route-note"] ?? []).map(parseRouteNote),
    },
  };
}

export function scaffold(dir: string, spec: SkillSpec): string {
  const text = render(spec);
  mkdirSync(dirname(dir), { recursive: true });
  try {
    mkdirSync(dir);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "EEXIST") throw new Refusal(`${dir} already exists; the scaffold never overwrites`);
    throw error;
  }
  const path = resolve(dir, "SKILL.md");
  try {
    writeFileSync(path, text, { flag: "wx" });
  } catch (error) {
    rmSync(dir, { recursive: true, force: true });
    throw error;
  }
  return path;
}

export function main(argv: string[]): number {
  try {
    const request = parse(argv);
    if (request === "help") {
      console.log(HELP);
      return 0;
    }
    const path = scaffold(request.dir, request.spec);
    console.log(`wrote ${path}`);
    const omitted = omittedSections(request.spec);
    if (omitted.length) console.log(`no content given for: ${omitted.join(", ")}; add a section only when the skill has something to say there`);
    console.log(`next: soma skill check ${request.dir}`);
    return 0;
  } catch (error) {
    if (error instanceof Refusal) {
      console.error(`refused: ${error.message}`);
      return 1;
    }
    console.error(`failed: ${error instanceof Error ? error.message : String(error)}`);
    return 2;
  }
}

if (import.meta.main) process.exit(main(Bun.argv.slice(2)));
