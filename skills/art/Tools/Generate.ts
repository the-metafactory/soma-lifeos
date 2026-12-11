#!/usr/bin/env bun
import Replicate from "replicate";
import { GoogleGenAI } from "@google/genai";
import { writeFile, readFile } from "node:fs/promises";
import { extname, resolve } from "node:path";

type Model = "flux" | "nano-banana" | "nano-banana-pro";
type ReplicateSize = "1:1" | "16:9" | "3:2" | "2:3" | "3:4" | "4:3" | "4:5" | "5:4" | "9:16" | "21:9";
type GeminiSize = "1K" | "2K" | "4K";
type Size = ReplicateSize | GeminiSize;

interface CLIArgs {
  dryRun?: boolean; // Validate all gates, then stop before loading credentials or calling APIs
  model: Model;
  prompt: string;
  size: Size;
  output: string;
  creativeVariations?: number;
  aspectRatio?: ReplicateSize; // For Gemini models (nano-banana-pro)
  transparent?: boolean; // Enable transparent background
  referenceImages?: string[]; // Reference image paths (Nano Banana Pro only) - up to 14 total
  removeBg?: boolean; // Remove background after generation using local rembg
  addBg?: string; // Add background color (hex) to transparent image
  intent?: string; // Name of the Art intent that constructed this call (REQUIRED unless freeformConfirmed or intentFile)
  intentFile?: string; // Absolute/tilde path to a named intent .md living OUTSIDE Art (e.g. another skill's Intents/) — satisfies intent discipline after an existence check
  freeformConfirmed?: boolean; // Explicit opt-out of intent discipline — logged to stderr
}

const DEFAULTS = {
  model: "nano-banana-pro" as Model,
  size: "2K" as Size,
  output: resolve(process.env.HOME || "~", "Downloads/generated-image.png"),
};

const REPLICATE_SIZES: ReplicateSize[] = ["1:1", "16:9", "3:2", "2:3", "3:4", "4:3", "4:5", "5:4", "9:16", "21:9"];
const GEMINI_SIZES: GeminiSize[] = ["1K", "2K", "4K"];
const GEMINI_ASPECT_RATIOS: ReplicateSize[] = ["1:1", "2:3", "3:2", "3:4", "4:3", "4:5", "5:4", "9:16", "16:9", "21:9"];

class CLIError extends Error {
  constructor(message: string, public exitCode: number = 1) {
    super(message);
    this.name = "CLIError";
  }
}

function handleError(error: unknown): never {
  if (error instanceof CLIError) {
    console.error(`❌ Error: ${error.message}`);
    process.exit(error.exitCode);
  }

  if (error instanceof Error) {
    console.error(`❌ Unexpected error: ${error.message}`);
    console.error(error.stack);
    process.exit(1);
  }

  console.error(`❌ Unknown error:`, error);
  process.exit(1);
}

function detectImageFormat(data: Buffer | Uint8Array): { format: string; ext: string; mime: string } | null {
  if (data.length < 12) return null;
  if (data[0] === 0x89 && data[1] === 0x50 && data[2] === 0x4e && data[3] === 0x47)
    return { format: "png", ext: ".png", mime: "image/png" };
  if (data[0] === 0xff && data[1] === 0xd8 && data[2] === 0xff)
    return { format: "jpeg", ext: ".jpg", mime: "image/jpeg" };
  if (data[0] === 0x52 && data[1] === 0x49 && data[2] === 0x46 && data[3] === 0x46 &&
      data[8] === 0x57 && data[9] === 0x45 && data[10] === 0x42 && data[11] === 0x50)
    return { format: "webp", ext: ".webp", mime: "image/webp" };
  if (data[0] === 0x47 && data[1] === 0x49 && data[2] === 0x46)
    return { format: "gif", ext: ".gif", mime: "image/gif" };
  return null;
}

