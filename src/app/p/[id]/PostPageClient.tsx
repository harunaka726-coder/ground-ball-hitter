"use client";

import {
  ArrowLeft,
  Bookmark,
  Check,
  Copy,
  Heart,
  Share2,
  Trash2,
} from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Avatar } from "@/components/Avatar";
import { useSpecimens } from "@/hooks/useSpecimens";
import { CURRENT_USER_ID, getAuthor } from "@/lib/authors";
import { useI18n } from "@/lib/i18n";
import { shareSpecimen } from "@/lib/share";

export function PostPageClient() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const router = useRouter();
  const { t, locale } = useI18n();
  const {
    ready,
    getById,
    toggleLiked,
    toggleSaved,
    deleteSpecimen,
  } = useSpecimens();
  const [copied, setCopied] = useState<string | null>(null);

  const specimen = getById(id);

  useEffect(() => {
    if (!copied) return;
    const tmr = window.setTimeout(() => setCopied(null), 1200);
    return () => window.clearTimeout(tmr);
  }, [copied]);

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

  const author = getAuthor(specimen.authorId);
  const isMine = specimen.authorId === CURRENT_USER_ID;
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
        <Link href={`/u/${author.handle}`} className="flex min-w-0 items-center gap-2">
          <Avatar author={author} size="sm" link={false} />
          <span className="truncate text-sm font-medium">@{author.handle}</span>
        </Link>
        <div className="ml-auto flex items-center">
          {isMine && (
            <button
              type="button"
              onClick={() => {
                deleteSpecimen(specimen.id);
                router.push("/");
              }}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full text-[var(--md-on-surface-variant)] hover:bg-[var(--md-surface-container)]"
              aria-label={t("delete")}
              title={t("delete")}
            >
              <Trash2 size={18} />
            </button>
          )}
        </div>
      </header>

      <main className="mx-auto w-full max-w-lg flex-1 pb-10">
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
            onClick={() => toggleLiked(specimen.id)}
            className={`inline-flex h-11 w-11 items-center justify-center rounded-full ${
              specimen.liked ? "text-[var(--md-primary)]" : ""
            }`}
          >
            <Heart
              size={22}
              fill={specimen.liked ? "currentColor" : "none"}
            />
          </button>
          <button
            type="button"
            aria-label={specimen.saved ? t("unsave") : t("save")}
            onClick={() => toggleSaved(specimen.id)}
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
          <span className="ml-auto pr-3 font-mono text-xs text-[var(--md-on-surface-variant)]">
            {specimen.likeCount}
          </span>
        </div>

        <div className="space-y-4 px-4">
          <div className="inline-flex rounded-full bg-[var(--md-secondary-container)] px-3 py-1 text-xs">
            {specimen.texture}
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
        </div>
      </main>
    </div>
  );
}
