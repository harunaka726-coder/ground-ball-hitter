"use client";

import {
  ArrowLeft,
  Bookmark,
  Check,
  Copy,
  EyeOff,
  Flag,
  Heart,
  MoreHorizontal,
  Share2,
  Trash2,
  UserX,
} from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Avatar } from "@/components/Avatar";
import { SiteFooter } from "@/components/SiteFooter";
import { useAuth } from "@/hooks/useAuth";
import { useSpecimens } from "@/hooks/useSpecimens";
import { useI18n } from "@/lib/i18n";
import { shareSpecimen } from "@/lib/share";

const CONTACT = "https://forms.gle/LWqFmBoFtzxS328KA";

export function PostPageClient() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const router = useRouter();
  const { t, locale, textureLabel } = useI18n();
  const { user, requireAuth } = useAuth();
  const {
    ready,
    getById,
    toggleLiked,
    toggleSaved,
    deleteSpecimen,
    hidePost,
    blockAuthor,
    addComment,
    deleteComment,
  } = useSpecimens();

  const [copied, setCopied] = useState<string | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [toast, setToast] = useState<string | null>(null);
  const [confirmState, setConfirmState] = useState<
    | { kind: "post" }
    | { kind: "comment"; commentId: string }
    | null
  >(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const specimen = getById(id);

  useEffect(() => {
    if (!copied) return;
    const tmr = window.setTimeout(() => setCopied(null), 1200);
    return () => window.clearTimeout(tmr);
  }, [copied]);

  useEffect(() => {
    if (!toast) return;
    const tmr = window.setTimeout(() => setToast(null), 1800);
    return () => window.clearTimeout(tmr);
  }, [toast]);

  useEffect(() => {
    if (!menuOpen) return;
    const onDoc = (e: MouseEvent) => {
      if (!menuRef.current?.contains(e.target as Node)) setMenuOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [menuOpen]);

  if (!ready) {
    return (
      <div className="flex min-h-full flex-1 items-center justify-center bg-white">
        <span className="h-8 w-8 animate-spin rounded-full border-2 border-[var(--md-primary)] border-t-transparent" />
      </div>
    );
  }

  if (!specimen) {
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

  const author = specimen.author;
  const isMine = !!user && specimen.authorId === user.id;
  const dateLabel = new Intl.DateTimeFormat(locale, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(specimen.collectedAt));

  const copyHex = async (hex: string) => {
    try {
      await navigator.clipboard.writeText(hex);
      setCopied(hex);
    } catch {
      setCopied(hex);
    }
  };

  const submitComment = () => {
    if (!requireAuth()) return;
    addComment(specimen.id, commentText);
    setCommentText("");
  };

  return (
    <div className="flex min-h-full flex-1 flex-col bg-white text-[var(--md-on-surface)]">
      <header className="sticky top-0 z-20 flex items-center gap-2 border-b border-[var(--md-outline-variant)] bg-white/90 px-2 py-2 backdrop-blur-md">
        <button
          type="button"
          onClick={() => router.back()}
          className="inline-flex h-10 w-10 items-center justify-center rounded-full hover:bg-[var(--md-surface-container)]"
          aria-label={t("back")}
        >
          <ArrowLeft size={20} />
        </button>
        <Link
          href={`/u/${author.handle}`}
          className="flex min-w-0 items-center gap-2"
        >
          <Avatar author={author} size="sm" link={false} />
          <span className="truncate text-sm font-medium">@{author.handle}</span>
        </Link>
        <div className="relative ml-auto" ref={menuRef}>
          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full hover:bg-[var(--md-surface-container)]"
            aria-label={t("more")}
          >
            <MoreHorizontal size={20} />
          </button>
          {menuOpen && (
            <ul className="absolute right-0 z-30 mt-1 min-w-[12rem] overflow-hidden rounded-2xl bg-white py-1 shadow-[var(--md-elevation-3)] ring-1 ring-[var(--md-outline-variant)]">
              <MenuItem
                icon={<EyeOff size={16} />}
                label={t("hidePost")}
                onClick={() => {
                  setMenuOpen(false);
                  if (!requireAuth()) return;
                  hidePost(specimen.id);
                  setToast(t("hidden"));
                  setMenuOpen(false);
                  router.push("/");
                }}
              />
              {!isMine && (
                <MenuItem
                  icon={<UserX size={16} />}
                  label={t("blockUser")}
                  onClick={() => {
                    setMenuOpen(false);
                    if (!requireAuth()) return;
                    blockAuthor(specimen.authorId);
                    setToast(t("blocked"));
                    setMenuOpen(false);
                    router.push("/");
                  }}
                />
              )}
              <MenuItem
                icon={<Flag size={16} />}
                label={t("report")}
                onClick={() => {
                  setMenuOpen(false);
                  setToast(t("reported"));
                  window.open(
                    `${CONTACT}?usp=pp_url&entry.1=${encodeURIComponent(specimen.id)}`,
                    "_blank",
                    "noopener,noreferrer",
                  );
                }}
              />
              {isMine && (
                <MenuItem
                  icon={<Trash2 size={16} />}
                  label={t("delete")}
                  onClick={() => {
                    setMenuOpen(false);
                    setConfirmState({ kind: "post" });
                  }}
                />
              )}
            </ul>
          )}
        </div>
      </header>

      <main className="mx-auto w-full max-w-lg flex-1 pb-36">
        <div className="aspect-square bg-[var(--md-surface-container)]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={specimen.imageDataUrl}
            alt=""
            className="h-full w-full object-cover"
          />
        </div>

        <div className="flex items-center gap-1 px-2 py-2">
          <button
            type="button"
            aria-label={specimen.liked ? t("unlike") : t("like")}
            onClick={() => {
              if (requireAuth()) toggleLiked(specimen.id);
            }}
            className={`inline-flex h-11 items-center gap-1.5 rounded-full px-3 ${
              specimen.liked ? "text-[var(--md-primary)]" : ""
            }`}
          >
            <Heart
              size={22}
              fill={specimen.liked ? "currentColor" : "none"}
            />
            {specimen.likeCount > 0 && (
              <span className="font-mono text-sm">{specimen.likeCount}</span>
            )}
          </button>
          <button
            type="button"
            aria-label={specimen.saved ? t("unsave") : t("save")}
            onClick={() => {
              if (requireAuth()) toggleSaved(specimen.id);
            }}
            className={`inline-flex h-11 w-11 items-center justify-center rounded-full ${
              specimen.saved ? "text-[var(--md-primary)]" : ""
            }`}
          >
            <Bookmark
              size={22}
              fill={specimen.saved ? "currentColor" : "none"}
            />
          </button>
          <button
            type="button"
            aria-label={t("share")}
            onClick={() => void shareSpecimen(specimen.id)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full"
          >
            <Share2 size={22} />
          </button>
        </div>

        <div className="space-y-4 px-4">
          <div className="inline-flex rounded-full bg-[var(--md-secondary-container)] px-3 py-1 text-xs">
            {textureLabel(specimen.texture)}
          </div>

          <dl className="space-y-3 text-sm">
            <div>
              <dt className="text-xs text-[var(--md-on-surface-variant)]">
                {t("capturedAt")}
              </dt>
              <dd className="mt-0.5">{dateLabel}</dd>
            </div>
            {specimen.location && (
              <div>
                <dt className="text-xs text-[var(--md-on-surface-variant)]">
                  {t("location")}
                </dt>
                <dd className="mt-0.5">{specimen.location}</dd>
              </div>
            )}
            {specimen.memo && (
              <div>
                <dt className="text-xs text-[var(--md-on-surface-variant)]">
                  {t("memo")}
                </dt>
                <dd className="mt-0.5 whitespace-pre-wrap leading-relaxed">
                  {specimen.memo}
                </dd>
              </div>
            )}
          </dl>

          <div className="space-y-2 pt-2">
            <p className="text-xs text-[var(--md-on-surface-variant)]">
              {t("palette")}
            </p>
            {[
              { label: t("dominant"), hex: specimen.palette.dominant },
              { label: t("accent"), hex: specimen.palette.accent },
            ].map((row) => (
              <button
                key={row.label}
                type="button"
                onClick={() => void copyHex(row.hex)}
                className="flex w-full items-center gap-3 rounded-2xl bg-[var(--md-surface-container)] px-3 py-2.5 text-left"
              >
                <span
                  className="h-9 w-9 shrink-0 rounded-xl"
                  style={{ backgroundColor: row.hex }}
                />
                <span className="min-w-0 flex-1">
                  <span className="block text-[11px] text-[var(--md-on-surface-variant)]">
                    {row.label}
                  </span>
                  <span className="font-mono text-sm">{row.hex}</span>
                </span>
                {copied === row.hex ? (
                  <Check size={16} className="text-[var(--md-primary)]" />
                ) : (
                  <Copy
                    size={16}
                    className="text-[var(--md-on-surface-variant)]"
                  />
                )}
              </button>
            ))}
          </div>

          <section className="border-t border-[var(--md-outline-variant)] pt-4">
            <h2 className="text-sm font-medium">{t("comments")}</h2>
            <ul className="mt-3 space-y-3">
              {(specimen.comments ?? []).map((c) => {
                const ca = c.author;
                const ownComment = !!user && c.authorId === user.id;
                return (
                  <li key={c.id} className="flex items-start gap-2 text-sm">
                    <Avatar author={ca} size="sm" />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs text-[var(--md-on-surface-variant)]">
                        @{ca.handle}
                      </p>
                      <p className="mt-0.5 whitespace-pre-wrap">{c.text}</p>
                    </div>
                    {ownComment && (
                      <button
                        type="button"
                        onClick={() =>
                          setConfirmState({ kind: "comment", commentId: c.id })
                        }
                        className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[var(--md-on-surface-variant)] hover:bg-[var(--md-surface-container)]"
                        aria-label={t("delete")}
                        title={t("delete")}
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
            <div className="mt-3 flex gap-2">
              <input
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder={t("addComment")}
                className="min-w-0 flex-1 rounded-full bg-[var(--md-surface-container)] px-3 py-2.5 text-sm outline-none ring-[var(--md-primary)] focus:ring-2"
                onKeyDown={(e) => {
                  if (e.key === "Enter") submitComment();
                }}
              />
              <button
                type="button"
                onClick={submitComment}
                className="rounded-full bg-[var(--md-primary)] px-4 text-sm text-white"
              >
                {t("send")}
              </button>
            </div>
          </section>
        </div>
      </main>

      {confirmState && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          onClick={() => setConfirmState(null)}
          role="presentation"
        >
          <div
            className="w-full max-w-xs rounded-[28px] bg-white p-6 shadow-[var(--md-elevation-3)]"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
          >
            <p className="text-base font-medium text-[var(--md-on-surface)]">
              {confirmState.kind === "post"
                ? t("confirmDeletePost")
                : t("confirmDeleteComment")}
            </p>
            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmState(null)}
                className="rounded-full px-4 py-2 text-sm text-[var(--md-on-surface-variant)] hover:bg-[var(--md-surface-container)]"
              >
                {t("cancel")}
              </button>
              <button
                type="button"
                onClick={() => {
                  if (confirmState.kind === "post") {
                    deleteSpecimen(specimen.id);
                    setConfirmState(null);
                    router.push("/");
                  } else {
                    deleteComment(specimen.id, confirmState.commentId);
                    setConfirmState(null);
                  }
                }}
                className="rounded-full bg-[#d93025] px-4 py-2 text-sm text-white hover:brightness-105"
              >
                {t("delete")}
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div className="fixed bottom-28 left-1/2 z-50 -translate-x-1/2 rounded-full bg-[#202124] px-4 py-2 text-xs text-white shadow-lg">
          {toast}
        </div>
      )}

      <SiteFooter showAd />
    </div>
  );
}

function MenuItem({
  icon,
  label,
  onClick,
}: {
  icon: ReactNode;
  label: string;
  onClick: () => void;
}) {
  return (
    <li>
      <button
        type="button"
        onClick={onClick}
        className="flex w-full items-center gap-2 px-3 py-2.5 text-left text-sm hover:bg-[var(--md-surface-container)]"
      >
        {icon}
        {label}
      </button>
    </li>
  );
}
