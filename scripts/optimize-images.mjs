// Generates resized WebP variants of every photo in public/images for the static build.
// Output: public/images/_w/<width>/<name>.webp  (used by src/lib/image-loader.ts)
import { readdirSync, mkdirSync, existsSync, statSync } from "node:fs";
import { join, parse } from "node:path";
import sharp from "sharp";

const WIDTHS = [96, 384, 640, 1080, 1600, 2048];
const SRC = "public/images";
const files = readdirSync(SRC).filter((f) => /\.(jpe?g|png)$/i.test(f));
let made = 0;
for (const f of files) {
  const input = join(SRC, f);
  const meta = await sharp(input).metadata();
  for (const w of WIDTHS) {
    const dir = join(SRC, "_w", String(w));
    mkdirSync(dir, { recursive: true });
    const out = join(dir, `${parse(f).name}.webp`);
    if (existsSync(out) && statSync(out).mtimeMs > statSync(input).mtimeMs) continue;
    await sharp(input).resize({ width: Math.min(w, meta.width ?? w), withoutEnlargement: true }).webp({ quality: w <= 384 ? 72 : 76 }).toFile(out);
    made++;
  }
}
console.log(`optimize-images: ${files.length} photos, ${made} variants written`);
