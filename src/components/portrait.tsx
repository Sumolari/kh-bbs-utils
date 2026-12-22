import type { PortraitImage } from "../lib/names";
import styles from "./portrait.module.css";

/**
 * A character portrait: AVIF, else WebP, else PNG, for the formats that the browser can show.
 * Decorative: the text next to it must give the character name.
 */
export function Portrait(props: { image: PortraitImage; class: string }) {
  const { image } = props;
  return (
    <picture class={styles.picture}>
      <source type="image/avif" srcset={image.avifSrcset} />
      <source type="image/webp" srcset={image.webpSrcset} />
      <img
        src={image.src}
        srcset={image.srcset}
        width={image.width}
        height={image.height}
        alt=""
        class={props.class}
        decoding="async"
      />
    </picture>
  );
}
