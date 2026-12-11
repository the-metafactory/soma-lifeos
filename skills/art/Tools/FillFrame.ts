#!/usr/bin/env bun
/**
 * FillFrame — standalone optional square crop/reframe helper.
 * Invoke it explicitly when an image needs less empty space around its subject.
 * A subject wider or taller than the input's shorter side will be cropped.
 *
 * What it does:
 *   1. Loads the generated image
 *   2. Detects the subject bounding box (non-background pixels via fuzz match
 *      to corner samples — works on transparent PNGs and solid-color grounds)
 *   3. Crops around that bbox plus configurable safety padding (default 2%)
 *   4. Resizes back to the target square dimension so the subject now fills
 *      the frame edge-to-edge
 *   5. Reports margin metrics before/after so the workflow knows what shifted
 *
 * Usage:
 *   bun ${ART_SKILL_DIR}/Tools/FillFrame.ts <input.png> <output.png>
 *     [--target-size 1024]
 *     [--bg-color "#000000"|auto]   # color to treat as background; "auto" samples corners
 *     [--fuzz 8]                    # tolerance percentage for bg detection
 *     [--inset 2]                   # safety padding percentage around detected bbox
 *     [--max-margin 5]              # fail if any edge has more than N% empty after fill
 *     [--report-only]               # just print metrics, do not write
 *
 * Exit codes:
 *   0 — image was already full-frame, OR was successfully refilled
 *   1 — refill failed (bbox detection inconclusive, or post-fill margin still > max-margin)
 */

import { $ } from "bun";
import { existsSync, statSync } from "node:fs";
import { resolve } from "node:path";

interface Args {
  input: string;
  output: string;
  targetSize: number;
  bgColor: string; // hex or "auto"
  fuzz: number;
  inset: number;
  maxMargin: number;
  reportOnly: boolean;
}

function parseArgs(): Args {
  const argv = Bun.argv.slice(2);
  if (argv.length < 2) {
    console.error("usage: bun FillFrame.ts <input> <output> [--target-size N] [--bg-color HEX|auto] [--fuzz N] [--inset N] [--max-margin N] [--report-only]");
    process.exit(2);
  }
  const flag = (name: string, fallback: string): string => {
    const i = argv.indexOf(`--${name}`);
    return i >= 0 && argv[i + 1] ? argv[i + 1]! : fallback;
  };
  const has = (name: string): boolean => argv.includes(`--${name}`);
  return {
    input: resolve(argv[0]!),
    output: resolve(argv[1]!),
    targetSize: parseInt(flag("target-size", "1024"), 10),
    bgColor: flag("bg-color", "auto"),
    fuzz: parseInt(flag("fuzz", "8"), 10),
    inset: parseInt(flag("inset", "2"), 10),
    maxMargin: parseInt(flag("max-margin", "5"), 10),
    reportOnly: has("report-only"),
  };
}

async function detectBgColor(input: string): Promise<string> {
  const { w, h } = await getDimensions(input);
  const x = Math.min(10, Math.floor((w - 1) / 2));
  const y = Math.min(10, Math.floor((h - 1) / 2));
  const points = [`${x},${y}`, `${w - 1 - x},${y}`, `${x},${h - 1 - y}`, `${w - 1 - x},${h - 1 - y}`, `${Math.min(20, w - 1)},${Math.floor(h / 2)}`];
  const samples = await Promise.all(
    points.map(async (p) => {
      const out = await $`magick ${input} -format ${`%[pixel:p{${p}}]`} info:`.quiet().text();
      return out.trim();
    })
  );
  // Use the most frequent exact sample; ties keep the first corner encountered.
  const counts = new Map<string, number>();
  for (const s of samples) counts.set(s, (counts.get(s) ?? 0) + 1);
  const sorted = [...counts.entries()].sort((a, b) => b[1] - a[1]);
  return sorted[0]![0];
}

interface Geometry { width: number; height: number; offsetX: number; offsetY: number; }

export async function getBbox(input: string, bgColor: string, fuzzPct: number): Promise<Geometry> {
  // "%@" prints the trim bounding box ("WxH+X+Y") of the image it is given,
  // without trimming. It must run on the untrimmed, bordered image: after
  // -trim, "%@" measures the already-trimmed canvas and its offsets are no
  // longer original-image coordinates. The 1px border of bgColor makes the
  // corners read as background; fuzz tolerates near-bg pixels.
  const result = await $`magick ${input} -bordercolor ${bgColor} -border 1 -fuzz ${fuzzPct}% -format ${"%@"} info:`.quiet().text();
  const m = result.trim().match(/^(\d+)x(\d+)\+(\d+)\+(\d+)/);
  if (!m) throw new Error(`could not parse bbox from "${result}"`);
  return {
    width: parseInt(m[1]!, 10),
    height: parseInt(m[2]!, 10),
    offsetX: parseInt(m[3]!, 10) - 1, // subtract the +1 border we added
    offsetY: parseInt(m[4]!, 10) - 1,
  };
}

