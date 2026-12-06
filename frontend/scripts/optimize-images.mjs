import { existsSync, readFileSync, readdirSync, statSync, unlinkSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = resolve(fileURLToPath(new URL(".", import.meta.url)), "../..");
const media = join(root, "backend/storage/app/public/uploads/media");
const home = join(media, "2026/10/home");
const catalog = join(media, "2026/11");
const limit = 400 * 1024;

// The old home assets were fashion photography; reuse this store's own sofa and
// furniture catalogue photos so existing URLs and media-library rows stay valid.
const replacements = {
  "hero-1": ["luxury-u-shaped-sofa-0.webp", 1600, 900],
  "hero-2": ["u-luxury-sofa-0.webp", 1600, 900],
  "hero-3": ["premium-royal-sofa-set-handmade-from-indian-teak-wood-0.webp", 1600, 900],
  "category-1": ["category-sofa-0.webp", 600, 800],
  "category-2": ["category-bed-0.webp", 600, 800],
  "category-3": ["category-wardrobe-0.webp", 600, 800],
  "feature-1": ["311-premium-5-seater-fabric-sofa-0.webp", 600, 800],
  "feature-2": ["category-dining-table-0.webp", 600, 800],
  "feature-3": ["luxury-royal-bed-0.webp", 600, 800],
  "image-text": ["modern-muda-corner-sofa-set-0.webp", 1400, 900],
  "promo": ["new-221-button-barfi-reign-sofa-0.webp", 1600, 900],
  "rich-text": ["5-seater-salman-sofa-1.webp", 1400, 900],
  "shop-look": ["l-sofa-creamy-design-1.webp", 1400, 900],
  "social-1": ["l-sofa-0.webp", 600, 1067],
  "social-2": ["premium-royal-bed-0.webp", 600, 1067],
  "social-3": ["luxury-modular-sofa-0.webp", 600, 1067],
  "social-4": ["royal-carved-bed-0.webp", 600, 1067],
  "social-5": ["6-seater-round-wooden-dining-set-0.webp", 600, 1067],
  "marquee-icon": ["category-sofa-0.webp", 120, 120],
};

async function webpAtMost(file, width, height) {
  const source = sharp(file).resize(width, height, { fit: "cover", position: "attention" });
  for (const quality of [82, 76, 70, 64, 58, 52, 46]) {
    const buffer = await source.clone().webp({ quality }).toBuffer();
    if (buffer.length <= limit) return buffer;
  }
  throw new Error(`Could not fit ${file} under ${limit} bytes`);
}


async function compressOversized() {
  const files = [];
  const walk = (dir) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const path = join(dir, entry.name);
      if (entry.isDirectory()) walk(path);
      else if (statSync(path).size > limit) files.push(path);
    }
  };
  walk(media);

  for (const file of files) {
    const original = statSync(file).size;
    const isJpeg = file.toLowerCase().endsWith(".jpg");
    for (const quality of [82, 76, 70, 64, 58, 52, 46, 40]) {
      const image = sharp(file);
      const buffer = await (isJpeg
        ? image.jpeg({ quality, mozjpeg: true })
        : image.webp({ quality })
      ).toBuffer();
      if (buffer.length <= limit) {
        // Windows can refuse in-place writes on media files; keep a copy until
        // the replacement is on disk so a failed write cannot lose the image.
        const temp = `${file}.optimize.tmp`;
        writeFileSync(temp, buffer);
        try {
          unlinkSync(file);
          writeFileSync(file, buffer);
          unlinkSync(temp);
        } catch (error) {
          if (!existsSync(file)) writeFileSync(file, readFileSync(temp));
          throw error;
        }
        console.log(`${file}: ${Math.round(original / 1024)}KB -> ${Math.round(buffer.length / 1024)}KB (q${quality})`);
        break;
      }
      if (quality === 40) throw new Error(`Could not fit ${file} under ${limit} bytes`);
    }
  }
}

for (const [name, [source, width, height]] of Object.entries(replacements)) {
  const target = join(home, `${name}.webp`);
  const buffer = await webpAtMost(join(catalog, source), width, height);
  const original = statSync(target).size;
  writeFileSync(target, buffer);
  console.log(`${name}.webp: ${Math.round(original / 1024)}KB -> ${Math.round(buffer.length / 1024)}KB`);
}

await compressOversized();

const remaining = [];
const walk = (dir) => {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) walk(path);
    else if (statSync(path).size > limit) remaining.push(path);
  }
};
walk(media);
if (remaining.length) throw new Error(`Still oversized: ${remaining.join(", ")}`);
console.log("All media files are at or below 400KB.");
