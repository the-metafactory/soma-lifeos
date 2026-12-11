import { expect, test } from "bun:test";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative, resolve } from "node:path";

const members = [
  "aperture-oscillation", "be-creative", "council", "first-principles", "red-team",
  "root-cause-analysis", "science", "systems-thinking", "apify", "bright-data", "browser",
  "interceptor", "webdesign",
];
const reported = ["red-team", "systems-thinking"];
const root = resolve(import.meta.dir, "..", "skills");

// The pinned upstream path is provenance only in these two places; anywhere else it is a reference.
const provenance: Record<string, RegExp> = {
  "arc-manifest.yaml": /^(upstream:\n  repo: danielmiessler\/PAI\n  path: )LifeOS\/install\/skills\/[A-Za-z]+$/m,
  "references/port.md": /^(Ported from `danielmiessler\/PAI`, `)LifeOS\/install\/skills\/[A-Za-z]+(?=`, commit )/m,
};
const withoutProvenance = (file: string, content: string): string =>
  provenance[file] ? content.replace(provenance[file], "$1") : content;

const subsystems = /LIFEOS\/|LifeOS\/install\/|CLAUDE_CONFIG_DIR|~\/\.claude|\bInference\.ts\b|\b(?:Assay|STATVS|Pulse|Vigil)\b/;
// Upstream skill names at fb9aef4. Compound names count wherever they appear; one-word names are
// ordinary words too, so they count only where written as a skill reference.
const compoundNames = [
  "AnnualReports", "ApertureOscillation", "ArXiv", "ArtDirection", "AudioEditor", "BeCreative", "BiasCheck",
  "BitterLessonEngineering", "BrightData", "CardBenefits", "ComputerUse", "CreateCLI", "CreateSkill",
  "CrimeStats", "DataRefresh", "DetectAI", "ExtractWisdom", "FirstPrinciples", "HillClimb", "HyperFrames",
  "IterativeDepth", "LifeOSHooks", "OpenSourceManagement", "ReadIt", "RedTeam", "RichFormat",
  "RootCauseAnalysis", "SecurityMarketData", "SecurityUpdates", "StateLog", "StoryExplanation", "StoryFilm",
  "StudioLights", "SuggestSkills", "SystemsThinking", "ThreatModel", "USStats", "VideoEssay", "WastewaterCA",
  "WriteStory",
].join("|");
const wordNames = [
  "Aphorisms", "Art", "Brand", "Broadcast", "Browser", "Calibrate", "Cloudflare", "Coffee", "Cortex", "Council",
  "Development", "Dotfiles", "Errata", "Excalidraw", "Explain", "Fabric", "Gifts", "HTML", "Hardening", "Harvest",
  "Headshot", "Herdr", "Hermes", "ISA", "Interceptor", "Interview", "LifeOS", "Migrate", "Music", "Novelty",
  "Order", "Pareto", "Presentation", "Prioritize", "Profile", "Prompting", "Research", "Restaurants", "Science",
  "Shortcuts", "Simplify", "Speaking", "Spotify", "Stripe", "Superior", "Telos", "Trim", "Unify", "Upgrade",
  "Visualize", "Vitals", "Webdesign", "Workflows", "Writing", "X",
].join("|");
const upstreamSkillName = new RegExp(
  `\\b(?:${compoundNames})\\b|Skill\\("(?:${wordNames})"|\\*\\*(?:${wordNames})(?:\\*\\*|/)|\\b(?:${wordNames}) skill\\b|skills/(?:${wordNames})\\b`,
);

function files(directory: string): string[] {
  return readdirSync(directory).flatMap(name => {
    const path = join(directory, name);
    return statSync(path).isDirectory() ? files(path) : [path];
  });
}

function markdownFiles(directory: string): string[] {
  return readdirSync(directory).flatMap(name => {
    const path = join(directory, name);
    return statSync(path).isDirectory() ? markdownFiles(path) : path.endsWith(".md") ? [path] : [];
  });
}

