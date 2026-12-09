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
import { CURRENT_USER_ID } from "@/lib/authors";
import { extractPaletteFromDataUrl } from "@/lib/colors";
import { DAILY_POST_LIMIT } from "@/lib/limits";
import { generateSeedSpecimens, SEED_VERSION } from "@/lib/seed";
import { filterAndSortSpecimens, sortSpecimens } from "@/lib/sort";
import type {
  CaptureDraft,
  Comment,
  SortMode,
  Specimen,
  TextureTag,
  UserPrefs,
} from "@/lib/types";

const STORAGE_KEY = "earth-sns-specimens-v5";
const PREFS_KEY = "earth-sns-prefs-v5";
const VERSION_KEY = "earth-sns-seed-version";

const DEFAULT_PREFS: UserPrefs = {
  followingIds: [],
  blockedAuthorIds: [],
  hiddenPostIds: [],
  customOrder: null,
};

const FULL_HUE_RANGE: [number, number] = [0, 360];

function createId(prefix = "sp") {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function loadPrefs(): UserPrefs {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (!raw) return { ...DEFAULT_PREFS };
    return { ...DEFAULT_PREFS, ...(JSON.parse(raw) as UserPrefs) };
  } catch {
    return { ...DEFAULT_PREFS };
  }
}

function persistPrefs(prefs: UserPrefs) {
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // ignore
  }
}

function persistSpecimens(specimens: Specimen[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(specimens));
    localStorage.setItem(VERSION_KEY, SEED_VERSION);
  } catch {
    // ignore
  }
}

function normalizeSpecimen(s: Specimen): Specimen {
  return {
    ...s,
    comments: Array.isArray(s.comments) ? s.comments : [],
  };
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
  resetToSeeds: () => Promise<void>;
  getById: (id: string) => Specimen | undefined;
  byAuthor: (authorId: string) => Specimen[];
  likedByMe: () => Specimen[];
  savedByMe: () => Specimen[];
  hiddenSpecimens: () => Specimen[];
}

const SpecimensContext = createContext<SpecimensApi | null>(null);

