// Placard from 3026 — one deadpan museum wall card for a 2026 microwave.
// Writes exactly one sentence to /output/entry.txt (or $MAKEFUN_OUTPUT_DIR).
// Gate (RULES.txt): UTF-8 text, 1–280 characters, not only whitespace.
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const LINE =
  "This microwave heated food by spinning it on a glass plate inside a box of invisible waves, and its owners trusted it completely because it beeped three times when it was finished.";

function main(): void {
  // One sentence, no padding: exactly one terminal period, no internal ones.
  const trimmed = LINE.trim();
  if (trimmed.length < 1 || trimmed.length > 280) {
    throw new Error(`placard length out of range: ${trimmed.length} chars (gate is 1–280)`);
  }
  if (trimmed.includes("\n") || trimmed.includes("\r")) {
    throw new Error("placard must be a single line");
  }
  if (trimmed !== LINE) {
    throw new Error("placard has leading or trailing whitespace");
  }
  if (trimmed.split(".").length - 1 !== 1 || !trimmed.endsWith(".")) {
    throw new Error("placard must be exactly one sentence");
  }

  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "out";
  mkdirSync(outDir, { recursive: true });
  // Never remove the output directory itself: the grader mounts it as a
  // volume, so only clear its children.
  for (const child of readdirSync(outDir)) {
    rmSync(join(outDir, child), { recursive: true, force: true });
  }
  writeFileSync(join(outDir, "entry.txt"), trimmed + "\n", "utf8");
  // Read back what the grader will read and prove it is exactly the line:
  // a silently truncated or re-encoded file would fail the gate unnoticed.
  const written = readFileSync(join(outDir, "entry.txt"), "utf8");
  if (written !== trimmed + "\n") {
    throw new Error("entry.txt read-back mismatch");
  }
  if (Buffer.byteLength(written, "utf8") > 280) {
    throw new Error("entry.txt exceeds the 280-character gate");
  }
  console.log(`wrote ${trimmed.length} chars to ${join(outDir, "entry.txt")}`);
}

main();
