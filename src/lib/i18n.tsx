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
import type { LocaleCode, TextureTag } from "./types";

export type MessageKey =
  | "appName"
  | "post"
  | "reset"
  | "help"
  | "privacy"
  | "terms"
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
  | "txAsphalt"
  | "txTile"
  | "txSoil"
  | "txPlant"
  | "txWater"
  | "txOther"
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
  | "shutter"
  | "follow"
  | "unfollow"
  | "following"
  | "followers"
  | "comments"
  | "addComment"
  | "hidePost"
  | "blockUser"
  | "unblockUser"
  | "report"
  | "more"
  | "date"
  | "time"
  | "send"
  | "reported"
  | "blocked"
  | "hidden"
  | "unhide"
  | "hiddenPosts"
  | "blockedAccounts"
  | "hueRange"
  | "fileTooLarge"
  | "dailyLimitReached"
  | "saveFailed"
  | "editProfile"
  | "displayName"
  | "handle"
  | "handleInvalid"
  | "handleTaken"
  | "changeAvatar"
  | "removeAvatar"
  | "saveChanges"
  | "deleteAccount"
  | "confirmDeleteAccount"
  | "confirmDeleteAccountBody"
  | "datePlaceholder"
  | "timePlaceholder"
  | "cancel"
  | "confirmDeletePost"
  | "confirmDeleteComment"
  | "signIn"
  | "signOut"
  | "continueGoogle"
  | "continueApple"
  | "continueEmail"
  | "emailPlaceholder"
  | "emailSent"
  | "agreePrefix"
  | "agreeSuffix";

type Dict = Record<MessageKey, string>;

const EN: Dict = {
  appName: "Ground-ball Hitter",
  post: "Post",
  reset: "Reset",
  help: "How to use",
  privacy: "Privacy Policy",
  terms: "Terms of Use",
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
  txAsphalt: "Asphalt",
  txTile: "Tile / Brick",
  txSoil: "Soil / Gravel",
  txPlant: "Plant / Leaves",
  txWater: "Water / Ice",
  txOther: "Other",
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
    "Tap the camera. On a phone, level over the ground until LEVEL OK. From album, level check is skipped. You can add place, note, and optional date/time.",
  howTo2Title: "Browse",
  howTo2Body:
    "Combine newest / texture / hue icons. Drag tiles to rearrange. Reset restores default newest order.",
  howTo3Title: "Details",
  howTo3Body:
    "Open a tile for capture time, place, note, colors, comments. Hide a post or block an account from the menu.",
  howTo4Title: "Your page",
  howTo4Body:
    "Open your avatar for posts, liked, and saved. Follow others from their profile.",
  notFound: "Not found",
  delete: "Delete",
  filePick: "Album",
  gyro: "Gyro",
  shutter: "Shutter",
  follow: "Follow",
  unfollow: "Unfollow",
  following: "Following",
  followers: "Followers",
  comments: "Comments",
  addComment: "Add a comment",
  hidePost: "Hide post",
  blockUser: "Block account",
  unblockUser: "Unblock",
  report: "Report",
  more: "More",
  date: "Date",
  time: "Time",
  send: "Send",
  reported: "Reported",
  blocked: "Blocked",
  hidden: "Hidden",
  unhide: "Unhide",
  hiddenPosts: "Hidden posts",
  blockedAccounts: "Blocked accounts",
  hueRange: "Hue range",
  fileTooLarge: "Image must be 5 MB or smaller.",
  dailyLimitReached: "Daily post limit reached (20/day).",
  saveFailed: "Could not save. Please try again.",
  editProfile: "Edit profile",
  displayName: "Display name",
  handle: "Handle",
  handleInvalid: "Use 3–24 lowercase letters, numbers, or _.",
  handleTaken: "That handle is already taken.",
  changeAvatar: "Change photo",
  removeAvatar: "Remove photo",
  saveChanges: "Save",
  deleteAccount: "Delete account",
  confirmDeleteAccount: "Delete your account?",
  confirmDeleteAccountBody:
    "All of your posts, comments, likes, and profile data will be permanently deleted.",
  datePlaceholder: "YYYY-MM-DD",
  timePlaceholder: "HH:MM",
  cancel: "Cancel",
  confirmDeletePost: "Delete this post?",
  confirmDeleteComment: "Delete this comment?",
  signIn: "Sign in",
  signOut: "Sign out",
  continueGoogle: "Continue with Google",
  continueApple: "Continue with Apple",
  continueEmail: "Continue with Email",
  emailPlaceholder: "name@example.com",
  emailSent: "Check your email for a sign-in link.",
  agreePrefix: "By continuing, you agree to the",
  agreeSuffix: ".",
};