async function saveImage(data: Buffer | Uint8Array | any, requestedPath: string): Promise<string> {
  const buffer = data instanceof Buffer ? data : Buffer.from(data as any);
  const detected = detectImageFormat(buffer);
  if (detected) {
    const requestedExt = extname(requestedPath).toLowerCase();
    if (requestedExt && requestedExt !== detected.ext) {
      const correctedPath = requestedPath.replace(/\.[^.]+$/, detected.ext);
      console.warn(`⚠️ API returned ${detected.format.toUpperCase()} data (requested ${requestedExt.slice(1).toUpperCase()}). Saving as ${correctedPath}`);
      await writeFile(correctedPath, buffer);
      return correctedPath;
    }
  }
  await writeFile(requestedPath, buffer);
  return requestedPath;
}

async function detectMimeType(filePath: string): Promise<string> {
  try {
    const data = await readFile(filePath);
    const detected = detectImageFormat(data);
    if (detected) return detected.mime;
  } catch {
  }
  const ext = extname(filePath).toLowerCase();
  switch (ext) {
    case ".png": return "image/png";
    case ".jpg": case ".jpeg": return "image/jpeg";
    case ".webp": return "image/webp";
    default: throw new CLIError(`Unsupported image format: ${ext}. Supported: .png, .jpg, .jpeg, .webp`);
  }
}

function showHelp(): never {
  console.log(`Generate.ts --intent <name> --prompt <text> [options]
  --model nano-banana-pro | nano-banana | flux
  --size 1K | 2K | 4K (direct provider); aspect ratio for replicated models
  --aspect-ratio 16:9 (direct provider only)
  --output <path> (default: ~/Downloads/generated-image.png)
  --reference-image <path> (repeatable, direct provider only; max 14)
  --transparent | --remove-bg | --add-bg <#rrggbb>
  --creative-variations <1-10>
  --intent-file <path> | --freeform-confirmed
  --dry-run (validate without credentials or API calls)
Credentials: GOOGLE_API_KEY or REPLICATE_API_TOKEN from the environment.
Optional local background removal: REMBG_BIN, default ~/.local/bin/rembg.
Read SKILL.md and references/Models.md for the image and review contract.`);
  process.exit(0);
}

function enforceIntentDiscipline(parsed: Partial<CLIArgs>): void {
  const intentsDir = resolve(import.meta.dir, '../Intents');
  if (parsed.intent && parsed.intentFile) {
    throw new CLIError('Pass only one of --intent and --intent-file.');
  }
  let availableIntents: string[] = [];
  try {
    const fs = require("node:fs") as typeof import("node:fs");
    availableIntents = fs
      .readdirSync(intentsDir)
      .filter((f: string) => f.endsWith(".md"))
      .map((f: string) => f.replace(/\.md$/, ""))
      .sort();
  } catch (err) {
    throw new CLIError(`Intents directory is not readable: ${intentsDir}`);
  }

  if (parsed.intentFile) {
    const fs = require("node:fs") as typeof import("node:fs");
    const resolved = parsed.intentFile.replace(/^~(?=\/)/, process.env.HOME ?? "~");
    if (!fs.existsSync(resolved) || !resolved.endsWith(".md")) {
      process.stderr.write(
        `[Generate] REFUSED — --intent-file "${parsed.intentFile}" does not exist or is not a .md intent.\n`
      );
      process.exit(1);
    }
    process.stderr.write(
      `[Generate] External named intent: ${resolved} (logged for audit; intent discipline satisfied by --intent-file).\n`
    );
    return;
  }

  if (parsed.freeformConfirmed) {
    process.stderr.write(
      `[Generate] FREEFORM mode confirmed by caller (--freeform-confirmed). ` +
        `This is logged for audit. The art skill's named intents ` +
        `(${availableIntents.join(", ")}) are the recommended path; ` +
        `freeform output quality has historically been rejected.\n`
    );
    if (!parsed.intent) return;
  }

  if (!parsed.intent) {
    const lines = [
      "",
      "═══════════════════════════════════════════════════════════════════════════",
      "  Generate.ts REFUSED — caller did not name an intent.",
      "═══════════════════════════════════════════════════════════════════════════",
      "",
      "  The art skill requires every image generation to run through a named",
      "  intent. Freeform prompts have a documented rejection rate of ~100%.",
      "",
      "  Pass ONE of:",
      "    --intent=<name>          (recommended)",
      "    --freeform-confirmed       (explicit opt-out, logged for audit)",
      "",
      "  Available intents:",
      ...availableIntents.map(
        (w) => `    --intent=${w.padEnd(28)} → ${intentsDir}/${w}.md`
      ),
      "",
      "  Read the matching intent file FIRST. Each one encodes the",
      "  prompt template, palette, composition rules, and validation gate",
      "  that the bare model fails to honor without them.",
      "",
      "═══════════════════════════════════════════════════════════════════════════",
      "",
    ];
    process.stderr.write(lines.join("\n"));
    process.exit(1);
  }
  if (!availableIntents.includes(parsed.intent)) {
    const lines = [
      "",
      `[Generate] REFUSED — intent "${parsed.intent}" not found.`,
      "",
      "Available intents:",
      ...availableIntents.map((w) => `  --intent=${w}`),
      "",
    ];
    process.stderr.write(lines.join("\n"));
    process.exit(1);
  }
}

