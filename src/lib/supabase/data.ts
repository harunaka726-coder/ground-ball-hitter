import { getSupabaseBrowserClient } from "./client";
import type {
  Author,
  CaptureDraft,
  Comment,
  Specimen,
  TextureTag,
} from "@/lib/types";

const BUCKET = "ground-images";
const PROFILE_FIELDS = "id,handle,name,avatar_color,avatar_url";
const POST_FIELDS_BASE = [
  "id",
  "author_id",
  "image_url",
  "texture",
  "dominant",
  "accent",
  "hue",
  "lightness",
  "collected_at",
  "location",
  "memo",
  `profiles!author_id(${PROFILE_FIELDS})`,
  "likes(user_id)",
  `comments(id,author_id,text,created_at,profiles!author_id(${PROFILE_FIELDS}))`,
];
const POST_SELECT_PUBLIC = POST_FIELDS_BASE.join(",");
const POST_SELECT_AUTH = [...POST_FIELDS_BASE, "saves(user_id)"].join(",");

interface ProfileRow {
  id: string;
  handle: string;
  name: string;
  avatar_color: string;
  avatar_url: string | null;
}

interface CommentRow {
  id: string;
  author_id: string;
  text: string;
  created_at: string;
  profiles: ProfileRow | null;
}

interface PostRow {
  id: string;
  author_id: string;
  image_url: string;
  texture: TextureTag;
  dominant: string;
  accent: string;
  hue: number;
  lightness: number;
  collected_at: string;
  location: string | null;
  memo: string | null;
  profiles: ProfileRow | null;
  likes: { user_id: string }[];
  saves: { user_id: string }[];
  comments: CommentRow[];
}

export interface FeedState {
  hidden: string[];
  blocked: string[];
  following: string[];
}

function client() {
  const sb = getSupabaseBrowserClient();
  if (!sb) throw new Error("Supabase is not configured");
  return sb;
}

function newUuid(): string {
  if (typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  const b = new Uint8Array(16);
  crypto.getRandomValues(b);
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  const h = [...b].map((x) => x.toString(16).padStart(2, "0")).join("");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

function profileToAuthor(p: ProfileRow | null, fallbackId: string): Author {
  if (!p) {
    return {
      id: fallbackId,
      handle: "unknown",
      name: "Unknown",
      avatarColor: "#5F6368",
    };
  }
  return {
    id: p.id,
    handle: p.handle,
    name: p.name,
    avatarColor: p.avatar_color,
    avatarUrl: p.avatar_url ?? undefined,
  };
}

function toComment(c: CommentRow): Comment {
  return {
    id: c.id,
    authorId: c.author_id,
    author: profileToAuthor(c.profiles, c.author_id),
    text: c.text,
    createdAt: c.created_at,
  };
}

function rowToSpecimen(row: PostRow, uid: string | null): Specimen {
  return {
    id: row.id,
    imageDataUrl: row.image_url,
    texture: row.texture,
    palette: {
      dominant: row.dominant,
      accent: row.accent,
      hue: row.hue,
      lightness: row.lightness,
    },
    collectedAt: row.collected_at,
    location: row.location ?? undefined,
    memo: row.memo ?? undefined,
    authorId: row.author_id,
    author: profileToAuthor(row.profiles, row.author_id),
    liked: uid ? (row.likes ?? []).some((l) => l.user_id === uid) : false,
    saved: uid ? (row.saves ?? []).some((s) => s.user_id === uid) : false,
    likeCount: (row.likes ?? []).length,
    comments: (row.comments ?? [])
      .map(toComment)
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt)),
  };
}

/** Returns null when Supabase is not configured (local-only mode). */
export async function fetchFeed(
  uid: string | null,
): Promise<{ posts: Specimen[]; state: FeedState } | null> {
  const sb = getSupabaseBrowserClient();
  if (!sb) return null;

  const { data, error } = await sb
    .from("posts")
    .select(uid ? POST_SELECT_AUTH : POST_SELECT_PUBLIC)
    .order("collected_at", { ascending: false })
    .limit(500);
  if (error) throw error;

  const posts = ((data ?? []) as unknown as PostRow[]).map((r) =>
    rowToSpecimen(r, uid),
  );
  const state: FeedState = { hidden: [], blocked: [], following: [] };

  if (uid) {
    const [hidden, blocks, follows] = await Promise.all([
      sb.from("hidden_posts").select("post_id").eq("user_id", uid),
      sb.from("blocks").select("blocked_id").eq("blocker_id", uid),
      sb.from("follows").select("following_id").eq("follower_id", uid),
    ]);
    if (hidden.error) throw hidden.error;
    if (blocks.error) throw blocks.error;
    if (follows.error) throw follows.error;
    state.hidden = (hidden.data ?? []).map((r: { post_id: string }) => r.post_id);
    state.blocked = (blocks.data ?? []).map(
      (r: { blocked_id: string }) => r.blocked_id,
    );
    state.following = (follows.data ?? []).map(
      (r: { following_id: string }) => r.following_id,
    );
  }

  return { posts, state };
}

