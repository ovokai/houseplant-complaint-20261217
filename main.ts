// Houseplant's One-Line Complaint: Comedy Sprint
// Zero-dependency entry: writes one short funny line to entry.txt.

import { chmodSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// Step 1: compose the line — the text a houseplant sends after a week
// without water. Voice: brittle dignity curdling into quiet menace.
// The joke grows out of the neglect itself: a dried-out plant is
// literally on its way to becoming potpourri, and it knows it.
const line =
  "Day 7 unwatered: I'm potpourri with a grudge now — water me, or I'll scent this whole apartment with revenge.";

// Step 2: sanity-check the gate before writing anything: the scorer
// wants UTF-8 text of 1 to 160 characters, and the brief wants a
// single message, so the line must be one line and safely in range.
if (line.length < 1 || line.length > 160 || line.includes("\n")) {
  throw new Error(`line fails gate: ${line.length} chars`);
}
console.log(`step 2 ok: line is ${line.length} chars, single line`);

// Step 3: resolve where the grader expects the output. MAKEFUN_OUTPUT_DIR
// wins when set; otherwise the conventional /output mount is used.
const preferredDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
console.log(`step 3 ok: preferred output dir is ${preferredDir}`);

// Step 4: write entry.txt into the preferred dir, creating it
// recursively if needed. The output directory itself is never deleted
// or chmodded — only the file we create gets its mode set.
function writeEntry(dir: string): string {
  mkdirSync(dir, { recursive: true });
  const file = join(dir, "entry.txt");
  writeFileSync(file, line + "\n", "utf8");
  chmodSync(file, 0o644);
  return file;
}

let writtenTo: string;
try {
  writtenTo = writeEntry(preferredDir);
} catch {
  // Step 5: if the preferred dir is not writable (local runs outside
  // the grader sandbox), fall back to a local output folder instead
  // of crashing, so the entry still produces its line somewhere sane.
  const fallbackDir = join(process.cwd(), "output");
  console.log(`step 5: ${preferredDir} not writable, falling back to ${fallbackDir}`);
  writtenTo = writeEntry(fallbackDir);
}
console.log(`step 4 ok: wrote ${writtenTo}`);

// Step 6: read the file back and verify it holds exactly the line plus
// a trailing newline — no truncation, no encoding surprises. A mismatch
// means the write went wrong and the run should fail loudly, not hand
// the judge a mangled text.
const readBack = readFileSync(writtenTo, "utf8");
if (readBack !== line + "\n") {
  throw new Error(`read-back mismatch in ${writtenTo}`);
}
console.log("step 6 ok: read-back matches the line exactly");

// Step 7: echo the line itself to stdout so a human running the entry
// sees exactly what the judge will read.
console.log(line);
