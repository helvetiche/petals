// CI guard: the inline pre-paint theme script in index.html is pinned by hash
// in vercel.json + netlify.toml CSP. If the script changes without updating
// both, prod serves a broken theme (or blocked script). Fails CI on drift.
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const html = readFileSync(path.join(root, "index.html"), "utf8");

// First inline <script> without src = pre-paint theme script.
const match = html.match(/<script>([\s\S]*?)<\/script>/);
if (!match) {
  console.error("check-csp-hash: no inline <script> found in index.html");
  process.exit(1);
}
const hash = createHash("sha256").update(match[1], "utf8").digest("base64");
const expected = `'sha256-${hash}'`;

const vercel = readFileSync(path.join(root, "vercel.json"), "utf8");
const netlify = readFileSync(path.join(root, "netlify.toml"), "utf8");

let ok = true;
for (const [name, content] of [
  ["vercel.json", vercel],
  ["netlify.toml", netlify],
]) {
  if (!content.includes(expected)) {
    console.error(
      `check-csp-hash: ${name} CSP hash mismatch.\nExpected script-src to contain ${expected}\nUpdate both vercel.json and netlify.toml with the new hash.`,
    );
    ok = false;
  }
}
if (!ok) process.exit(1);
console.log(`check-csp-hash: OK ${expected}`);
