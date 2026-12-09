"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { LocaleCode } from "./types";

export type MessageKey =
  | "appName"
  | "post"
  | "reset"
  | "help"
  | "privacy"
  | "contact"
  | "otherWorks"
  | "language"
  | "langAuto"
  | "langEn"
  | "langEs"
  | "langZh"
  | "langJa"
  | "sortNewest"
  | "sortTexture"
  | "sortHue"
  | "textureAll"
  | "like"
  | "unlike"
  | "save"
  | "unsave"
  | "share"
  | "copied"
  | "back"
  | "posts"
  | "liked"
  | "saved"
  | "location"
  | "memo"
  | "capturedAt"
  | "texture"
  | "palette"
  | "dominant"
  | "accent"
  | "optional"
  | "howToTitle"
  | "howTo1Title"
  | "howTo1Body"
  | "howTo2Title"
  | "howTo2Body"
  | "howTo3Title"
  | "howTo3Body"
  | "howTo4Title"
  | "howTo4Body"
  | "notFound"
  | "delete"
  | "filePick"
  | "gyro"
  | "shutter";

type Dict = Record<MessageKey, string>;

const EN: Dict = {
  appName: "Ground-ball Hitter",
  post: "Post",
  reset: "Reset",
  help: "How to use",
  privacy: "Privacy Policy",
  contact: "Contact",
  otherWorks: "Other works",
  language: "Language",
  langAuto: "Auto",
  langEn: "English",
  langEs: "Español",
  langZh: "中文",
  langJa: "日本語",
  sortNewest: "Newest",
  sortTexture: "Texture",
  sortHue: "Hue",
  textureAll: "All",
  like: "Like",
  unlike: "Unlike",
  save: "Save",
  unsave: "Unsave",
  share: "Share",
  copied: "Copied",
  back: "Back",
  posts: "Posts",
  liked: "Liked",
  saved: "Saved",
  location: "Location",
  memo: "Note",
  capturedAt: "Captured",
  texture: "Texture",
  palette: "Palette",
  dominant: "Dominant",
  accent: "Accent",
  optional: "Optional",
  howToTitle: "How to use",
  howTo1Title: "Collect",
  howTo1Body:
    "Tap the camera button. On a phone, hold the device level over the ground until LEVEL OK, then shoot. On desktop, pick a photo from your album (level check is skipped).",
  howTo2Title: "Browse",
  howTo2Body:
    "The feed is a seamless tile grid. Switch newest / texture / hue with the icons. Hover a tile to like, save, or share.",
  howTo3Title: "Details",
  howTo3Body:
    "Open a tile to see capture time, place, note, colors, and the author. You can add place and note when posting.",
  howTo4Title: "Your page",
  howTo4Body:
    "Open your avatar to see your posts, liked tiles, and saved tiles.",
  notFound: "Not found",
  delete: "Delete",
  filePick: "Album",
  gyro: "Gyro",
  shutter: "Shutter",
};

const JA: Dict = {
  ...EN,
  appName: "Ground-ball Hitter",
  post: "投稿",
  reset: "リセット",
  help: "使い方",
  privacy: "プライバシーポリシー",
  contact: "お問い合わせ",
  otherWorks: "他の作品",
  language: "言語",
  langAuto: "自動",
  sortNewest: "新着",
  sortTexture: "質感",
  sortHue: "色相",
  textureAll: "すべて",
  like: "いいね",
  unlike: "いいね解除",
  save: "保存",
  unsave: "保存解除",
  share: "シェア",
  copied: "コピーしました",
  back: "戻る",
  posts: "投稿",
  liked: "いいね",
  saved: "保存",
  location: "場所",
  memo: "メモ",
  capturedAt: "撮影日時",
  texture: "質感",
  palette: "パレット",
  dominant: "代表色",
  accent: "アクセント",
  optional: "任意",
  howToTitle: "使い方",
  howTo1Title: "採集する",
  howTo1Body:
    "カメラボタンをタップ。スマホでは地面に向けて水平（LEVEL OK）で撮影。PCやアルバムからはファイル選択（水平判定なし）。",
  howTo2Title: "眺める",
  howTo2Body:
    "隙間なしのタイルグリッド。新着／質感／色相は上部のアイコンで切替。ホバーでいいね・保存・シェア。",
  howTo3Title: "詳細",
  howTo3Body:
    "タイルを開くと撮影日時・場所・メモ・色・投稿者が見られます。投稿時に場所とメモを任意入力できます。",
  howTo4Title: "自分のページ",
  howTo4Body:
    "右上のアバターから、自分の投稿・いいね・保存を確認できます。",
  notFound: "見つかりません",
  delete: "削除",
  filePick: "アルバム",
  gyro: "ジャイロ",
  shutter: "シャッター",
};

