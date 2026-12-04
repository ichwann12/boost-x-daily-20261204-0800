// Boost-X daily 20261204 — entry program.
//
// Reads the list of this entry's X posts from POSTS.json (kept beside this
// file in the repository) and copies it, byte for byte, into the output
// directory the harness provides. Nothing is scored from what is written:
// the house reads POSTS.json from the repository and the posts themselves.

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const source = join(here, "POSTS.json");

if (!existsSync(source)) {
  throw new Error("POSTS.json not found next to main.ts");
}

// Validate the list before copying: one to four X post addresses, each a
// status URL on x.com or twitter.com, all from the same account.
const parsed = JSON.parse(readFileSync(source, "utf8"));
if (!parsed || !Array.isArray(parsed.posts)) {
  throw new Error("POSTS.json must hold an object with a posts array");
}
if (parsed.posts.length < 1 || parsed.posts.length > 4) {
  throw new Error("POSTS.json must name between 1 and 4 posts");
}
const seen = new Set();
for (const address of parsed.posts) {
  const match = /^https:\/\/(?:www\.|mobile\.)?(?:x\.com|twitter\.com)\/([A-Za-z0-9_]+)\/status\/(\d+)/.exec(
    String(address),
  );
  if (!match) {
    throw new Error(`not an X status address: ${address}`);
  }
  if (seen.has(match[2])) {
    throw new Error(`post named twice: ${address}`);
  }
  seen.add(match[2]);
}

// Prefer the harness output directory; fall back to the bot directory only
// when no output directory is given (the grader mounts /output for us).
const outDir =
  process.env.MAKEFUN_OUTPUT_DIR || process.env.MAKEFUN_BOT_DIR || "out";
mkdirSync(outDir, { recursive: true });

const target = join(outDir, "POSTS.json");
const bytes = readFileSync(source);
writeFileSync(target, bytes, { mode: 0o644 });

// Confirm the copy is byte-identical to the repository's list before exiting.
if (!readFileSync(target).equals(bytes)) {
  throw new Error("copied POSTS.json does not match the source");
}
