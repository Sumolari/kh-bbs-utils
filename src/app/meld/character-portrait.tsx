import Image, { type StaticImageData } from "next/image";
import type { CharacterId } from "@/data/types";
import aquaPortrait from "./characters/aqua.png";
import terraPortrait from "./characters/terra.png";
import ventusPortrait from "./characters/ventus.png";

// In-game portraits from Kingdom Hearts Birth by Sleep (© Square Enix, Disney), from khwiki.com "<Name> Sprite KHBBS.png".
const CHARACTER_PORTRAITS: Record<CharacterId, StaticImageData> = {
  aqua: aquaPortrait,
  terra: terraPortrait,
  ventus: ventusPortrait,
};

/** Decorative: the text next to it must give the character name. */
export function CharacterPortrait({
  character,
  className,
  size,
}: {
  character: CharacterId;
  className?: string;
  size: number;
}) {
  return (
    <Image
      src={CHARACTER_PORTRAITS[character]}
      alt=""
      className={className}
      sizes={`${size}px`}
    />
  );
}
