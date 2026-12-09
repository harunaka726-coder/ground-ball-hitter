"use client";

import { Bookmark, Heart, Share2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { getAuthor } from "@/lib/authors";
import { useI18n } from "@/lib/i18n";
import { shareSpecimen } from "@/lib/share";
import type { Specimen } from "@/lib/types";
import { Avatar } from "./Avatar";

interface TileGridProps {
  specimens: Specimen[];
  onToggleLiked: (id: string) => void;
  onToggleSaved: (id: string) => void;
}

export function TileGrid({
  specimens,
  onToggleLiked,
  onToggleSaved,
}: TileGridProps) {
  const router = useRouter();
  const { t } = useI18n();

  if (specimens.length === 0) {
    return (
      <div className="flex flex-1 items-center justify-center px-6 py-24 text-[var(--md-on-surface-variant)]">
        <span className="text-sm">—</span>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-3 gap-0 sm:grid-cols-5 lg:grid-cols-6">
      {specimens.map((specimen) => {
        const author = getAuthor(specimen.authorId);

        return (
          <article
            key={specimen.id}
            className="group relative aspect-square overflow-hidden bg-[var(--md-surface-container)]"
          >
            <button
              type="button"
              onClick={() => router.push(`/p/${specimen.id}`)}
              className="absolute inset-0 z-0 outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--md-primary)]"
              aria-label={specimen.texture}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={specimen.imageDataUrl}
                alt=""
                className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.02]"
                loading="lazy"
              />
            </button>

            <div className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-t from-black/45 via-transparent to-black/25 opacity-0 transition-opacity duration-200 group-hover:pointer-events-auto group-hover:opacity-100 group-focus-within:pointer-events-auto group-focus-within:opacity-100">
              <div className="absolute left-2 top-2">
                <Avatar author={author} size="sm" />
              </div>

              <div className="absolute bottom-2 right-2 flex items-center gap-1">
                <IconAction
                  label={specimen.liked ? t("unlike") : t("like")}
                  active={specimen.liked}
                  onClick={() => onToggleLiked(specimen.id)}
                >
                  <Heart
                    size={16}
                    fill={specimen.liked ? "currentColor" : "none"}
                  />
                </IconAction>
                <IconAction
                  label={specimen.saved ? t("unsave") : t("save")}
                  active={specimen.saved}
                  onClick={() => onToggleSaved(specimen.id)}
                >
                  <Bookmark
                    size={16}
                    fill={specimen.saved ? "currentColor" : "none"}
                  />
                </IconAction>
                <IconAction
                  label={t("share")}
                  onClick={() => void shareSpecimen(specimen.id)}
                >
                  <Share2 size={16} />
                </IconAction>
              </div>

              <Link
                href={`/u/${author.handle}`}
                className="absolute bottom-2 left-2 max-w-[55%] truncate rounded-full bg-black/35 px-2 py-0.5 text-[11px] text-white/95 backdrop-blur-sm"
                onClick={(e) => e.stopPropagation()}
              >
                @{author.handle}
              </Link>
            </div>
          </article>
        );
      })}
    </div>
  );
}

function IconAction({
  children,
  label,
  onClick,
  active = false,
}: {
  children: ReactNode;
  label: string;
  onClick: () => void;
  active?: boolean;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      className={`inline-flex h-8 w-8 items-center justify-center rounded-full backdrop-blur-md transition ${
        active
          ? "bg-white text-[var(--md-primary)]"
          : "bg-white/90 text-[var(--md-on-surface)] hover:bg-white"
      }`}
    >
      {children}
    </button>
  );
}