for (const member of members) {
  test(`${member}: documents have no voice-server instructions or obsolete skill names`, () => {
    for (const path of markdownFiles(join(root, member))) {
      const content = withoutProvenance(relative(join(root, member), path), readFileSync(path, "utf8"));
      expect(content.match(/^#{2,3} .*Voice (?:Notification|Summary|Completion)/m), path).toBeNull();
      expect(content.match(/localhost:8888\/notify/), path).toBeNull();
      expect(content.match(/\b(?:BeCreative|RedTeam|IterativeDepth|ApertureOscillation|FirstPrinciples|RootCauseAnalysis|SystemsThinking|WorldThreatModel)\b/i), path).toBeNull();
      expect(content.match(/skills\/(?:Browser|Interceptor|Webdesign|Apify|BrightData)\//), path).toBeNull();
      expect(content.match(/Science\/Workflows\//), path).toBeNull();
      for (const invocation of content.matchAll(/Skill\("([a-z][a-z-]*)"/g)) {
        expect(statSync(join(root, invocation[1], "SKILL.md")).isFile(), path).toBe(true);
      }
    }
  });

  for (const path of markdownFiles(join(root, member)).filter(path =>
    path.endsWith("/SKILL.md") && readFileSync(path, "utf8").includes("## Execution Log\n"),
  )) {
    test(`${path.slice(root.length + 1)}: execution logs declare destinations and JSON records without shell commands`, () => {
      const content = readFileSync(path, "utf8");
      const log = /## Execution Log\n([\s\S]*?)(?=\n## |$)/.exec(content)?.[1];
      expect(log).toBeDefined();
      if (!log) throw new Error(`Missing execution log: ${path}`);
      expect(log).toMatch(/\bJSON\b/);
      expect(log).not.toMatch(/```(?:bash|sh)|\becho\b|\$\(/);
      expect(log).not.toMatch(/read the existing log|preserve its contents before adding/);
      const destination = `memory/SKILLS/${member}/execution.jsonl`;
      expect(log).toContain(destination);
      const manifest = readFileSync(join(root, member, "arc-manifest.yaml"), "utf8");
      expect(manifest.split(destination).length - 1).toBe(2);
      expect(manifest.split(`memory/SKILLS/${member}/execution-*.jsonl`).length - 1).toBe(2);
      const example = /```json\n([\s\S]*?)\n```/.exec(log)?.[1];
      expect(example).toBeDefined();
      if (example) expect(JSON.parse(example).skill).toBe(member);
    });
  }
}

for (const member of reported) {
  test(`${member}: no file names a LifeOS subsystem, path or upstream skill name`, () => {
    for (const path of files(join(root, member))) {
      const content = withoutProvenance(relative(join(root, member), path), readFileSync(path, "utf8"));
      expect(content.match(subsystems)?.[0], path).toBeUndefined();
      expect(content.match(upstreamSkillName)?.[0], path).toBeUndefined();
    }
  });
}

test("the upstream path is exempt only in the provenance fields", () => {
  const path = "LifeOS/install/skills/SystemsThinking";
  const manifest = `upstream:\n  repo: danielmiessler/PAI\n  path: ${path}\n`;
  const note = `Ported from \`danielmiessler/PAI\`, \`${path}\`, commit \`abc\`.\n`;
  expect(withoutProvenance("arc-manifest.yaml", manifest)).not.toContain(path);
  expect(withoutProvenance("references/port.md", note)).not.toContain(path);
  for (const [file, content] of [["SKILL.md", note], ["SKILL.md", manifest], ["arc-manifest.yaml", `read: ${path}\n`], ["references/port.md", `Read ${path}.\n`]]) {
    expect(withoutProvenance(file, content)).toBe(content);
  }
  expect(`Read ${path}`).toMatch(subsystems);
});

test("moved members expose each skill name exactly once", () => {
  const definitions = new Map<string, string>();
  for (const member of members) {
    for (const path of markdownFiles(join(root, member)).filter(path => path.endsWith("/SKILL.md"))) {
      const name = /^name: (.+)$/m.exec(readFileSync(path, "utf8"))?.[1];
      expect(name, path).toBeDefined();
      if (!name) throw new Error(`Missing skill name: ${path}`);
      expect(definitions.get(name), `Duplicate skill ${name}: ${path}`).toBeUndefined();
      definitions.set(name, path);
    }
  }
});

test("council execution steps support composing prompts without agents", () => {
  for (const [file, step] of [["Debate", "Step 0"], ["Quick", "Step 1"]]) {
    const workflow = readFileSync(join(root, "council", "Workflows", `${file}.md`), "utf8");
    const composition = workflow.split(`### ${step}:`)[1]?.split("### Step")[0] ?? "";
    expect(composition).toContain("When the optional agents skill is installed");
    expect(composition).toContain("Otherwise write the prompt directly");
  }
});

test("model-invoked descriptions retain explicit routing triggers", () => {
  for (const member of ["council", "webdesign"]) {
    const content = readFileSync(join(root, member, "SKILL.md"), "utf8");
    expect(/^description: .*\b(USE WHEN|Use (when|for|to)) .+$/m.test(content), member).toBe(true);
  }
});

test("science runs prompt experiments with the host's tools", () => {
  const experiment = readFileSync(join(root, "science", "Workflows", "DesignExperiment.md"), "utf8");
  const section = experiment.split("### Prompt Experiments")[1]?.split("### Feature Experiments")[0] ?? "";
  expect(section).toContain("the host's tools");
  expect(section).not.toMatch(/evals skill|skills\/evals|eval suite/);
});

test("external thinking integrations have explicit optional fallbacks", () => {
  const integrations = new Map([
    ["be-creative", ["research", "art"]],
    ["council", ["research", "agents"]],
    ["science", ["research"]],
    ["systems-thinking", ["art"]],
  ]);
  for (const [member, names] of integrations) {
    const skill = readFileSync(join(root, member, "SKILL.md"), "utf8");
    for (const name of names) expect(skill, member).toContain(`\`${name}\` is optional. If unavailable,`);
  }
});