export async function fetchProfileById(id: string): Promise<Author | null> {
  const sb = getSupabaseBrowserClient();
  if (!sb) return null;
  const { data, error } = await sb
    .from("profiles")
    .select(PROFILE_FIELDS)
    .eq("id", id)
    .maybeSingle();
  if (error) throw error;
  return data ? profileToAuthor(data as ProfileRow, id) : null;
}

export async function ensureProfile(user: {
  id: string;
  email?: string | null;
  user_metadata?: Record<string, unknown>;
}): Promise<Author | null> {
  const existing = await fetchProfileById(user.id);
  if (existing) return existing;

  const sb = getSupabaseBrowserClient();
  if (!sb) return null;

  const meta = user.user_metadata ?? {};
  const rawName =
    (typeof meta.full_name === "string" && meta.full_name) ||
    (typeof meta.name === "string" && meta.name) ||
    (user.email ? user.email.split("@")[0] : "User");
  const clean = rawName.toLowerCase().replace(/[^a-z0-9_]/g, "");
  const shortId = user.id.replace(/-/g, "");
  const handle =
    clean.length < 3
      ? `u_${shortId.slice(0, 8)}`
      : `${clean.slice(0, 16)}_${shortId.slice(0, 4)}`;
  const avatarUrl =
    typeof meta.avatar_url === "string" ? meta.avatar_url : null;

  const { error } = await sb.from("profiles").upsert(
    {
      id: user.id,
      handle,
      name: rawName || "User",
      avatar_url: avatarUrl,
    },
    { onConflict: "id", ignoreDuplicates: true },
  );
  if (error) throw error;
  return fetchProfileById(user.id);
}

export async function fetchProfileByHandle(
  handle: string,
): Promise<Author | null> {
  const sb = getSupabaseBrowserClient();
  if (!sb) return null;
  const { data, error } = await sb
    .from("profiles")
    .select(PROFILE_FIELDS)
    .eq("handle", handle)
    .maybeSingle();
  if (error) throw error;
  return data ? profileToAuthor(data as ProfileRow, (data as ProfileRow).id) : null;
}

export async function updateProfile(
  uid: string,
  patch: {
    name: string;
    handle: string;
    avatarColor: string;
    /** undefined = keep current, null = remove, data URL = upload new */
    avatarDataUrl?: string | null;
  },
): Promise<Author> {
  const sb = client();
  let avatarUrl: string | null | undefined = undefined;

  if (patch.avatarDataUrl === null) {
    avatarUrl = null;
  } else if (patch.avatarDataUrl?.startsWith("data:")) {
    const path = `${uid}/avatar-${Date.now()}.jpg`;
    const blob = await (await fetch(patch.avatarDataUrl)).blob();
    const up = await sb.storage
      .from(BUCKET)
      .upload(path, blob, { contentType: "image/jpeg", upsert: true });
    if (up.error) throw up.error;
    avatarUrl = sb.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
  }

  const updateRow: Record<string, unknown> = {
    name: patch.name.trim(),
    handle: patch.handle.trim().toLowerCase(),
    avatar_color: patch.avatarColor,
  };
  if (avatarUrl !== undefined) updateRow.avatar_url = avatarUrl;

  const { data, error } = await sb
    .from("profiles")
    .update(updateRow)
    .eq("id", uid)
    .select(PROFILE_FIELDS)
    .single();
  if (error) throw error;
  return profileToAuthor(data as unknown as ProfileRow, uid);
}