const ES: Dict = {
  ...EN,
  help: "Cómo usar",
  privacy: "Política de privacidad",
  contact: "Contacto",
  otherWorks: "Otros trabajos",
  language: "Idioma",
  langAuto: "Auto",
  sortNewest: "Recientes",
  sortTexture: "Textura",
  sortHue: "Tono",
  textureAll: "Todo",
  like: "Me gusta",
  unlike: "Quitar me gusta",
  save: "Guardar",
  unsave: "Quitar",
  share: "Compartir",
  copied: "Copiado",
  back: "Volver",
  posts: "Publicaciones",
  liked: "Me gusta",
  saved: "Guardados",
  location: "Lugar",
  memo: "Nota",
  capturedAt: "Capturado",
  texture: "Textura",
  optional: "Opcional",
  howToTitle: "Cómo usar",
  howTo1Title: "Recoger",
  howTo1Body:
    "Toca la cámara. En el móvil, nivela el dispositivo sobre el suelo hasta LEVEL OK. En escritorio, elige una foto (sin nivel).",
  howTo2Title: "Explorar",
  howTo2Body:
    "Cuadrícula sin huecos. Cambia recientes / textura / tono con los iconos. Pasa el cursor para gustar, guardar o compartir.",
  howTo3Title: "Detalle",
  howTo3Body:
    "Abre una baldosa para ver fecha, lugar, nota, colores y autor. Puedes añadir lugar y nota al publicar.",
  howTo4Title: "Tu página",
  howTo4Body:
    "Abre tu avatar para ver publicaciones, me gusta y guardados.",
  notFound: "No encontrado",
  delete: "Eliminar",
  filePick: "Álbum",
  shutter: "Disparo",
};

const ZH: Dict = {
  ...EN,
  help: "使用方法",
  privacy: "隐私政策",
  contact: "联系",
  otherWorks: "其他作品",
  language: "语言",
  langAuto: "自动",
  sortNewest: "最新",
  sortTexture: "质感",
  sortHue: "色相",
  textureAll: "全部",
  like: "喜欢",
  unlike: "取消喜欢",
  save: "收藏",
  unsave: "取消收藏",
  share: "分享",
  copied: "已复制",
  back: "返回",
  posts: "帖子",
  liked: "喜欢",
  saved: "收藏",
  location: "地点",
  memo: "备注",
  capturedAt: "拍摄时间",
  texture: "质感",
  optional: "可选",
  howToTitle: "使用方法",
  howTo1Title: "采集",
  howTo1Body:
    "点击相机。手机上对准地面保持水平（LEVEL OK）再拍。电脑可从相册选图（跳过水平检测）。",
  howTo2Title: "浏览",
  howTo2Body:
    "无缝瓷砖网格。用图标切换最新／质感／色相。悬停可点赞、收藏、分享。",
  howTo3Title: "详情",
  howTo3Body:
    "打开瓷砖可查看拍摄时间、地点、备注、颜色与作者。发帖时可选填地点与备注。",
  howTo4Title: "我的页面",
  howTo4Body: "点头像查看自己的帖子、喜欢与收藏。",
  notFound: "未找到",
  delete: "删除",
  filePick: "相册",
  shutter: "快门",
};

const TABLES: Record<"en" | "es" | "zh" | "ja", Dict> = {
  en: EN,
  es: ES,
  zh: ZH,
  ja: JA,
};

const STORAGE_LOCALE = "gbh-locale";

function resolveLocale(pref: LocaleCode): keyof typeof TABLES {
  if (pref !== "auto") return pref;
  if (typeof navigator === "undefined") return "en";
  const lang = navigator.language.toLowerCase();
  if (lang.startsWith("ja")) return "ja";
  if (lang.startsWith("es")) return "es";
  if (lang.startsWith("zh")) return "zh";
  return "en";
}

interface I18nApi {
  pref: LocaleCode;
  setPref: (code: LocaleCode) => void;
  locale: keyof typeof TABLES;
  t: (key: MessageKey) => string;
}

const I18nContext = createContext<I18nApi | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [pref, setPrefState] = useState<LocaleCode>("auto");

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_LOCALE) as LocaleCode | null;
      if (raw && ["auto", "en", "es", "zh", "ja"].includes(raw)) {
        setPrefState(raw);
      }
    } catch {
      // ignore
    }
  }, []);

  const setPref = useCallback((code: LocaleCode) => {
    setPrefState(code);
    try {
      localStorage.setItem(STORAGE_LOCALE, code);
    } catch {
      // ignore
    }
  }, []);

  const locale = useMemo(() => resolveLocale(pref), [pref]);

  const t = useCallback(
    (key: MessageKey) => TABLES[locale][key] ?? EN[key] ?? key,
    [locale],
  );

  const value = useMemo(
    () => ({ pref, setPref, locale, t }),
    [pref, setPref, locale, t],
  );

  return (
    <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
  );
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n requires I18nProvider");
  return ctx;
}
