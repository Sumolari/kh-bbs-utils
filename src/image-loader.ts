import type { ImageLoaderProps } from "next/image";
import {
  imageVariantPath,
  isImageFile,
  STATIC_MEDIA_PATH,
} from "./image-variant.mts";

// `pnpm build` writes a file for each width (scripts/image-variants.mts). `next dev` does not, so
// the development server sends the original file.
export default function imageLoader({ src, width }: ImageLoaderProps) {
  if (process.env.NODE_ENV === "development") return src;
  if (!src.startsWith(STATIC_MEDIA_PATH) || !isImageFile(src)) return src;
  return imageVariantPath(src, width);
}