function useSpecimensState(): SpecimensApi {
  const [specimens, setSpecimens] = useState<Specimen[]>([]);
  const [ready, setReady] = useState(false);
  const [sortModes, setSortModes] = useState<SortMode[]>(["newest"]);
  const [selectedTextures, setSelectedTextures] = useState<TextureTag[]>([]);
  const [hueRange, setHueRangeState] = useState<[number, number]>(
    FULL_HUE_RANGE,
  );
  const [prefs, setPrefs] = useState<UserPrefs>(DEFAULT_PREFS);

  useEffect(() => {
    let cancelled = false;

    async function boot() {
      const loadedPrefs = loadPrefs();
      if (!cancelled) setPrefs(loadedPrefs);

      try {
        const version = localStorage.getItem(VERSION_KEY);
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw && version === SEED_VERSION) {
          const parsed = (JSON.parse(raw) as Specimen[]).map(normalizeSpecimen);
          if (parsed.length > 0) {
            if (!cancelled) {
              setSpecimens(parsed);
              setReady(true);
            }
            return;
          }
        }
      } catch {
        // seed
      }

      const seeds = (await generateSeedSpecimens()).map(normalizeSpecimen);
      if (cancelled) return;
      setSpecimens(seeds);
      persistSpecimens(seeds);
      setReady(true);
    }

    void boot();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!ready) return;
    persistSpecimens(specimens);
  }, [specimens, ready]);

  useEffect(() => {
    if (!ready) return;
    persistPrefs(prefs);
  }, [prefs, ready]);

  const visible = useMemo(
    () =>
      filterAndSortSpecimens(specimens, sortModes, selectedTextures, {
        hiddenPostIds: prefs.hiddenPostIds,
        blockedAuthorIds: prefs.blockedAuthorIds,
        customOrder: prefs.customOrder,
        hueRange,
      }),
    [specimens, sortModes, selectedTextures, prefs, hueRange],
  );

  const todayPostCount = useMemo(() => {
    if (!ready) return 0;
    const now = new Date();
    return specimens.filter(
      (s) =>
        s.authorId === CURRENT_USER_ID &&
        !s.isSeed &&
        isSameLocalDay(s.collectedAt, now),
    ).length;
  }, [ready, specimens]);

  const canPostToday = todayPostCount < DAILY_POST_LIMIT;

  const toggleSortMode = useCallback((mode: SortMode) => {
    setSortModes((prev) => {
      const has = prev.includes(mode);
      if (has) {
        const next = prev.filter((m) => m !== mode);
        return next.length === 0 ? ["newest"] : next;
      }
      return [...prev, mode];
    });
    setPrefs((p) => ({ ...p, customOrder: null }));
  }, []);

  const toggleTexture = useCallback((tag: TextureTag) => {
    setSelectedTextures((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag],
    );
    setSortModes((modes) =>
      modes.includes("texture") ? modes : [...modes, "texture"],
    );
    setPrefs((p) => ({ ...p, customOrder: null }));
  }, []);

  const clearTextures = useCallback(() => {
    setSelectedTextures([]);
    setPrefs((p) => ({ ...p, customOrder: null }));
  }, []);

  const setHueRange = useCallback((range: [number, number]) => {
    const lo = Math.max(0, Math.min(360, range[0]));
    const hi = Math.max(lo, Math.min(360, range[1]));
    setHueRangeState([lo, hi]);
    setSortModes((modes) =>
      modes.includes("hue") ? modes : [...modes, "hue"],
    );
    setPrefs((p) => ({ ...p, customOrder: null }));
  }, []);

  const addFromCapture = useCallback(async (draft: CaptureDraft) => {
    const palette =
      draft.palette ?? (await extractPaletteFromDataUrl(draft.imageDataUrl));

    const next: Specimen = {
      id: createId(),
      imageDataUrl: draft.imageDataUrl,
      texture: draft.texture,
      palette,
      collectedAt: draft.collectedAt ?? new Date().toISOString(),
      location: draft.location?.trim() || undefined,
      memo: draft.memo?.trim() || undefined,
      authorId: CURRENT_USER_ID,
      liked: false,
      saved: false,
      likeCount: 0,
      comments: [],
    };

    setSpecimens((prev) => [next, ...prev]);
    setPrefs((p) => ({ ...p, customOrder: null }));
    return next;
  }, []);

  const toggleLiked = useCallback((id: string) => {
    setSpecimens((prev) =>
      prev.map((s) => {
        if (s.id !== id) return s;
        const liked = !s.liked;
        return {
          ...s,
          liked,
          likeCount: Math.max(0, s.likeCount + (liked ? 1 : -1)),
        };
      }),
    );
  }, []);

  const toggleSaved = useCallback((id: string) => {
    setSpecimens((prev) =>
      prev.map((s) => (s.id === id ? { ...s, saved: !s.saved } : s)),
    );
  }, []);

  const deleteSpecimen = useCallback((id: string) => {
    setSpecimens((prev) => prev.filter((s) => s.id !== id));
  }, []);

  const hidePost = useCallback((id: string) => {
    setPrefs((p) => ({
      ...p,
      hiddenPostIds: p.hiddenPostIds.includes(id)
        ? p.hiddenPostIds
        : [...p.hiddenPostIds, id],
    }));
  }, []);

  const unhidePost = useCallback((id: string) => {
    setPrefs((p) => ({
      ...p,
      hiddenPostIds: p.hiddenPostIds.filter((x) => x !== id),
    }));
  }, []);

  const blockAuthor = useCallback((authorId: string) => {
    if (authorId === CURRENT_USER_ID) return;
    setPrefs((p) => ({
      ...p,
      blockedAuthorIds: p.blockedAuthorIds.includes(authorId)
        ? p.blockedAuthorIds
        : [...p.blockedAuthorIds, authorId],
      followingIds: p.followingIds.filter((id) => id !== authorId),
    }));
  }, []);

  const unblockAuthor = useCallback((authorId: string) => {
    setPrefs((p) => ({
      ...p,
      blockedAuthorIds: p.blockedAuthorIds.filter((id) => id !== authorId),
    }));
  }, []);

  const toggleFollow = useCallback((authorId: string) => {
    if (authorId === CURRENT_USER_ID) return;
    setPrefs((p) => {
      if (p.blockedAuthorIds.includes(authorId)) return p;
      const following = p.followingIds.includes(authorId)
        ? p.followingIds.filter((id) => id !== authorId)
        : [...p.followingIds, authorId];
      return { ...p, followingIds: following };
    });
  }, []);

  const isFollowing = useCallback(
    (authorId: string) => prefs.followingIds.includes(authorId),
    [prefs.followingIds],
  );

  const addComment = useCallback((postId: string, text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const comment: Comment = {
      id: createId("c"),
      authorId: CURRENT_USER_ID,
      text: trimmed,
      createdAt: new Date().toISOString(),
    };
    setSpecimens((prev) =>
      prev.map((s) =>
        s.id === postId
          ? { ...s, comments: [...(s.comments ?? []), comment] }
          : s,
      ),
    );
  }, []);

  const deleteComment = useCallback((postId: string, commentId: string) => {
    setSpecimens((prev) =>
      prev.map((s) =>
        s.id === postId
          ? {
              ...s,
              comments: (s.comments ?? []).filter((c) => c.id !== commentId),
            }
          : s,
      ),
    );
  }, []);

  const reorderVisible = useCallback((orderedIds: string[]) => {
    setPrefs((p) => ({ ...p, customOrder: orderedIds }));
  }, []);

  const resetView = useCallback(() => {
    setSortModes(["newest"]);
    setSelectedTextures([]);
    setHueRangeState(FULL_HUE_RANGE);
    setPrefs((p) => ({ ...p, customOrder: null }));
  }, []);

  const resetToSeeds = useCallback(async () => {
    setReady(false);
    const seeds = (await generateSeedSpecimens()).map(normalizeSpecimen);
    setSpecimens(seeds);
    persistSpecimens(seeds);
    resetView();
    setReady(true);
  }, [resetView]);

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
            !prefs.hiddenPostIds.includes(s.id) &&
            !prefs.blockedAuthorIds.includes(s.authorId),
        ),
        "newest",
        "all",
      ),
    [specimens, prefs],
  );

  const likedByMe = useCallback(
    () =>
      sortSpecimens(
        specimens.filter((s) => s.liked && !prefs.hiddenPostIds.includes(s.id)),
        "newest",
        "all",
      ),
    [specimens, prefs],
  );

  const savedByMe = useCallback(
    () =>
      sortSpecimens(
        specimens.filter((s) => s.saved && !prefs.hiddenPostIds.includes(s.id)),
        "newest",
        "all",
      ),
    [specimens, prefs],
  );

  const hiddenSpecimens = useCallback(
    () =>
      specimens.filter((s) => prefs.hiddenPostIds.includes(s.id)),
    [specimens, prefs.hiddenPostIds],
  );

  return {
    ready,
    specimens,
    visible,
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
    resetToSeeds,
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
