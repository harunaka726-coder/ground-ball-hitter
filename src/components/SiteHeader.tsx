"use client";

import { ArrowLeft, CircleHelp, LogIn } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useI18n } from "@/lib/i18n";
import { Avatar } from "./Avatar";
import { LanguageMenu } from "./LanguageMenu";

interface SiteHeaderProps {
  showBack?: boolean;
  children?: ReactNode;
}

export function SiteHeader({ showBack = false, children }: SiteHeaderProps) {
  const { t } = useI18n();
  const { user, profile, openAuth } = useAuth();

  return (
    <header className="sticky top-0 z-20 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-3 py-3 sm:px-4">
        <Link
          href="/"
          className="inline-flex min-w-0 items-end gap-1.5 text-[18px] leading-none font-medium tracking-tight text-[var(--md-on-surface)] sm:text-[20px]"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/icon.png"
            alt=""
            className="h-8 w-8 shrink-0 translate-y-[7px] object-contain"
          />
          <span className="truncate">{t("appName")}</span>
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
          {user && profile ? (
            <Avatar author={profile} size="md" />
          ) : user ? (
            <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--md-surface-container)]" />
          ) : (
            <button
              type="button"
              onClick={openAuth}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full text-[var(--md-primary)] transition hover:bg-[var(--md-surface-container)]"
              aria-label={t("signIn")}
              title={t("signIn")}
            >
              <LogIn size={19} />
            </button>
          )}
        </div>
      </div>
      {children}
    </header>
  );
}