const JA: Dict = {
  ...EN,
  help: "使い方",
  privacy: "プライバシーポリシー",
  terms: "利用規約",
  contact: "お問い合わせ",
  otherWorks: "他の作品",
  language: "言語",
  langAuto: "自動",
  sortNewest: "新着",
  sortTexture: "質感",
  sortHue: "色相",
  textureAll: "すべて",
  txAsphalt: "アスファルト",
  txTile: "タイル・レンガ",
  txSoil: "土・砂利",
  txPlant: "植物・落ち葉",
  txWater: "水・氷",
  txOther: "その他",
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
  optional: "任意",
  howToTitle: "使い方",
  howTo1Title: "採集する",
  howTo1Body:
    "カメラで水平撮影、またはアルバムから追加（水平なし）。場所・メモ・日時は任意。",
  howTo2Title: "眺める",
  howTo2Body:
    "新着／質感／色相は組み合わせ可。タイルをドラッグして並べ替え。リセットで新着順に戻る。",
  howTo3Title: "詳細",
  howTo3Body:
    "詳細で日時・場所・メモ・コメントを表示。メニューから非表示・ブロック・通報。",
  howTo4Title: "自分のページ",
  howTo4Body: "アバターから投稿・いいね・保存。他ユーザーはフォロー可。",
  notFound: "見つかりません",
  delete: "削除",
  filePick: "アルバム",
  shutter: "シャッター",
  follow: "フォロー",
  unfollow: "フォロー解除",
  following: "フォロー中",
  followers: "フォロワー",
  comments: "コメント",
  addComment: "コメントを追加",
  hidePost: "投稿を非表示",
  blockUser: "アカウントをブロック",
  unblockUser: "ブロック解除",
  report: "通報",
  more: "その他",
  date: "日付",
  time: "時刻",
  send: "送信",
  reported: "通報しました",
  blocked: "ブロックしました",
  hidden: "非表示にしました",
  unhide: "非表示解除",
  hiddenPosts: "非表示の投稿",
  blockedAccounts: "ブロック中",
  hueRange: "色相範囲",
  fileTooLarge: "画像は5MB以下にしてください。",
  dailyLimitReached: "本日の投稿上限（20件）に達しました。",
  saveFailed: "保存できませんでした。もう一度お試しください。",
  editProfile: "プロフィール編集",
  displayName: "表示名",
  handle: "ハンドル",
  handleInvalid: "小文字英数字と _ で3〜24文字にしてください。",
  handleTaken: "このハンドルはすでに使われています。",
  changeAvatar: "写真を変更",
  removeAvatar: "写真を削除",
  saveChanges: "保存",
  deleteAccount: "アカウントを削除",
  confirmDeleteAccount: "アカウントを削除しますか？",
  confirmDeleteAccountBody:
    "投稿・コメント・いいね・プロフィールなどすべてのデータが完全に削除され、元に戻せません。",
  datePlaceholder: "YYYY-MM-DD",
  timePlaceholder: "HH:MM",
  cancel: "キャンセル",
  confirmDeletePost: "この投稿を削除しますか？",
  confirmDeleteComment: "このコメントを削除しますか？",
  signIn: "ログイン",
  signOut: "ログアウト",
  continueGoogle: "Google で続ける",
  continueApple: "Apple で続ける",
  continueEmail: "メールアドレスで続ける",
  emailPlaceholder: "name@example.com",
  emailSent: "ログインリンクをメールで送信しました。",
  agreePrefix: "続行すると、",
  agreeSuffix: "に同意したものとみなされます。",
};

const ES: Dict = {
  ...EN,
  help: "Cómo usar",
  privacy: "Política de privacidad",
  terms: "Términos",
  contact: "Contacto",
  otherWorks: "Otros trabajos",
  language: "Idioma",
  langAuto: "Auto",
  sortNewest: "Recientes",
  sortTexture: "Textura",
  sortHue: "Tono",
  textureAll: "Todo",
  txAsphalt: "Asfalto",
  txTile: "Baldosa / Ladrillo",
  txSoil: "Tierra / Grava",
  txPlant: "Planta / Hojas",
  txWater: "Agua / Hielo",
  txOther: "Otro",
  follow: "Seguir",
  unfollow: "Dejar de seguir",
  comments: "Comentarios",
  addComment: "Añadir comentario",
  hidePost: "Ocultar",
  blockUser: "Bloquear",
  report: "Denunciar",
  date: "Fecha",
  time: "Hora",
  send: "Enviar",
};

const ZH: Dict = {
  ...EN,
  help: "使用方法",
  privacy: "隐私政策",
  terms: "使用条款",
  contact: "联系",
  otherWorks: "其他作品",
  language: "语言",
  langAuto: "自动",
  sortNewest: "最新",
  sortTexture: "质感",
  sortHue: "色相",
  textureAll: "全部",
  txAsphalt: "沥青",
  txTile: "瓷砖 / 砖",
  txSoil: "泥土 / 碎石",
  txPlant: "植物 / 落叶",
  txWater: "水 / 冰",
  txOther: "其他",
  follow: "关注",
  unfollow: "取消关注",
  comments: "评论",
  addComment: "添加评论",
  hidePost: "隐藏帖子",
  blockUser: "拉黑账号",
  report: "举报",
  date: "日期",
  time: "时间",
  send: "发送",
};

const TABLES: Record<"en" | "es" | "zh" | "ja", Dict> = {
  en: EN,
  es: ES,
  zh: ZH,
  ja: JA,
};

const TEXTURE_KEYS: Record<TextureTag, MessageKey> = {
  アスファルト: "txAsphalt",
  "タイル・レンガ": "txTile",
  "土・砂利": "txSoil",
  "植物・落ち葉": "txPlant",
  "水・氷": "txWater",
  その他: "txOther",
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
  textureLabel: (tag: TextureTag) => string;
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

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  const t = useCallback(
    (key: MessageKey) => TABLES[locale][key] ?? EN[key] ?? key,
    [locale],
  );

  const textureLabel = useCallback(
    (tag: TextureTag) => t(TEXTURE_KEYS[tag]),
    [t],
  );

  const value = useMemo(
    () => ({ pref, setPref, locale, t, textureLabel }),
    [pref, setPref, locale, t, textureLabel],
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
