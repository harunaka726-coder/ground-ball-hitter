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
import { generateSeedSpecimens, SEED_VERSION } from "@/lib/seed";
import { sortSpecimens } from "@/lib/sort";
import type {
  CaptureDraft,
  SortMode,
  Specimen,
  TextureTag,
} from "@/lib/types";

const STORAGE_KEY = "earth-sns-specimens-v4";
const VERSION_KEY = "earth-sns-seed-version";

function createId() {
  return `sp-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function persist(specimens: Specimen[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(specimens));
    localStorage.setItem(VERSION_KEY, SEED_VERSION);
  } catch {
    // ignore quota
  }
}

export interface SpecimensApi {
  ready: boolean;
  specimens: Specimen[];
  visible: Specimen[];
  sortMode: SortMode;
  setSortMode: (mode: SortMode) => void;
  textureFilter: TextureTag | "all";
  setTextureFilter: (filter: TextureTag | "all") => void;
  addFromCapture: (draft: CaptureDraft) => Promise<Specimen>;
  toggleLiked: (id: string) => void;
  toggleSaved: (id: string) => void;
  deleteSpecimen: (id: string) => void;
  resetToSeeds: () => Promise<void>;
  getById: (id: string) => Specimen | undefined;
  byAuthor: (authorId: string) => Specimen[];
  likedByMe: () => Specimen[];
  savedByMe: () => Specimen[];
}

const SpecimensContext = createContext<SpecimensApi | null>(null);

function useSpecimensState(): SpecimensApi {
  const [specimens, setSpecimens] = useState<Specimen[]>([]);
  const [ready, setReady] = useState(false);
  const [sortMode, setSortMode] = useState<SortMode>("newest");
  const [textureFilter, setTextureFilter] = useState<TextureTag | "all">(
    "all",
  );

  useEffect(() => {
    let cancelled = false;

    async function boot() {
      try {
        const version = localStorage.getItem(VERSION_KEY);
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw && version === SEED_VERSION) {
          const parsed = JSON.parse(raw) as Specimen[];
          if (Array.isArray(parsed) && parsed.length > 0) {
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

      const seeds = await generateSeedSpecimens();
      if (cancelled) return;
      setSpecimens(seeds);
      persist(seeds);
      setReady(true);
    }

    void boot();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!ready) return;
    persist(specimens);
  }, [specimens, ready]);

  const visible = useMemo(
    () => sortSpecimens(specimens, sortMode, textureFilter),
    [specimens, sortMode, textureFilter],
  );

  const addFromCapture = useCallback(async (draft: CaptureDraft) => {
    const palette =
      draft.palette ??
      (await extractPaletteFromDataUrl(draft.imageDataUrl));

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
    };

    setSpecimens((prev) => [next, ...prev]);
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

  const resetToSeeds = useCallback(async () => {
    setReady(false);
    const seeds = await generateSeedSpecimens();
    setSpecimens(seeds);
    persist(seeds);
    setReady(true);
  }, []);

  const getById = useCallback(
    (id: string) => specimens.find((s) => s.id === id),
    [specimens],
  );

  const byAuthor = useCallback(
    (authorId: string) =>
      sortSpecimens(
        specimens.filter((s) => s.authorId === authorId),
        "newest",
        "all",
      ),
    [specimens],
  );

  const likedByMe = useCallback(
    () =>
      sortSpecimens(
        specimens.filter((s) => s.liked),
        "newest",
        "all",
      ),
    [specimens],
  );

  const savedByMe = useCallback(
    () =>
      sortSpecimens(
        specimens.filter((s) => s.saved),
        "newest",
        "all",
      ),
    [specimens],
  );

  return {
    ready,
    specimens,
    visible,
    sortMode,
    setSortMode,
    textureFilter,
    setTextureFilter,
    addFromCapture,
    toggleLiked,
    toggleSaved,
    deleteSpecimen,
    resetToSeeds,
    getById,
    byAuthor,
    likedByMe,
    savedByMe,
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