export async function getDimensions(input: string): Promise<{ w: number; h: number }> {
  const result = await $`magick ${input} -format ${"%w %h"} info:`.quiet().text();
  const [w, h] = result.trim().split(/\s+/).map((n) => parseInt(n!, 10));
  return { w: w!, h: h! };
}

export function marginPercents(bbox: Geometry, full: { w: number; h: number }) {
  return {
    top: (bbox.offsetY / full.h) * 100,
    bottom: ((full.h - (bbox.offsetY + bbox.height)) / full.h) * 100,
    left: (bbox.offsetX / full.w) * 100,
    right: ((full.w - (bbox.offsetX + bbox.width)) / full.w) * 100,
  };
}

export function squareCrop(bbox: Geometry, full: { w: number; h: number }, inset: number): Geometry {
  const insetPx = Math.round((Math.min(full.w, full.h) * inset) / 100);
  const cropX = Math.max(0, bbox.offsetX - insetPx);
  const cropY = Math.max(0, bbox.offsetY - insetPx);
  const cropW = Math.min(full.w - cropX, bbox.width + insetPx * 2);
  const cropH = Math.min(full.h - cropY, bbox.height + insetPx * 2);
  const sq = Math.min(Math.max(cropW, cropH), full.w, full.h);
  const sqX = Math.max(0, cropX - Math.floor((sq - cropW) / 2));
  const sqY = Math.max(0, cropY - Math.floor((sq - cropH) / 2));
  return { width: sq, height: sq, offsetX: Math.max(0, Math.min(sqX, full.w - sq)), offsetY: Math.max(0, Math.min(sqY, full.h - sq)) };
}

async function main() {
  const args = parseArgs();
  if (!existsSync(args.input)) {
    console.error(`input not found: ${args.input}`);
    process.exit(2);
  }
  const full = await getDimensions(args.input);
  const bgColor = args.bgColor === "auto" ? await detectBgColor(args.input) : args.bgColor;
  console.log(`📐 input: ${full.w}x${full.h}  bg-color: ${bgColor}  fuzz: ${args.fuzz}%`);

  let bbox: Geometry;
  try {
    bbox = await getBbox(args.input, bgColor, args.fuzz);
  } catch (e) {
    console.error(`❌ bbox detection failed: ${(e as Error).message}`);
    console.error(`   try a different --bg-color or larger --fuzz`);
    process.exit(1);
  }

  const before = marginPercents(bbox, full);
  console.log(`📏 before: bbox ${bbox.width}x${bbox.height}+${bbox.offsetX}+${bbox.offsetY}  margins T:${before.top.toFixed(1)}%  B:${before.bottom.toFixed(1)}%  L:${before.left.toFixed(1)}%  R:${before.right.toFixed(1)}%`);

  const maxMarginBefore = Math.max(before.top, before.bottom, before.left, before.right);
  if (maxMarginBefore <= args.maxMargin) {
    console.log(`✅ already full-frame (max margin ${maxMarginBefore.toFixed(1)}% ≤ ${args.maxMargin}%)`);
    if (!args.reportOnly && args.input !== args.output) {
      await $`cp ${args.input} ${args.output}`.quiet();
    }
    process.exit(0);
  }

  if (args.reportOnly) {
    console.log(`⚠️  margins exceed ${args.maxMargin}% threshold — refill needed`);
    process.exit(1);
  }

  const crop = squareCrop(bbox, full, args.inset);
  const geometry = `${crop.width}x${crop.height}+${crop.offsetX}+${crop.offsetY}`;
  console.log(`✂️  cropping to ${geometry} then resizing to ${args.targetSize}x${args.targetSize}`);

  await $`magick ${args.input} -crop ${geometry} +repage -resize ${`${args.targetSize}x${args.targetSize}`} ${args.output}`.quiet();

  // Re-measure on output
  const outFull = await getDimensions(args.output);
  const outBbox = await getBbox(args.output, bgColor, args.fuzz);
  const after = marginPercents(outBbox, outFull);
  console.log(`📏 after:  bbox ${outBbox.width}x${outBbox.height}+${outBbox.offsetX}+${outBbox.offsetY}  margins T:${after.top.toFixed(1)}%  B:${after.bottom.toFixed(1)}%  L:${after.left.toFixed(1)}%  R:${after.right.toFixed(1)}%`);

  const maxAfter = Math.max(after.top, after.bottom, after.left, after.right);
  if (maxAfter > args.maxMargin) {
    console.error(`❌ margins still exceed ${args.maxMargin}% after refill (max ${maxAfter.toFixed(1)}%)`);
    process.exit(1);
  }
  console.log(`✅ refilled to full frame (max margin ${maxAfter.toFixed(1)}% ≤ ${args.maxMargin}%)`);
  console.log(`   ${args.output} (${(statSync(args.output).size / 1024).toFixed(0)} KB)`);
}

if (import.meta.main) {
  main().catch((e) => {
    console.error(`❌ ${(e as Error).message}`);
    process.exit(1);
  });
}