function parseArgs(argv: string[]): CLIArgs {
  const args = argv.slice(2);
  if (args.includes("--help") || args.includes("-h") || args.length === 0) {
    showHelp();
  }

  const parsed: Partial<CLIArgs> = {
    model: DEFAULTS.model,
    output: DEFAULTS.output,
  };
  const referenceImages: string[] = [];
  for (let i = 0; i < args.length; i++) {
    const flag = args[i];
    if (!flag) throw new CLIError("Empty argument");

    if (!flag.startsWith("--")) {
      throw new CLIError(`Invalid flag: ${flag}. Flags must start with --`);
    }
    const key = flag.slice(2).replace(/^(?:workflow|procedure)(?=$|=|-file)/, "intent");

    if (key === "dry-run") {
      parsed.dryRun = true;
      continue;
    }
    if (key === "transparent") {
      parsed.transparent = true;
      continue;
    }
    if (key === "remove-bg") {
      parsed.removeBg = true;
      continue;
    }



    if (key === "freeform-confirmed") {
      parsed.freeformConfirmed = true;
      continue;
    }

    if (key.startsWith("intent-file=")) {
      parsed.intentFile = key.slice("intent-file=".length);
      continue;
    }
    if (key.startsWith("intent=")) {
      parsed.intent = key.slice("intent=".length);
      continue;
    }
    const value = args[i + 1];
    if (!value || value.startsWith("--")) {
      throw new CLIError(`Missing value for flag: ${flag}`);
    }

    switch (key) {
      case "intent-file":
        parsed.intentFile = value;
        i++;
        break;
      case "model":
        if (
          value !== "flux" &&
          value !== "nano-banana" &&
          value !== "nano-banana-pro"
        ) {
          if (value === "gpt-image-1" || value === "gpt-image-2" || value === "compare") {
            throw new CLIError(
              `${value} was removed from Generate.ts (2026-07-30). Use --model nano-banana-pro (the default); available providers are listed in references/Models.md.`
            );
          }
          throw new CLIError(
            `Invalid model: ${value}. Must be: nano-banana-pro, nano-banana, or flux`
          );
        }
        parsed.model = value;
        i++; // Skip next arg (value)
        break;
      case "prompt":
        parsed.prompt = value;
        i++; // Skip next arg (value)
        break;
      case "size":
        parsed.size = value as Size;
        i++; // Skip next arg (value)
        break;
      case "aspect-ratio":
        parsed.aspectRatio = value as ReplicateSize;
        i++; // Skip next arg (value)
        break;
      case "output":
        parsed.output = value;
        i++; // Skip next arg (value)
        break;
      case "reference-image":
        referenceImages.push(value);
        i++; // Skip next arg (value)
        break;
      case "creative-variations":
        const variations = parseInt(value, 10);
        if (isNaN(variations) || variations < 1 || variations > 10) {
          throw new CLIError(`Invalid creative-variations: ${value}. Must be 1-10`);
        }
        parsed.creativeVariations = variations;
        i++; // Skip next arg (value)
        break;
      case "add-bg":
        if (!/^#[0-9A-Fa-f]{6}$/.test(value)) {
          throw new CLIError(`Invalid hex color: ${value}. Must be in format #RRGGBB (e.g., #F5F5F0)`);
        }
        parsed.addBg = value;
        i++; // Skip next arg (value)
        break;
      case "intent":
        parsed.intent = value;
        i++;
        break;
      default:
        throw new CLIError(`Unknown flag: ${flag}`);
    }
  }
  if (referenceImages.length > 0) {
    parsed.referenceImages = referenceImages;
  }
  if (!parsed.prompt) {
    throw new CLIError("Missing required argument: --prompt");
  }

  if (!parsed.model) {
    throw new CLIError("Missing required argument: --model");
  }
  enforceIntentDiscipline(parsed);
  if (parsed.referenceImages && parsed.referenceImages.length > 0 && parsed.model !== "nano-banana-pro") {
    throw new CLIError("--reference-image is only supported with --model nano-banana-pro");
  }
  if (parsed.referenceImages && parsed.referenceImages.length > 14) {
    throw new CLIError(`Too many reference images: ${parsed.referenceImages.length}. Maximum is 14 total (5 human, 6 object)`);
  }
  if (!parsed.size) {
    switch (parsed.model) {
      case "nano-banana-pro":
        parsed.size = "2K";
        break;
      default: // flux, nano-banana
        parsed.size = "16:9";
        break;
    }
  }
  if (parsed.model === "nano-banana-pro") {
    if (!GEMINI_SIZES.includes(parsed.size as GeminiSize)) {
      throw new CLIError(`Invalid size for nano-banana-pro: ${parsed.size}. Must be: ${GEMINI_SIZES.join(", ")}`);
    }
    if (parsed.aspectRatio && !GEMINI_ASPECT_RATIOS.includes(parsed.aspectRatio)) {
      throw new CLIError(`Invalid aspect-ratio for nano-banana-pro: ${parsed.aspectRatio}. Must be: ${GEMINI_ASPECT_RATIOS.join(", ")}`);
    }
    if (!parsed.aspectRatio) {
      parsed.aspectRatio = "16:9";
    }
  } else {
    if (!REPLICATE_SIZES.includes(parsed.size as ReplicateSize)) {
      throw new CLIError(`Invalid size for ${parsed.model}: ${parsed.size}. Must be: ${REPLICATE_SIZES.join(", ")}`);
    }
  }

  return parsed as CLIArgs;
}

