// Resize generated hero art to the 4K webp the banner serves.
// Usage: node scripts/hero-banner.mjs <src> <dest> [outWidth]
import sharp from "sharp";

const [src, dest, width = "3840"] = process.argv.slice(2);
if (!src || !dest) {
  console.error("usage: node scripts/hero-banner.mjs <src> <dest> [outWidth]");
  process.exit(1);
}

const w = Number(width);
const img = sharp(src);
const meta = await img.metadata();
const h = Math.round((meta.height / meta.width) * w);

await sharp(src)
  .resize(w, h, { fit: "cover", kernel: "lanczos3" })
  .sharpen({ sigma: 0.6 })
  .webp({ quality: 82, effort: 5 })
  .toFile(dest);

console.log(`${src} (${meta.width}x${meta.height}) -> ${dest} (${w}x${h})`);
