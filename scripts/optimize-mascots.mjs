import { access, mkdir, readdir, rename, rm, stat } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

/**
 * Mascot pipeline.
 *
 * The source art is exported as 1024² SVGs that actually embed two full-size
 * PNGs (artwork + alpha mask) behind filters — a single expression can weigh
 * 14 MB. That is far too heavy to ship, and the artwork is raster, so it can
 * never be recolored like an icon.
 *
 * This turns each source into a trimmed, ~512px WebP in `public/mascots/`,
 * named by its slug so components can address it by expression. Sources live in
 * `design/mascots/` (outside `public/`) so the build never copies them.
 *
 * Run: npm run mascots
 */

const SOURCE_DIR = "design/mascots";
const OUTPUT_DIR = "public/mascots";
/** Long edge of the exported image. Cards show these at ≤200px. */
const MAX_EDGE = 512;

/** "ANGRY SMUG.svg" → "angry-smug"; "LET'S GO - HAPPY.svg" → "lets-go-happy". */
function slugify(filename) {
  return filename
    .replace(/\.svg$/i, "")
    .replace(/[’']/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

async function main() {
  await mkdir(OUTPUT_DIR, { recursive: true });
  const files = (await readdir(SOURCE_DIR)).filter((file) =>
    file.toLowerCase().endsWith(".svg"),
  );

  let before = 0;
  let after = 0;
  const failed = [];
  const kept = [];

  for (const file of files) {
    const source = path.join(SOURCE_DIR, file);
    const target = path.join(OUTPUT_DIR, `${slugify(file)}.webp`);
    const sourceSize = (await stat(source)).size;
    // Write beside the target and rename on success: a failed conversion must
    // never truncate a WebP that is already published.
    const staged = `${target}.tmp`;

    try {
      const image = sharp(source, { density: 96 })
        // The poses sit inside a square canvas with a lot of transparent margin;
        // trimming lets the sidebar show the character, not the padding.
        .trim({ threshold: 12 })
        .resize({
          width: MAX_EDGE,
          height: MAX_EDGE,
          fit: "inside",
          withoutEnlargement: true,
        });

      const info = await image
        .webp({ quality: 88, alphaQuality: 92, effort: 5 })
        .toFile(staged);

      await rename(staged, target);
      before += sourceSize;
      after += info.size;
      console.log(
        `${slugify(file).padEnd(20)} ${String(Math.round(sourceSize / 1024)).padStart(6)} KB → ${String(
          Math.round(info.size / 1024),
        ).padStart(4)} KB  ${info.width}×${info.height}`,
      );
    } catch (error) {
      await rm(staged, { force: true });
      // librsvg refuses a base64 attribute over libxml2's ~10 MB limit, which
      // the largest exports exceed. If a previous browser pass already produced
      // this expression, keep it and move on — the pipeline stays runnable.
      const published = await access(target).then(
        () => true,
        () => false,
      );
      const entry = { file, reason: String(error.message ?? error) };
      if (published) kept.push(entry);
      else failed.push(entry);
    }
  }

  for (const { file } of kept) {
    console.log(
      `${slugify(file).padEnd(20)}   kept existing WebP (source too big for librsvg)`,
    );
  }
  for (const { file, reason } of failed) {
    console.warn(`! ${file}: ${reason.split("\n")[0]}`);
  }

  console.log(
    `\n${files.length - failed.length}/${files.length} expressions · ${(
      before / 1048576
    ).toFixed(1)} MB → ${(after / 1024).toFixed(0)} KB`,
  );
  if (failed.length > 0) {
    console.log(
      `${failed.length} file(s) need the browser fallback (see design/mascots/README.md).`,
    );
    process.exitCode = 1;
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
