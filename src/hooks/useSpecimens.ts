"use client";

import {
  createContext,
  createElement,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useAuth } from "@/hooks/useAuth";
import { AUTHORS, isLocalAuthorId } from "@/lib/authors";
import { extractPaletteFromDataUrl } from "@/lib/colors";
import { DAILY_POST_LIMIT } from "@/lib/limits";
import { generateSeedSpecimens } from "@/lib/seed";
import { filterAndSortSpecimens, sortSpecimens } from "@/lib/sort";
import * as db from "@/lib/supabase/data";
import type {
  Author,
  CaptureDraft,
  Comment,
  SortMode,
  Specimen,
  TextureTag,
  UserPrefs,
} from "@/lib/types";

const OVERLAY_KEY = "gbh-seed-overlay-v1";
const FULL_HUE_RANGE: [number, number] = [0, 360];
const GUEST_AUTHOR: Author = {
  id: "guest",
  handle: "guest",
  name: "Guest",
  avatarColor: "#5F6368",
};

/**
 * Per-user local state for the sample (seed) specimens, which are not stored
 * in the database. Real posts use Supabase.
 */
interface Overlay {
  liked: string[];
  saved: string[];
  hidden: string[];
  blocked: string[];
  following: string[];
  comments: Record<string, Comment[]>;
}

const EMPTY_OVERLAY: Overlay = {
  liked: [],
  saved: [],
  hidden: [],
  blocked: [],
  following: [],
  comments: {},
};

function loadOverlayAll(): Record<string, Overlay> {
  try {
    const raw = localStorage.getItem(OVERLAY_KEY);
    return raw ? (JSON.parse(raw) as Record<string, Overlay>) : {};
  } catch {
    return {};
  }
}

function toggleIn(list: string[], id: string, on: boolean): string[] {
  const without = list.filter((x) => x !== id);
  return on ? [...without, id] : without;
}

function unique(list: string[]): string[] {
  return [...new Set(list)];
}

function newId(prefix: string) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function isSameLocalDay(iso: string, ref: Date): boolean {
  const d = new Date(iso);
  return (
    d.getFullYear() === ref.getFullYear() &&
    d.getMonth() === ref.getMonth() &&
    d.getDate() === ref.getDate()
  );
}

export interface SpecimensApi {
  ready: boolean;
  specimens: Specimen[];
  visible: Specimen[];
  /** Every author we know about (sample authors, posters, and the signed-in user) */
  knownAuthors: Author[];
  sortModes: SortMode[];
  toggleSortMode: (mode: SortMode) => void;
  selectedTextures: TextureTag[];
  toggleTexture: (tag: TextureTag) => void;
  clearTextures: () => void;
  hueRange: [number, number];
  setHueRange: (range: [number, number]) => void;
  prefs: UserPrefs;
  todayPostCount: number;
  canPostToday: boolean;
  addFromCapture: (draft: CaptureDraft) => Promise<Specimen>;
  toggleLiked: (id: string) => void;
  toggleSaved: (id: string) => void;
  deleteSpecimen: (id: string) => void;
  hidePost: (id: string) => void;
  unhidePost: (id: string) => void;
  blockAuthor: (authorId: string) => void;
  unblockAuthor: (authorId: string) => void;
  toggleFollow: (authorId: string) => void;
  isFollowing: (authorId: string) => boolean;
  addComment: (postId: string, text: string) => void;
  deleteComment: (postId: string, commentId: string) => void;
  reorderVisible: (orderedIds: string[]) => void;
  resetView: () => void;
  getById: (id: string) => Specimen | undefined;
  byAuthor: (authorId: string) => Specimen[];
  likedByMe: () => Specimen[];
  savedByMe: () => Specimen[];
  hiddenSpecimens: () => Specimen[];
}

const SpecimensContext = createContext<SpecimensApi | null>(null);

