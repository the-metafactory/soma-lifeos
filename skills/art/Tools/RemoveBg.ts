#!/usr/bin/env bun
import { existsSync, realpathSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { homedir } from "node:os";

const [input, output, ...extra] = Bun.argv.slice(2);
if (!input || !output || extra.length || !output.endsWith(".png")) {
  console.error("Usage: bun RemoveBg.ts <input-image> <output.png>; source and output must differ.");
  process.exit(1);
}
if (!existsSync(input)) {
  console.error(`Source does not exist: ${input}`);
  process.exit(1);
}
const source = realpathSync(input);
const destination = existsSync(output) ? realpathSync(output) : resolve(realpathSync(dirname(output)), output.split("/").at(-1) || output);
if (source === destination) {
  console.error("Source and output must differ; background removal must preserve the original.");
  process.exit(1);
}
const binary = process.env.REMBG_BIN || resolve(homedir(), ".local/bin/rembg");
if (!existsSync(binary)) {
  console.error(`rembg not found at ${binary}; set REMBG_BIN`);
  process.exit(1);
}
const child = Bun.spawnSync([binary, "i", "-m", "birefnet-general", source, destination], { stdout: "inherit", stderr: "inherit" });
if (child.exitCode !== 0) process.exit(child.exitCode || 1);
const bytes = new Uint8Array(await Bun.file(destination).arrayBuffer());
const png = [137, 80, 78, 71, 13, 10, 26, 10];
if (!png.every((byte, index) => bytes[index] === byte)) {
  console.error(`Background remover did not produce PNG: ${destination}`);
  process.exit(1);
}
console.log(`Inspect every subject and the alpha channel before delivering: ${destination}`);