export async function createPost(
  draft: CaptureDraft,
  uid: string,
): Promise<Specimen> {
  const sb = client();
  const id = newUuid();
  const path = `${uid}/${id}.jpg`;

  const blob = await (await fetch(draft.imageDataUrl)).blob();
  const up = await sb.storage
    .from(BUCKET)
    .upload(path, blob, { contentType: "image/jpeg", upsert: false });
  if (up.error) throw up.error;

  const publicUrl = sb.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;

  const { data, error } = await sb
    .from("posts")
    .insert({
      id,
      author_id: uid,
      image_url: publicUrl,
      texture: draft.texture,
      dominant: draft.palette.dominant,
      accent: draft.palette.accent,
      hue: Math.round(draft.palette.hue),
      lightness: Math.round(draft.palette.lightness),
      collected_at: draft.collectedAt ?? new Date().toISOString(),
      location: draft.location?.trim() || null,
      memo: draft.memo?.trim() || null,
    })
    .select(POST_SELECT_AUTH)
    .single();

  if (error) {
    await sb.storage.from(BUCKET).remove([path]);
    throw error;
  }
  return rowToSpecimen(data as unknown as PostRow, uid);
}

export async function deletePost(id: string, uid: string): Promise<void> {
  const sb = client();
  const { error } = await sb.from("posts").delete().eq("id", id);
  if (error) throw error;
  await sb.storage.from(BUCKET).remove([`${uid}/${id}.jpg`]);
}

async function setJoin(
  table: "likes" | "saves",
  uid: string,
  postId: string,
  on: boolean,
): Promise<void> {
  const sb = client();
  if (on) {
    const { error } = await sb.from(table).upsert(
      { user_id: uid, post_id: postId },
      { onConflict: "user_id,post_id", ignoreDuplicates: true },
    );
    if (error) throw error;
  } else {
    const { error } = await sb
      .from(table)
      .delete()
      .eq("user_id", uid)
      .eq("post_id", postId);
    if (error) throw error;
  }
}

export const setLike = (postId: string, uid: string, on: boolean) =>
  setJoin("likes", uid, postId, on);

export const setSave = (postId: string, uid: string, on: boolean) =>
  setJoin("saves", uid, postId, on);

export async function setHidden(
  postId: string,
  uid: string,
  on: boolean,
): Promise<void> {
  const sb = client();
  if (on) {
    const { error } = await sb.from("hidden_posts").upsert(
      { user_id: uid, post_id: postId },
      { onConflict: "user_id,post_id", ignoreDuplicates: true },
    );
    if (error) throw error;
  } else {
    const { error } = await sb
      .from("hidden_posts")
      .delete()
      .eq("user_id", uid)
      .eq("post_id", postId);
    if (error) throw error;
  }
}

export async function setBlock(
  uid: string,
  blockedId: string,
  on: boolean,
): Promise<void> {
  const sb = client();
  if (on) {
    const { error } = await sb.from("blocks").upsert(
      { blocker_id: uid, blocked_id: blockedId },
      { onConflict: "blocker_id,blocked_id", ignoreDuplicates: true },
    );
    if (error) throw error;
    // Blocking also removes the follow relationship
    await sb
      .from("follows")
      .delete()
      .eq("follower_id", uid)
      .eq("following_id", blockedId);
  } else {
    const { error } = await sb
      .from("blocks")
      .delete()
      .eq("blocker_id", uid)
      .eq("blocked_id", blockedId);
    if (error) throw error;
  }
}

export async function setFollow(
  uid: string,
  followingId: string,
  on: boolean,
): Promise<void> {
  const sb = client();
  if (on) {
    const { error } = await sb.from("follows").upsert(
      { follower_id: uid, following_id: followingId },
      { onConflict: "follower_id,following_id", ignoreDuplicates: true },
    );
    if (error) throw error;
  } else {
    const { error } = await sb
      .from("follows")
      .delete()
      .eq("follower_id", uid)
      .eq("following_id", followingId);
    if (error) throw error;
  }
}

export async function addComment(
  postId: string,
  uid: string,
  text: string,
): Promise<Comment> {
  const sb = client();
  const { data, error } = await sb
    .from("comments")
    .insert({ post_id: postId, author_id: uid, text })
    .select(`id,author_id,text,created_at,profiles!author_id(${PROFILE_FIELDS})`)
    .single();
  if (error) throw error;
  return toComment(data as unknown as CommentRow);
}

export async function deleteComment(commentId: string): Promise<void> {
  const sb = client();
  const { error } = await sb.from("comments").delete().eq("id", commentId);
  if (error) throw error;
}

export async function deleteOwnAccount(uid: string): Promise<void> {
  const sb = client();
  // Remove uploaded images in the user's storage folder first
  const { data: files } = await sb.storage.from(BUCKET).list(uid, {
    limit: 1000,
  });
  if (files && files.length > 0) {
    await sb.storage
      .from(BUCKET)
      .remove(files.map((f) => `${uid}/${f.name}`));
  }
  const { error } = await sb.rpc("delete_own_account");
  if (error) throw error;
}
