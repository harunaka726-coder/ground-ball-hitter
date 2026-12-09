import type { Specimen, SortMode, TextureTag } from "./types";
import { TEXTURE_TAGS } from "./types";

export function sortSpecimens(
  specimens: Specimen[],
  mode: SortMode,
  textureFilter: TextureTag | "all" = "all",
): Specimen[] {
  let list =
    textureFilter === "all"
      ? [...specimens]
      : specimens.filter((s) => s.texture === textureFilter);

  switch (mode) {
    case "hue":
      return list.sort((a, b) => {
        if (a.palette.hue !== b.palette.hue) {
          return a.palette.hue - b.palette.hue;
        }
        return a.palette.lightness - b.palette.lightness;
      });
    case "texture":
      return list.sort((a, b) => {
        const ai = TEXTURE_TAGS.indexOf(a.texture);
        const bi = TEXTURE_TAGS.indexOf(b.texture);
        if (ai !== bi) return ai - bi;
        return a.palette.hue - b.palette.hue;
      });
    case "newest":
    default:
      return list.sort(
        (a, b) =>
          new Date(b.collectedAt).getTime() - new Date(a.collectedAt).getTime(),
      );
  }
}
