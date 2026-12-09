"use client";

import { useI18n } from "@/lib/i18n";
import { AdSlot } from "./AdSlot";

const CONTACT = "https://forms.gle/LWqFmBoFtzxS328KA";
const WORKS = "https://harunakajima.com/";
export const PRIVACY_GITHUB_URL =
  "https://harunaka726-coder.github.io/ground-ball-hitter/privacy-policy.html";

interface SiteFooterProps {
  showAd?: boolean;
}

export function SiteFooter({ showAd = false }: SiteFooterProps) {
  const { t } = useI18n();

  return (
    <footer className="mt-auto w-full">
      {showAd && <AdSlot />}
      <div className="border-t border-[var(--md-outline-variant)] px-4 py-6">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 text-sm text-[var(--md-on-surface-variant)] sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
          <nav className="flex flex-wrap gap-x-4 gap-y-2">
            <a
              href={PRIVACY_GITHUB_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[var(--md-on-surface)]"
            >
              {t("privacy")}
            </a>
            <a
              href={CONTACT}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[var(--md-on-surface)]"
            >
              {t("contact")}
            </a>
            <a
              href={WORKS}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[var(--md-on-surface)]"
            >
              {t("otherWorks")}
            </a>
          </nav>
          <p className="text-xs">© 2026 Haru Nakajima</p>
        </div>
      </div>
    </footer>
  );
}
