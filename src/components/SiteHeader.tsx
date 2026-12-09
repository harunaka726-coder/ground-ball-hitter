"use client";

import { CircleHelp, RotateCcw } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { CURRENT_USER_ID, getAuthor } from "@/lib/authors";
import { useI18n } from "@/lib/i18n";
import { Avatar } from "./Avatar";
import { LanguageMenu } from "./LanguageMenu";

interface SiteHeaderProps {
  showReset?: boolean;
  onReset?: () => void;
  children?: ReactNode;
}

export function SiteHeader({
  showReset = false,
  onReset,
  children,
}: SiteHeaderProps) {
  const { t } = useI18n();
  const me = getAuthor(CURRENT_USER_ID);

  return (
    <header className="sticky top-0 z-20 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-3 py-3 sm:px-4">
        <Link
          href="/"
          className="truncate text-[18px] font-medium tracking-tight text-[var(--md-on-surface)] sm:text-[20px]"
        >
          {t("appName")}
        </Link>
        <div className="flex shrink-0 items-center gap-0.5">
          <Link
            href="/help"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full text-[var(--md-on-surface-variant)] transition hover:bg-[var(--md-surface-container)]"
            aria-label={t("help")}
            title={t("help")}
          >
            <CircleHelp size={18} />
          </Link>
          <LanguageMenu />
          {showReset && onReset && (
            <button
              type="button"
              onClick={onReset}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full text-[var(--md-on-surface-variant)] transition hover:bg-[var(--md-surface-container)]"
              aria-label={t("reset")}
              title={t("reset")}
            >
              <RotateCcw size={18} />
            </button>
          )}
          <Avatar author={me} size="md" />
        </div>
      </div>
      {children}
    </header>
  );
}
