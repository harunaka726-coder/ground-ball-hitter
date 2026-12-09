export type TextureTag =
  | "アスファルト"
  | "タイル・レンガ"
  | "土・砂利"
  | "植物・落ち葉"
  | "水・氷"
  | "その他";

/** 質感はプリセット。投稿者が撮影時に選択（自動抽出ではない） */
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
  /** 0–360 */
  hue: number;
  /** 0–100 */
  lightness: number;
}

export interface Author {
  id: string;
  handle: string;
  name: string;
  /** CSS color for avatar fallback */
  avatarColor: string;
  bio?: string;
}

export interface Specimen {
  id: string;
  imageDataUrl: string;
  texture: TextureTag;
  palette: ColorPalette;
  /** ISO datetime — when collected / photographed */
  collectedAt: string;
  /** Optional place label */
  location?: string;
  /** Optional author note */
  memo?: string;
  authorId: string;
  liked: boolean;
  saved: boolean;
  likeCount: number;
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
