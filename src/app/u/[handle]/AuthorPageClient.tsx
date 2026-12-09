"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useMemo, useState } from "react";
import { Avatar } from "@/components/Avatar";
import { SiteHeader } from "@/components/SiteHeader";
import { TileGrid } from "@/components/TileGrid";
import { useSpecimens } from "@/hooks/useSpecimens";
import { CURRENT_USER_ID, getAuthorByHandle } from "@/lib/authors";
import { useI18n } from "@/lib/i18n";

type Tab = "posts" | "liked" | "saved";

export function AuthorPageClient() {
  const params = useParams<{ handle: string }>();
  const handle = params.handle;
  const author = getAuthorByHandle(handle);
  const { t } = useI18n();
  const {
    ready,
    byAuthor,
    likedByMe,
    savedByMe,
    toggleLiked,
    toggleSaved,
    isFollowing,
    toggleFollow,
    prefs,
    unblockAuthor,
  } = useSpecimens();

  const isMe = author?.id === CURRENT_USER_ID;
  const [tab, setTab] = useState<Tab>("posts");

  const posts = useMemo(
    () => (author ? byAuthor(author.id) : []),
    [author, byAuthor],
  );
  const liked = useMemo(() => likedByMe(), [likedByMe]);
  const saved = useMemo(() => savedByMe(), [savedByMe]);

  const list =
    isMe && tab === "liked"
      ? liked
      : isMe && tab === "saved"
        ? saved
        : posts;

  const blocked =
    author != null && prefs.blockedAuthorIds.includes(author.id);
  const following = author != null && isFollowing(author.id);

  if (!author) {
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
        {!isMe && (
          <button
            type="button"
            onClick={() =>
              blocked ? unblockAuthor(author.id) : toggleFollow(author.id)
            }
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
        <div className="mx-auto flex w-full max-w-6xl gap-1 border-b border-[var(--md-outline-variant)] px-3">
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
              onClick={() => setTab(item.id)}
              className={`px-3 py-2.5 text-sm transition ${
                tab === item.id
                  ? "border-b-2 border-[var(--md-primary)] font-medium text-[var(--md-on-surface)]"
                  : "text-[var(--md-on-surface-variant)]"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      )}

      <main className="mx-auto w-full max-w-6xl flex-1 pb-12">
        {!ready ? (
          <div className="flex justify-center py-24">
            <span className="h-8 w-8 animate-spin rounded-full border-2 border-[var(--md-primary)] border-t-transparent" />
          </div>
        ) : blocked ? (
          <div className="px-6 py-16 text-center text-sm text-[var(--md-on-surface-variant)]">
            {t("blocked")}
          </div>
        ) : (
          <TileGrid
            specimens={list}
            onToggleLiked={toggleLiked}
            onToggleSaved={toggleSaved}
          />
        )}
      </main>
    </div>
  );
}