function enhancePromptForTransparency(prompt: string): string {
  const transparencyPrefix = "CRITICAL: Transparent background (PNG with alpha channel) - NO background color, pure transparency. Object floating in transparent space. ";
  return transparencyPrefix + prompt;
}

import { execFile } from "node:child_process";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);

async function addBackgroundColor(inputPath: string, outputPath: string, hexColor: string): Promise<void> {
  console.log(`🎨 Adding background color ${hexColor} to image...`);
  const command = [inputPath, "-background", hexColor, "-flatten", outputPath];

  try {
    await execFileAsync("magick", command);
    console.log(`✅ Image saved to ${outputPath}`);
  } catch (error) {
    throw new CLIError(`Failed to add background color: ${error instanceof Error ? error.message : String(error)}`);
  }
}

async function removeBackground(imagePath: string): Promise<string> {
  const finalPath = imagePath.replace(/\.[^.]+$/, "-cut.png");
  await execFileAsync(process.execPath, [resolve(import.meta.dir, "RemoveBg.ts"), imagePath, finalPath]);
  return finalPath;
}

async function generateWithFlux(prompt: string, size: ReplicateSize, output: string): Promise<string> {
  const token = process.env.REPLICATE_API_TOKEN;
  if (!token) {
    throw new CLIError("Missing environment variable: REPLICATE_API_TOKEN");
  }

  const replicate = new Replicate({ auth: token });

  console.log("🎨 Generating with Flux 1.1 Pro...");

  const result: unknown = await replicate.run("black-forest-labs/flux-1.1-pro", {
    input: {
      prompt,
      aspect_ratio: size,
      output_format: "png",
      output_quality: 95,
      prompt_upsampling: false,
    },
  });
  let imageData: Buffer;
  if (result && typeof (result as any).blob === "function") {
    const blob = await (result as any).blob();
    imageData = Buffer.from(await blob.arrayBuffer());
  } else if (result && typeof (result as any).url === "function") {
    const url = (result as any).url().href ?? (result as any).url();
    const resp = await fetch(url);
    imageData = Buffer.from(await resp.arrayBuffer());
  } else if (result && typeof (result as any).arrayBuffer === "function") {
    imageData = Buffer.from(await (result as any).arrayBuffer());
  } else if (typeof result === "string" && result.startsWith("http")) {
    const resp = await fetch(result);
    imageData = Buffer.from(await resp.arrayBuffer());
  } else {
    imageData = result as Buffer;
  }

  const finalPath = await saveImage(imageData, output);
  console.log(`✅ Image saved to ${finalPath}`);
  return finalPath;
}

