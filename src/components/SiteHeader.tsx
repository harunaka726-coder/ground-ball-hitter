"use client";

import { ArrowLeft, CircleHelp } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { CURRENT_USER_ID, getAuthor } from "@/lib/authors";
import { useI18n } from "@/lib/i18n";
import { Avatar } from "./Avatar";
import { LanguageMenu } from "./LanguageMenu";

interface SiteHeaderProps {
  showBack?: boolean;
  children?: ReactNode;
}

export function SiteHeader({ showBack = false, children }: SiteHeaderProps) {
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
          {showBack && (
            <Link
              href="/"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full text-[var(--md-on-surface-variant)] transition hover:bg-[var(--md-surface-container)]"
              aria-label={t("back")}
              title={t("back")}
            >
              <ArrowLeft size={18} />
            </Link>
          )}
          <Link
            href="/help"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full text-[var(--md-on-surface-variant)] transition hover:bg-[var(--md-surface-container)]"
            aria-label={t("help")}
            title={t("help")}
          >
            <CircleHelp size={18} />
          </Link>
          <LanguageMenu />
          <Avatar author={me} size="md" />
        </div>
      </div>
      {children}
    </header>
  );
}
