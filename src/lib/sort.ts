import type { SortMode, Specimen, TextureTag } from "./types";
import { TEXTURE_TAGS } from "./types";

export function filterAndSortSpecimens(
  specimens: Specimen[],
  modes: SortMode[],
  textures: TextureTag[],
  opts: {
    hiddenPostIds: string[];
    blockedAuthorIds: string[];
    customOrder: string[] | null;
    hueRange?: [number, number];
  },
): Specimen[] {
  const hidden = new Set(opts.hiddenPostIds);
  const blocked = new Set(opts.blockedAuthorIds);
  const modeSet = new Set(modes);

  let list = specimens.filter(
    (s) => !hidden.has(s.id) && !blocked.has(s.authorId),
  );

  if (textures.length > 0) {
    const allow = new Set(textures);
    list = list.filter((s) => allow.has(s.texture));
  }

  if (opts.hueRange) {
    const [minH, maxH] = opts.hueRange;
    if (minH > 0 || maxH < 360) {
      list = list.filter(
        (s) => s.palette.hue >= minH && s.palette.hue <= maxH,
      );
    }
  }

  if (opts.customOrder && opts.customOrder.length > 0) {
    const rank = new Map(opts.customOrder.map((id, i) => [id, i]));
    return [...list].sort((a, b) => {
      const ai = rank.has(a.id)
        ? (rank.get(a.id) as number)
        : Number.MAX_SAFE_INTEGER;
      const bi = rank.has(b.id)
        ? (rank.get(b.id) as number)
        : Number.MAX_SAFE_INTEGER;
      if (ai !== bi) return ai - bi;
      return (
        new Date(b.collectedAt).getTime() - new Date(a.collectedAt).getTime()
      );
    });
  }

  const byNewest = (a: Specimen, b: Specimen) =>
    new Date(b.collectedAt).getTime() - new Date(a.collectedAt).getTime();
  const byHue = (a: Specimen, b: Specimen) => {
    if (a.palette.hue !== b.palette.hue) return a.palette.hue - b.palette.hue;
    return a.palette.lightness - b.palette.lightness;
  };
  const byTexture = (a: Specimen, b: Specimen) => {
    const ai = TEXTURE_TAGS.indexOf(a.texture);
    const bi = TEXTURE_TAGS.indexOf(b.texture);
    if (ai !== bi) return ai - bi;
    return byHue(a, b);
  };

  const wantHue = modeSet.has("hue");
  const wantNewest = modeSet.has("newest") || modes.length === 0;
  const wantTextureSort =
    modeSet.has("texture") && !wantHue && !modeSet.has("newest");

  return [...list].sort((a, b) => {
    if (wantHue && wantNewest) {
      const h = byHue(a, b);
      return h !== 0 ? h : byNewest(a, b);
    }
    if (wantHue) return byHue(a, b);
    if (wantTextureSort) return byTexture(a, b);
    return byNewest(a, b);
  });
}

export function sortSpecimens(
  specimens: Specimen[],
  mode: SortMode,
  textureFilter: TextureTag | "all" = "all",
): Specimen[] {
  return filterAndSortSpecimens(
    specimens,
    [mode === "texture" ? "newest" : mode],
    textureFilter === "all" ? [] : [textureFilter],
    { hiddenPostIds: [], blockedAuthorIds: [], customOrder: null },
  );
}