async function generateWithNanoBanana(prompt: string, size: ReplicateSize, output: string): Promise<string> {
  const token = process.env.REPLICATE_API_TOKEN;
  if (!token) {
    throw new CLIError("Missing environment variable: REPLICATE_API_TOKEN");
  }

  const replicate = new Replicate({ auth: token });

  console.log("🍌 Generating with Nano Banana...");

  const result: unknown = await replicate.run("google/nano-banana", {
    input: {
      prompt,
      aspect_ratio: size,
      output_format: "png",
    },
  });
  let imageData: Buffer;
  if (result && typeof (result as any).blob === "function") {
    const blob = await (result as any).blob();
    imageData = Buffer.from(await blob.arrayBuffer());
  } else if (result && typeof (result as any).url === "function") {
    const url = (result as any).url().href ?? (result as any).url();
    const resp = await fetch(url);
    imageData = Buffer.from(await resp.arrayBuffer());
  } else if (typeof result === "string" && (result as string).startsWith("http")) {
    const resp = await fetch(result as string);
    imageData = Buffer.from(await resp.arrayBuffer());
  } else {
    imageData = result as Buffer;
  }
  const finalPath = await saveImage(imageData, output);
  console.log(`✅ Image saved to ${finalPath}`);
  return finalPath;
}

async function generateWithNanoBananaPro(
  prompt: string,
  size: GeminiSize,
  aspectRatio: ReplicateSize,
  output: string,
  referenceImages?: string[]
): Promise<string> {
  const apiKey = process.env.GOOGLE_API_KEY;
  if (!apiKey) {
    throw new CLIError("Missing environment variable: GOOGLE_API_KEY");
  }

  const ai = new GoogleGenAI({ apiKey });

  if (referenceImages && referenceImages.length > 0) {
    console.log(`🍌✨ Generating with Nano Banana Pro (Gemini 3 Pro) at ${size} ${aspectRatio} with ${referenceImages.length} reference image(s)...`);
  } else {
    console.log(`🍌✨ Generating with Nano Banana Pro (Gemini 3 Pro) at ${size} ${aspectRatio}...`);
  }
  const parts: Array<{ text?: string; inlineData?: { mimeType: string; data: string } }> = [];
  if (referenceImages && referenceImages.length > 0) {
    for (const referenceImage of referenceImages) {
      const imageBuffer = await readFile(referenceImage);
      const imageBase64 = imageBuffer.toString("base64");
      const mimeType = await detectMimeType(referenceImage);

      parts.push({
        inlineData: {
          mimeType,
          data: imageBase64,
        },
      });
    }
  }
  parts.push({ text: prompt });

  const response = await ai.models.generateContent({
    model: "gemini-3-pro-image",
    contents: [{ parts }],
    config: {
      responseModalities: ["TEXT", "IMAGE"],
      imageConfig: {
        aspectRatio: aspectRatio,
        imageSize: size,
      },
    },
  });
  let imageData: string | undefined;

  {
    const responseParts = response.candidates?.[0]?.content?.parts ?? [];
    for (const part of responseParts) {
      if (part.inlineData && part.inlineData.data) {
        imageData = part.inlineData.data;
        break;
      }
    }
  }

  if (!imageData) {
    throw new CLIError("No image data returned from Gemini API");
  }

  const imageBuffer = Buffer.from(imageData, "base64");
  const finalPath = await saveImage(imageBuffer, output);
  console.log(`✅ Image saved to ${finalPath}`);
  return finalPath;
}

