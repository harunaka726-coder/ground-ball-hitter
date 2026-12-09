"use client";

import Link from "next/link";
import type { Author } from "@/lib/types";

interface AvatarProps {
  author: Author;
  size?: "sm" | "md" | "lg";
  link?: boolean;
  className?: string;
}

const SIZE = {
  sm: "h-7 w-7 text-[11px]",
  md: "h-9 w-9 text-sm",
  lg: "h-14 w-14 text-xl",
} as const;

export function Avatar({
  author,
  size = "sm",
  link = true,
  className = "",
}: AvatarProps) {
  const node = author.avatarUrl ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={author.avatarUrl}
      alt=""
      title={`@${author.handle}`}
      className={`inline-flex shrink-0 rounded-full object-cover ${SIZE[size]} ${className}`}
    />
  ) : (
    <span
      className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full p-1 ${SIZE[size]} ${className}`}
      style={{ backgroundColor: author.avatarColor }}
      title={`@${author.handle}`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/icon.png"
        alt=""
        className="h-full w-full object-contain"
      />
    </span>
  );

  if (!link) return node;

  return (
    <Link
      href={`/u/${author.handle}`}
      className="inline-flex rounded-full outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-primary)]"
      onClick={(e) => e.stopPropagation()}
      aria-label={`@${author.handle}`}
    >
      {node}
    </Link>
  );
}
