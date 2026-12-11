import { afterAll, beforeAll, expect, test } from "bun:test";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const verifier = fileURLToPath(new URL("../skills/documents/Tools/VerifySequence.swift", import.meta.url));
const onMac = test.skipIf(process.platform !== "darwin");
let workdir: string;
let binary: string;

function makePdf(...pages: string[]): string {
  const kids = pages.map((_, index) => `${4 + 2 * index} 0 R`).join(" ");
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    `<< /Type /Pages /Kids [${kids}] /Count ${pages.length} >>`,
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
    ...pages.flatMap((contents, index) => [
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 3 0 R >> >> /Contents ${5 + 2 * index} 0 R >>`,
      `<< /Length ${contents.length} >>\nstream\n${contents}\nendstream`,
    ]),
  ];
  let pdf = "%PDF-1.4\n";
  const offsets = [0];
  for (const [index, object] of objects.entries()) {
    offsets.push(pdf.length);
    pdf += `${index + 1} 0 obj\n${object}\nendobj\n`;
  }
  const xref = pdf.length;
  pdf += `xref\n0 ${offsets.length}\n0000000000 65535 f \n`;
  for (const offset of offsets.slice(1)) {
    pdf += `${String(offset).padStart(10, "0")} 00000 n \n`;
  }
  return pdf + `trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
}

beforeAll(() => {
  if (process.platform !== "darwin") return;
  workdir = mkdtempSync(join(tmpdir(), "documents-reading-order-"));
  binary = join(workdir, "verify-sequence");
  const compile = Bun.spawnSync([
    "swiftc", "-module-cache-path", join(workdir, "swift-cache"), verifier, "-o", binary,
  ]);
  if (compile.exitCode !== 0) throw new Error(compile.stderr.toString());
  const grid = [
    "50 610 m 560 610 l", "50 670 m 560 670 l", "50 730 m 560 730 l",
    "50 610 m 50 730 l", "305 610 m 305 730 l", "560 610 m 560 730 l",
  ];
  const text = [
    "BT /F1 15 Tf 145 697 Td (Alder) Tj ET",
    "BT /F1 15 Tf 405 697 Td (Birch) Tj ET",
    "BT /F1 15 Tf 145 637 Td (Cedar) Tj ET",
    "BT /F1 15 Tf 405 637 Td (Dogwood) Tj ET",
  ];
  writeFileSync(join(workdir, "grid.pdf"), makePdf([...grid, "S", ...text].join("\n")));
  writeFileSync(join(workdir, "partial.pdf"), makePdf(text[0], "0 0 50 50 re f"));
  writeFileSync(join(workdir, "two.pdf"), makePdf(text[0], text[1]));
  writeFileSync(join(workdir, "blank.pdf"), makePdf(""));
}, 60_000);

afterAll(() => {
  if (workdir) rmSync(workdir, { recursive: true, force: true });
});

function verify(reference: string, pdf = "grid.pdf") {
  const referencePath = join(workdir, "reference.txt");
  writeFileSync(referencePath, reference);
  return Bun.spawnSync([binary, referencePath, join(workdir, pdf)]);
}

onMac("accepts the native row-major sequence with whitespace differences", () => {
  const result = verify(" Alder   Birch\n\nCedar\tDogwood\n");
  expect(result.exitCode).toBe(0);
  expect(result.stdout.toString()).toContain("4 tokens");
});

onMac("rejects reordered and fused tokens and extra text in the reference", () => {
  for (const reference of ["Alder Cedar Birch Dogwood", "AlderBirch Cedar Dogwood", "Alder Birch Cedar Dogwood Elm"]) {
    const result = verify(reference);
    expect(result.exitCode).toBe(1);
    expect(result.stderr.toString()).toContain("Native");
  }
});

onMac("distinguishes invalid input and unavailable text from a sequence mismatch", () => {
  expect(verify(" \n").exitCode).toBe(2);
  expect(verify("Alder", "missing.pdf").exitCode).toBe(2);
  expect(verify("Alder", "blank.pdf").exitCode).toBe(2);
});

onMac("checks every page and reports unavailable text before mismatches", () => {
  expect(verify("Alder Birch", "two.pdf").exitCode).toBe(0);
  expect(verify("Alder Cedar", "two.pdf").exitCode).toBe(1);
  expect(verify("Alder", "two.pdf").exitCode).toBe(1);
  for (const reference of ["Alder", "Alder Birch", "Cedar"]) {
    const result = verify(reference, "partial.pdf");
    expect(result.exitCode).toBe(2);
    expect(result.stderr.toString()).toContain("page 2");
  }
});