async function postProcess(path: string, args: ReturnType<typeof parseArgs>): Promise<string> {
  let out = path;
  if (args.removeBg) out = await removeBackground(out);
  if (args.addBg) {
    const tempPath = out.replace(/\.[^.]+$/, "-background.png");
    await addBackgroundColor(out, tempPath, args.addBg);
    out = tempPath;
  }
  console.log(`Review image: ${out}`);
  return out;
}

async function main(): Promise<void> {
  try {
    const args = parseArgs(process.argv);
    const finalPrompt = args.transparent
      ? enhancePromptForTransparency(args.prompt)
      : args.prompt;

    if (args.dryRun) {
      console.log("[Generate] DRY RUN: arguments and named intent passed. No credentials loaded or image API called.");
      return;
    }

    if (args.transparent) {
      console.log("🔲 Transparent background mode enabled");
      console.log("💡 Note: Not all models support transparency natively; may require post-processing\n");
    }

    const n = args.creativeVariations && args.creativeVariations > 1 ? args.creativeVariations : 1;
    if (n > 1) {
      console.log(`🎨 Creative Mode: Generating ${n} variations with ${args.model}...`);
      console.log(`💡 Note: CLI mode uses same prompt for all variations (tests model variability)`);
      console.log(`   For true creative diversity, use the creative intent with be-creative skill\n`);

      const basePath = args.output.replace(/\.[^.]+$/, "");
      const promises: Promise<string>[] = [];
      for (let i = 1; i <= n; i++) {
        const varOutput = `${basePath}-v${i}.png`;
        console.log(`Variation ${i}/${n}: ${varOutput}`);

        if (args.model === "flux") {
          promises.push(generateWithFlux(finalPrompt, args.size as ReplicateSize, varOutput));
        } else if (args.model === "nano-banana") {
          promises.push(generateWithNanoBanana(finalPrompt, args.size as ReplicateSize, varOutput));
        } else if (args.model === "nano-banana-pro") {
          promises.push(
            generateWithNanoBananaPro(
              finalPrompt,
              args.size as GeminiSize,
              args.aspectRatio!,
              varOutput,
              args.referenceImages
            )
          );
        }
      }

      const actualPaths = await Promise.all(promises);
      const finished: string[] = [];
      for (const path of actualPaths) finished.push(await postProcess(path, args));
      console.log(`\n✅ Generated ${n} variations`);
      console.log(`   Files: ${finished.join(", ")}`);
      return;
    }
    let actualOutput: string = args.output;
    if (args.model === "flux") {
      actualOutput = await generateWithFlux(finalPrompt, args.size as ReplicateSize, args.output);
    } else if (args.model === "nano-banana") {
      actualOutput = await generateWithNanoBanana(finalPrompt, args.size as ReplicateSize, args.output);
    } else if (args.model === "nano-banana-pro") {
      actualOutput = await generateWithNanoBananaPro(
        finalPrompt,
        args.size as GeminiSize,
        args.aspectRatio!,
        args.output,
        args.referenceImages
      );
    }

    await postProcess(actualOutput, args);
  } catch (error) {
    handleError(error);
  }
}

main();
