"use client";

import { ArrowLeft, Eye, EyeOff, LogOut, Pencil } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Avatar } from "@/components/Avatar";
import { ProfileEditModal } from "@/components/ProfileEditModal";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { SortBar } from "@/components/SortBar";
import { TileGrid } from "@/components/TileGrid";
import { useAuth } from "@/hooks/useAuth";
import { useSpecimens } from "@/hooks/useSpecimens";
import { useI18n } from "@/lib/i18n";
import { filterAndSortSpecimens } from "@/lib/sort";
import { fetchProfileByHandle } from "@/lib/supabase/data";
import type { Author, SortMode, TextureTag } from "@/lib/types";

type Tab = "posts" | "liked" | "saved" | "hidden";
const FULL_HUE: [number, number] = [0, 360];

export function AuthorPageClient() {
  const params = useParams<{ handle: string }>();
  const handle = params.handle;
  const router = useRouter();
  const { t } = useI18n();
  const { user, requireAuth, signOut, updateLocalProfile } = useAuth();
  const {
    ready,
    knownAuthors,
    byAuthor,
    likedByMe,
    savedByMe,
    hiddenSpecimens,
    toggleLiked,
    toggleSaved,
    isFollowing,
    toggleFollow,
    prefs,
    unhidePost,
    unblockAuthor,
  } = useSpecimens();

  // Resolve the author from data we already have; otherwise look the handle up.
  const knownAuthor = useMemo(
    () => knownAuthors.find((a) => a.handle === handle) ?? null,
    [knownAuthors, handle],
  );
  const [fetchedAuthor, setFetchedAuthor] = useState<Author | null>(null);
  const [lookupDone, setLookupDone] = useState(false);

  useEffect(() => {
    if (!ready || knownAuthor) return;
    let active = true;
    fetchProfileByHandle(handle)
      .then((p) => {
        if (!active) return;
        setFetchedAuthor(p);
        setLookupDone(true);
      })
      .catch(() => {
        if (active) setLookupDone(true);
      });
    return () => {
      active = false;
    };
  }, [ready, knownAuthor, handle]);

  const author = knownAuthor ?? fetchedAuthor;
  const isMe = !!user && author?.id === user.id;

  const [tab, setTab] = useState<Tab>("posts");
  const [editOpen, setEditOpen] = useState(false);

  // Local filter/sort state for profile lists (posts / liked / saved)
  const [sortModes, setSortModes] = useState<SortMode[]>(["newest"]);
  const [selectedTextures, setSelectedTextures] = useState<TextureTag[]>([]);
  const [hueRange, setHueRangeState] = useState<[number, number]>(FULL_HUE);
  const [customOrder, setCustomOrder] = useState<string[] | null>(null);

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

  const resetSort = useCallback(() => {
    setSortModes(["newest"]);
    setSelectedTextures([]);
    setHueRangeState(FULL_HUE);
    setCustomOrder(null);
  }, []);

  const posts = useMemo(
    () => (author ? byAuthor(author.id) : []),
    [author, byAuthor],
  );
  const liked = useMemo(() => likedByMe(), [likedByMe]);
  const saved = useMemo(() => savedByMe(), [savedByMe]);
  const hiddenList = useMemo(() => hiddenSpecimens(), [hiddenSpecimens]);
  const blockedList = useMemo<Author[]>(
    () =>
      prefs.blockedAuthorIds.map(
        (id) =>
          knownAuthors.find((a) => a.id === id) ?? {
            id,
            handle: "unknown",
            name: "Unknown",
            avatarColor: "#5F6368",
          },
      ),
    [prefs.blockedAuthorIds, knownAuthors],
  );

  const rawList =
    isMe && tab === "liked"
      ? liked
      : isMe && tab === "saved"
        ? saved
        : posts;

  const list = useMemo(
    () =>
      filterAndSortSpecimens(rawList, sortModes, selectedTextures, {
        hiddenPostIds: [],
        blockedAuthorIds: [],
        customOrder,
        hueRange,
      }),
    [rawList, sortModes, selectedTextures, customOrder, hueRange],
  );

  const blocked = author != null && prefs.blockedAuthorIds.includes(author.id);
  const following = author != null && isFollowing(author.id);

  if (!author) {
    const loading = !ready || (!knownAuthor && !lookupDone);
    if (loading) {
      return (
        <div className="flex min-h-full flex-1 items-center justify-center bg-white">
          <span className="h-8 w-8 animate-spin rounded-full border-2 border-[var(--md-primary)] border-t-transparent" />
        </div>
      );
    }
    return (
      <div className="flex min-h-full flex-1 flex-col items-center justify-center gap-4 bg-white">
        <p className="text-sm text-[var(--md-on-surface-variant)]">
          {t("notFound")}
        </p>
        <Link
          href="/"
          className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[var(--md-surface-container)]"
          aria-label={t("back")}
        >
          <ArrowLeft size={18} />
        </Link>
      </div>
    );
  }

  return (
    <div className="flex min-h-full flex-1 flex-col bg-white text-[var(--md-on-surface)]">
      <SiteHeader />

      <div className="mx-auto flex w-full max-w-6xl items-center gap-2 px-2 pt-2">
        <Link
          href="/"
          className="inline-flex h-10 w-10 items-center justify-center rounded-full hover:bg-[var(--md-surface-container)]"
          aria-label={t("back")}
        >
          <ArrowLeft size={20} />
        </Link>
      </div>

      <div className="mx-auto flex w-full max-w-6xl items-center gap-4 px-4 pb-4 pt-2">
        <Avatar author={author} size="lg" link={false} />
        <div className="min-w-0 flex-1">
          <h1 className="text-xl font-medium">{author.name}</h1>
          <p className="text-sm text-[var(--md-on-surface-variant)]">
            @{author.handle}
          </p>
          <p className="mt-1 font-mono text-sm text-[var(--md-on-surface-variant)]">
            {posts.length}
          </p>
        </div>
        {isMe ? (
          <div className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              onClick={() => setEditOpen(true)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full text-[var(--md-on-surface-variant)] hover:bg-[var(--md-surface-container)]"
              aria-label={t("editProfile")}
              title={t("editProfile")}
            >
              <Pencil size={18} />
            </button>
            <button
              type="button"
              onClick={() => void signOut()}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full text-[var(--md-on-surface-variant)] hover:bg-[var(--md-surface-container)]"
              aria-label={t("signOut")}
              title={t("signOut")}
            >
              <LogOut size={18} />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => {
              if (!requireAuth()) return;
              if (blocked) unblockAuthor(author.id);
              else toggleFollow(author.id);
            }}
            className={`shrink-0 rounded-full px-4 py-2 text-sm ${
              blocked || following
                ? "bg-[var(--md-surface-container)] text-[var(--md-on-surface)]"
                : "bg-[var(--md-primary)] text-white"
            }`}
          >
            {blocked
              ? t("unblockUser")
              : following
                ? t("unfollow")
                : t("follow")}
          </button>
        )}
      </div>

      {isMe && (
        <div className="mx-auto flex w-full max-w-6xl items-center gap-1 border-b border-[var(--md-outline-variant)] px-3">
          {(
            [
              { id: "posts", label: t("posts") },
              { id: "liked", label: t("liked") },
              { id: "saved", label: t("saved") },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setTab(item.id);
                setCustomOrder(null);
              }}
              className={`px-3 py-2.5 text-sm transition ${
                tab === item.id
                  ? "border-b-2 border-[var(--md-primary)] font-medium text-[var(--md-on-surface)]"
                  : "text-[var(--md-on-surface-variant)]"
              }`}
            >
              {item.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setTab("hidden")}
            className={`ml-auto inline-flex h-10 w-10 items-center justify-center rounded-full transition ${
              tab === "hidden"
                ? "bg-[var(--md-secondary-container)] text-[var(--md-on-secondary-container)]"
                : "text-[var(--md-on-surface-variant)] hover:bg-[var(--md-surface-container)]"
            }`}
            aria-label={t("hiddenPosts")}
            title={t("hiddenPosts")}
          >
            <EyeOff size={18} />
          </button>
        </div>
      )}

      {!blocked && !(isMe && tab === "hidden") && (
        <div className="mx-auto w-full max-w-6xl">
          <SortBar
            sortModes={sortModes}
            onToggleMode={toggleSortMode}
            selectedTextures={selectedTextures}
            onToggleTexture={toggleTexture}
            onClearTextures={clearTextures}
            hueRange={hueRange}
            onHueRangeChange={setHueRange}
            onReset={resetSort}
          />
        </div>
      )}

      <main className="mx-auto w-full max-w-6xl flex-1 pb-36">
        {isMe && tab === "hidden" ? (
          <div className="mx-auto max-w-2xl space-y-8 px-4 py-6">
            <section>
              <h2 className="text-sm font-medium text-[var(--md-on-surface-variant)]">
                {t("hiddenPosts")} ({hiddenList.length})
              </h2>
              {hiddenList.length === 0 ? (
                <p className="mt-3 text-sm text-[var(--md-on-surface-variant)]">
                  —
                </p>
              ) : (
                <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4">
                  {hiddenList.map((sp) => (
                    <div
                      key={sp.id}
                      className="relative aspect-square overflow-hidden rounded-xl bg-[var(--md-surface-container)]"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={sp.imageDataUrl}
                        alt=""
                        className="h-full w-full object-cover opacity-70"
                      />
                      <button
                        type="button"
                        onClick={() => unhidePost(sp.id)}
                        className="absolute bottom-2 right-2 inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/95 text-[var(--md-on-surface)] shadow"
                        aria-label={t("unhide")}
                        title={t("unhide")}
                      >
                        <Eye size={16} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section>
              <h2 className="text-sm font-medium text-[var(--md-on-surface-variant)]">
                {t("blockedAccounts")} ({blockedList.length})
              </h2>
              {blockedList.length === 0 ? (
                <p className="mt-3 text-sm text-[var(--md-on-surface-variant)]">
                  —
                </p>
              ) : (
                <ul className="mt-3 space-y-2">
                  {blockedList.map((a) => (
                    <li
                      key={a.id}
                      className="flex items-center gap-3 rounded-2xl bg-[var(--md-surface-container)] px-3 py-2"
                    >
                      <Avatar author={a} size="sm" link={false} />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium">{a.name}</p>
                        <p className="truncate text-xs text-[var(--md-on-surface-variant)]">
                          @{a.handle}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => unblockAuthor(a.id)}
                        className="rounded-full bg-white px-3 py-1.5 text-xs text-[var(--md-on-surface)]"
                      >
                        {t("unblockUser")}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        ) : blocked ? (
          <div className="px-6 py-16 text-center text-sm text-[var(--md-on-surface-variant)]">
            {t("blocked")}
          </div>
        ) : !ready ? (
          <div className="flex justify-center py-24">
            <span className="h-8 w-8 animate-spin rounded-full border-2 border-[var(--md-primary)] border-t-transparent" />
          </div>
        ) : (
          <TileGrid
            specimens={list}
            onToggleLiked={(id) => {
              if (requireAuth()) toggleLiked(id);
            }}
            onToggleSaved={(id) => {
              if (requireAuth()) toggleSaved(id);
            }}
            onReorder={setCustomOrder}
            sortable
          />
        )}
      </main>

      <SiteFooter showAd />

      {isMe && (
        <ProfileEditModal
          open={editOpen}
          author={author}
          onClose={() => setEditOpen(false)}
          onSaved={(updated) => {
            updateLocalProfile(updated);
            setFetchedAuthor(updated);
            if (updated.handle !== handle) {
              router.replace(`/u/${updated.handle}`);
            }
          }}
          onDeleted={() => {
            setEditOpen(false);
            void signOut().finally(() => {
              router.replace("/");
            });
          }}
        />
      )}
    </div>
  );
}
