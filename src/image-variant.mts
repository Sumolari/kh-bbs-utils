export const STATIC_MEDIA_PATH = "/_next/static/media/";

const IMAGE_FILE = /\.(png|jpe?g|webp|avif)$/;

/** `/_next/static/media/aqua.1zx.png` at width 32 is `/_next/static/media/aqua.1zx.32w.png`. */
export function imageVariantPath(path: string, width: number) {
  return path.replace(IMAGE_FILE, `.${width}w.$1`);
}

export function isImageFile(path: string) {
  return IMAGE_FILE.test(path);
}
