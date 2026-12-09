export type TextureTag =
  | "アスファルト"
  | "タイル・レンガ"
  | "土・砂利"
  | "植物・落ち葉"
  | "水・氷"
  | "その他";

/** Stable IDs (Japanese keys). UI labels come from i18n. */
export const TEXTURE_TAGS: TextureTag[] = [
  "アスファルト",
  "タイル・レンガ",
  "土・砂利",
  "植物・落ち葉",
  "水・氷",
  "その他",
];

export type SortMode = "hue" | "texture" | "newest";

export type LocaleCode = "auto" | "en" | "es" | "zh" | "ja";

export interface ColorPalette {
  dominant: string;
  accent: string;
  hue: number;
  lightness: number;
}

export interface Author {
  id: string;
  handle: string;
  name: string;
  avatarColor: string;
  avatarUrl?: string;
  bio?: string;
}

export interface Comment {
  id: string;
  authorId: string;
  author: Author;
  text: string;
  createdAt: string;
}

export interface Specimen {
  id: string;
  imageDataUrl: string;
  texture: TextureTag;
  palette: ColorPalette;
  /** ISO datetime — when collected / photographed */
  collectedAt: string;
  location?: string;
  memo?: string;
  authorId: string;
  author: Author;
  liked: boolean;
  saved: boolean;
  likeCount: number;
  comments: Comment[];
  /** Local sample specimens (not stored in the database) */
  isSeed?: boolean;
}

export interface CaptureDraft {
  imageDataUrl: string;
  texture: TextureTag;
  palette: ColorPalette;
  location?: string;
  memo?: string;
  collectedAt?: string;
}

export interface UserPrefs {
  followingIds: string[];
  blockedAuthorIds: string[];
  hiddenPostIds: string[];
  /** Manual puzzle order; null = use sort modes */
  customOrder: string[] | null;
}
