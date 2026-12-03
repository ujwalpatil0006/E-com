import { readdir, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const sharp = require("sharp");

/**
 * Resamples every storefront image to a 4K long edge (3840 px) with Lanczos,
 * so the gallery zoom and large screens have pixels to spend. Only enlarges.
 */
const ROOT = path.join(process.cwd(), "public/images");
const LONG_EDGE = 3840;

async function* walk(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) yield* walk(full);
    else if (/\.(jpe?g|png|webp)$/i.test(entry.name)) yield full;
  }
}

let changed = 0;
let skipped = 0;

for await (const file of walk(ROOT)) {
  const before = await stat(file);
  const image = sharp(file, { failOn: "none" });
  const { width, height } = await image.metadata();
  const longEdge = Math.max(width ?? 0, height ?? 0);

  if (longEdge >= LONG_EDGE) {
    skipped += 1;
    continue;
  }

  const scale = LONG_EDGE / longEdge;
  const resized = await image
    .resize({
      width: Math.round((width ?? 0) * scale),
      height: Math.round((height ?? 0) * scale),
      kernel: "lanczos3",
      withoutEnlargement: false,
    })
    .sharpen({ sigma: 0.6 })
    .jpeg({ quality: 88, mozjpeg: true, chromaSubsampling: "4:4:4" })
    .toBuffer();

  await writeFile(file, resized);
  const after = await stat(file);
  changed += 1;
  console.log(
    `${path.relative(process.cwd(), file)}  ${width}x${height} → ${Math.round((width ?? 0) * scale)}x${Math.round((height ?? 0) * scale)}  ${(before.size / 1024).toFixed(0)}KB → ${(after.size / 1024).toFixed(0)}KB`,
  );
}

console.log(`\nResampled ${changed} images, ${skipped} already at 4K.`);