function useSpecimensState(): SpecimensApi {
  const { user, profile, loading: authLoading } = useAuth();
  const uid = user?.id ?? null;
  const userKey = uid ?? "guest";

  // Sample specimens (local)
  const [seedBase, setSeedBase] = useState<Specimen[]>([]);
  const [seedsReady, setSeedsReady] = useState(false);

  // Database-backed data
  const [dbPosts, setDbPosts] = useState<Specimen[]>([]);
  const [dbState, setDbState] = useState<db.FeedState>({
    hidden: [],
    blocked: [],
    following: [],
  });
  const [feedReady, setFeedReady] = useState(false);

  // Local overlay for sample specimens, keyed by user
  const [overlayAll, setOverlayAll] = useState<Record<string, Overlay>>({});
  const [overlayLoaded, setOverlayLoaded] = useState(false);

  // View state
  const [sortModes, setSortModes] = useState<SortMode[]>(["newest"]);
  const [selectedTextures, setSelectedTextures] = useState<TextureTag[]>([]);
  const [hueRange, setHueRangeState] =
    useState<[number, number]>(FULL_HUE_RANGE);
  const [customOrder, setCustomOrder] = useState<string[] | null>(null);

  useEffect(() => {
    let cancelled = false;
    generateSeedSpecimens().then((seeds) => {
      if (cancelled) return;
      setSeedBase(seeds);
      setSeedsReady(true);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    setOverlayAll(loadOverlayAll());
    setOverlayLoaded(true);
  }, []);

  useEffect(() => {
    if (!overlayLoaded) return;
    try {
      localStorage.setItem(OVERLAY_KEY, JSON.stringify(overlayAll));
    } catch {
      // ignore quota
    }
  }, [overlayAll, overlayLoaded]);

  const loadFeed = useCallback(async () => {
    try {
      const feed = await db.fetchFeed(uid);
      if (feed) {
        setDbPosts(feed.posts);
        setDbState(feed.state);
      }
    } catch (err) {
      console.error("Failed to load feed", err);
    } finally {
      setFeedReady(true);
    }
  }, [uid]);

  useEffect(() => {
    if (authLoading) return;
    void loadFeed();
  }, [authLoading, loadFeed]);

  const overlay = overlayAll[userKey] ?? EMPTY_OVERLAY;

  const updateOverlay = useCallback(
    (fn: (o: Overlay) => Overlay) => {
      setOverlayAll((prev) => ({
        ...prev,
        [userKey]: fn(prev[userKey] ?? EMPTY_OVERLAY),
      }));
    },
    [userKey],
  );

  const seeds = useMemo<Specimen[]>(
    () =>
      seedBase.map((s) => {
        const liked = overlay.liked.includes(s.id);
        return {
          ...s,
          liked,
          saved: overlay.saved.includes(s.id),
          likeCount: s.likeCount + (liked ? 1 : 0),
          comments: overlay.comments[s.id] ?? [],
        };
      }),
    [seedBase, overlay],
  );

  const specimens = useMemo(() => [...seeds, ...dbPosts], [seeds, dbPosts]);

  const hiddenIds = useMemo(
    () => unique([...overlay.hidden, ...dbState.hidden]),
    [overlay.hidden, dbState.hidden],
  );
  const blockedIds = useMemo(
    () => unique([...overlay.blocked, ...dbState.blocked]),
    [overlay.blocked, dbState.blocked],
  );
  const followingIds = useMemo(
    () => unique([...overlay.following, ...dbState.following]),
    [overlay.following, dbState.following],
  );

  const prefs: UserPrefs = useMemo(
    () => ({
      hiddenPostIds: hiddenIds,
      blockedAuthorIds: blockedIds,
      followingIds,
      customOrder,
    }),
    [hiddenIds, blockedIds, followingIds, customOrder],
  );

  const knownAuthors = useMemo(() => {
    const map = new Map<string, Author>();
    AUTHORS.forEach((a) => map.set(a.id, a));
    specimens.forEach((s) => map.set(s.author.id, s.author));
    if (profile) map.set(profile.id, profile);
    return [...map.values()];
  }, [specimens, profile]);

  const ready = seedsReady && feedReady && overlayLoaded;

  const visible = useMemo(
    () =>
      filterAndSortSpecimens(specimens, sortModes, selectedTextures, {
        hiddenPostIds: hiddenIds,
        blockedAuthorIds: blockedIds,
        customOrder,
        hueRange,
      }),
    [
      specimens,
      sortModes,
      selectedTextures,
      hiddenIds,
      blockedIds,
      customOrder,
      hueRange,
    ],
  );

  const todayPostCount = useMemo(() => {
    if (!feedReady || !uid) return 0;
    const now = new Date();
    return dbPosts.filter(
      (s) => s.authorId === uid && isSameLocalDay(s.collectedAt, now),
    ).length;
  }, [feedReady, uid, dbPosts]);

  const canPostToday = todayPostCount < DAILY_POST_LIMIT;

  const isSeedPost = useCallback(
    (id: string) => seedBase.some((s) => s.id === id),
    [seedBase],
  );

  // ----- View controls -----

  const toggleSortMode = useCallback((mode: SortMode) => {
    setSortModes((prev) => {
      if (prev.includes(mode)) {
        const next = prev.filter((m) => m !== mode);
        return next.length === 0 ? ["newest"] : next;
      }
      return [...prev, mode];
    });
    setCustomOrder(null);
  }, []);

  const toggleTexture = useCallback((tag: TextureTag) => {
    setSelectedTextures((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag],
    );
    setSortModes((modes) =>
      modes.includes("texture") ? modes : [...modes, "texture"],
    );
    setCustomOrder(null);
  }, []);

  const clearTextures = useCallback(() => {
    setSelectedTextures([]);
    setCustomOrder(null);
  }, []);

  const setHueRange = useCallback((range: [number, number]) => {
    const lo = Math.max(0, Math.min(360, range[0]));
    const hi = Math.max(lo, Math.min(360, range[1]));
    setHueRangeState([lo, hi]);
    setSortModes((modes) =>
      modes.includes("hue") ? modes : [...modes, "hue"],
    );
    setCustomOrder(null);
  }, []);

  const reorderVisible = useCallback((orderedIds: string[]) => {
    setCustomOrder(orderedIds);
  }, []);

  const resetView = useCallback(() => {
    setSortModes(["newest"]);
    setSelectedTextures([]);
    setHueRangeState(FULL_HUE_RANGE);
    setCustomOrder(null);
  }, []);

  // ----- Posts -----

  const addFromCapture = useCallback(
    async (draft: CaptureDraft) => {
      if (!uid) throw new Error("Not signed in");
      if (!canPostToday) throw new Error("Daily limit reached");
      const palette =
        draft.palette ?? (await extractPaletteFromDataUrl(draft.imageDataUrl));
      const created = await db.createPost({ ...draft, palette }, uid);
      setDbPosts((prev) => [created, ...prev]);
      setCustomOrder(null);
      return created;
    },
    [uid, canPostToday],
  );

  const toggleLiked = useCallback(
    (id: string) => {
      const target = specimens.find((s) => s.id === id);
      if (!target) return;
      const next = !target.liked;
      if (target.isSeed) {
        updateOverlay((o) => ({ ...o, liked: toggleIn(o.liked, id, next) }));
        return;
      }
      setDbPosts((prev) =>
        prev.map((p) =>
          p.id === id
            ? {
                ...p,
                liked: next,
                likeCount: Math.max(0, p.likeCount + (next ? 1 : -1)),
              }
            : p,
        ),
      );
      if (uid) db.setLike(id, uid, next).catch(() => void loadFeed());
    },
    [specimens, uid, updateOverlay, loadFeed],
  );

  const toggleSaved = useCallback(
    (id: string) => {
      const target = specimens.find((s) => s.id === id);
      if (!target) return;
      const next = !target.saved;
      if (target.isSeed) {
        updateOverlay((o) => ({ ...o, saved: toggleIn(o.saved, id, next) }));
        return;
      }
      setDbPosts((prev) =>
        prev.map((p) => (p.id === id ? { ...p, saved: next } : p)),
      );
      if (uid) db.setSave(id, uid, next).catch(() => void loadFeed());
    },
    [specimens, uid, updateOverlay, loadFeed],
  );

  const deleteSpecimen = useCallback(
    (id: string) => {
      const target = dbPosts.find((p) => p.id === id);
      if (!target || !uid || target.authorId !== uid) return;
      setDbPosts((prev) => prev.filter((p) => p.id !== id));
      db.deletePost(id, uid).catch(() => void loadFeed());
    },
    [dbPosts, uid, loadFeed],
  );

  const setPostHidden = useCallback(
    (id: string, on: boolean) => {
      if (isSeedPost(id)) {
        updateOverlay((o) => ({ ...o, hidden: toggleIn(o.hidden, id, on) }));
        return;
      }
      setDbState((s) => ({ ...s, hidden: toggleIn(s.hidden, id, on) }));
      if (uid) db.setHidden(id, uid, on).catch(() => void loadFeed());
    },
    [isSeedPost, updateOverlay, uid, loadFeed],
  );

  const hidePost = useCallback(
    (id: string) => setPostHidden(id, true),
    [setPostHidden],
  );
  const unhidePost = useCallback(
    (id: string) => setPostHidden(id, false),
    [setPostHidden],
  );

  // ----- Authors -----

  const setAuthorBlocked = useCallback(
    (authorId: string, on: boolean) => {
      if (authorId === uid) return;
      if (isLocalAuthorId(authorId)) {
        updateOverlay((o) => ({
          ...o,
          blocked: toggleIn(o.blocked, authorId, on),
          following: on
            ? o.following.filter((x) => x !== authorId)
            : o.following,
        }));
        return;
      }
      setDbState((s) => ({
        ...s,
        blocked: toggleIn(s.blocked, authorId, on),
        following: on ? s.following.filter((x) => x !== authorId) : s.following,
      }));
      if (uid) db.setBlock(uid, authorId, on).catch(() => void loadFeed());
    },
    [uid, updateOverlay, loadFeed],
  );

  const blockAuthor = useCallback(
    (authorId: string) => setAuthorBlocked(authorId, true),
    [setAuthorBlocked],
  );
  const unblockAuthor = useCallback(
    (authorId: string) => setAuthorBlocked(authorId, false),
    [setAuthorBlocked],
  );

  const isFollowing = useCallback(
    (authorId: string) => followingIds.includes(authorId),
    [followingIds],
  );

  const toggleFollow = useCallback(
    (authorId: string) => {
      if (authorId === uid || blockedIds.includes(authorId)) return;
      const on = !followingIds.includes(authorId);
      if (isLocalAuthorId(authorId)) {
        updateOverlay((o) => ({
          ...o,
          following: toggleIn(o.following, authorId, on),
        }));
        return;
      }
      setDbState((s) => ({
        ...s,
        following: toggleIn(s.following, authorId, on),
      }));
      if (uid) db.setFollow(uid, authorId, on).catch(() => void loadFeed());
    },
    [uid, blockedIds, followingIds, updateOverlay, loadFeed],
  );

  // ----- Comments -----

  const addComment = useCallback(
    (postId: string, text: string) => {
      const trimmed = text.trim();
      if (!trimmed) return;
      if (isSeedPost(postId)) {
        const local: Comment = {
          id: newId("c"),
          authorId: uid ?? GUEST_AUTHOR.id,
          author: profile ?? GUEST_AUTHOR,
          text: trimmed,
          createdAt: new Date().toISOString(),
        };
        updateOverlay((o) => ({
          ...o,
          comments: {
            ...o.comments,
            [postId]: [...(o.comments[postId] ?? []), local],
          },
        }));
        return;
      }
      if (!uid) return;
      db.addComment(postId, uid, trimmed)
        .then((comment) =>
          setDbPosts((prev) =>
            prev.map((p) =>
              p.id === postId
                ? { ...p, comments: [...p.comments, comment] }
                : p,
            ),
          ),
        )
        .catch(() => void loadFeed());
    },
    [isSeedPost, uid, profile, updateOverlay, loadFeed],
  );

  const deleteComment = useCallback(
    (postId: string, commentId: string) => {
      if (isSeedPost(postId)) {
        updateOverlay((o) => ({
          ...o,
          comments: {
            ...o.comments,
            [postId]: (o.comments[postId] ?? []).filter(
              (c) => c.id !== commentId,
            ),
          },
        }));
        return;
      }
      setDbPosts((prev) =>
        prev.map((p) =>
          p.id === postId
            ? { ...p, comments: p.comments.filter((c) => c.id !== commentId) }
            : p,
        ),
      );
      db.deleteComment(commentId).catch(() => void loadFeed());
    },
    [isSeedPost, updateOverlay, loadFeed],
  );

  // ----- Lookups -----

  const getById = useCallback(
    (id: string) => specimens.find((s) => s.id === id),
    [specimens],
  );

  const byAuthor = useCallback(
    (authorId: string) =>
      sortSpecimens(
        specimens.filter(
          (s) =>
            s.authorId === authorId &&
            !hiddenIds.includes(s.id) &&
            !blockedIds.includes(s.authorId),
        ),
        "newest",
        "all",
      ),
    [specimens, hiddenIds, blockedIds],
  );

  const likedByMe = useCallback(
    () =>
      sortSpecimens(
        specimens.filter((s) => s.liked && !hiddenIds.includes(s.id)),
        "newest",
        "all",
      ),
    [specimens, hiddenIds],
  );

  const savedByMe = useCallback(
    () =>
      sortSpecimens(
        specimens.filter((s) => s.saved && !hiddenIds.includes(s.id)),
        "newest",
        "all",
      ),
    [specimens, hiddenIds],
  );

  const hiddenSpecimens = useCallback(
    () => specimens.filter((s) => hiddenIds.includes(s.id)),
    [specimens, hiddenIds],
  );

  return {
    ready,
    specimens,
    visible,
    knownAuthors,
    sortModes,
    toggleSortMode,
    selectedTextures,
    toggleTexture,
    clearTextures,
    hueRange,
    setHueRange,
    prefs,
    todayPostCount,
    canPostToday,
    addFromCapture,
    toggleLiked,
    toggleSaved,
    deleteSpecimen,
    hidePost,
    unhidePost,
    blockAuthor,
    unblockAuthor,
    toggleFollow,
    isFollowing,
    addComment,
    deleteComment,
    reorderVisible,
    resetView,
    getById,
    byAuthor,
    likedByMe,
    savedByMe,
    hiddenSpecimens,
  };
}

export function SpecimensProvider({ children }: { children: ReactNode }) {
  const value = useSpecimensState();
  return createElement(SpecimensContext.Provider, { value }, children);
}

export function useSpecimens(): SpecimensApi {
  const ctx = useContext(SpecimensContext);
  if (!ctx) {
    throw new Error("useSpecimens must be used within SpecimensProvider");
  }
  return ctx;
}
