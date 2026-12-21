import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import sharp from "sharp";
import { imageVariantPath, isImageFile } from "../src/image-variant.mts";

const ROOT = join(import.meta.dirname, "..");
const MEDIA_DIRECTORY = join(ROOT, "out/_next/static/media");
const VARIANT_FILE = /\.\d+w\.\w+$/;

/** The widths that next/image puts in a srcset: images.imageSizes and images.deviceSizes. */
async function srcSetWidths() {
  const manifest = JSON.parse(
    await readFile(join(ROOT, ".next/images-manifest.json"), "utf8"),
  ) as { images: { imageSizes: number[]; deviceSizes: number[] } };
  return [...manifest.images.imageSizes, ...manifest.images.deviceSizes];
}

async function writeVariants(file: string, widths: number[]) {
  await Promise.all(
    widths.map((width) =>
      sharp(join(MEDIA_DIRECTORY, file))
        .resize({ width, withoutEnlargement: true })
        .toFile(join(MEDIA_DIRECTORY, imageVariantPath(file, width))),
    ),
  );
}

const widths = await srcSetWidths();
const images = (await readdir(MEDIA_DIRECTORY)).filter(
  (file) => isImageFile(file) && !VARIANT_FILE.test(file),
);
await Promise.all(images.map((file) => writeVariants(file, widths)));
console.log(`Wrote ${widths.length} widths of ${images.length} images.`);
