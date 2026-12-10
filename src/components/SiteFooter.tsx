"use client";

import { useI18n } from "@/lib/i18n";
import { AdSlot } from "./AdSlot";

const CONTACT = "https://forms.gle/LWqFmBoFtzxS328KA";
const WORKS = "https://harunakajima.com/";
const SISTER_URL = "https://flyballhitter.harunakajima.com/";
export const PRIVACY_GITHUB_URL =
  "https://harunaka726-coder.github.io/ground-ball-hitter/privacy-policy.html";

interface SiteFooterProps {
  showAd?: boolean;
}

export function SiteFooter({ showAd = false }: SiteFooterProps) {
  const { t } = useI18n();

  return (
    <footer className="fixed inset-x-0 bottom-0 z-20 w-full bg-white/95 backdrop-blur-md">
      {showAd && <AdSlot />}
      <div className="border-t border-[var(--md-outline-variant)] px-4 py-2.5">
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-1 text-center text-[11px] leading-snug text-[var(--md-on-surface-variant)]">
          <nav className="flex flex-wrap items-center justify-center gap-x-3 gap-y-0.5">
            <a
              href={PRIVACY_GITHUB_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[var(--md-on-surface)]"
            >
              {t("privacy")}
            </a>
            <span aria-hidden>·</span>
            <a
              href={`${PRIVACY_GITHUB_URL}#terms`}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[var(--md-on-surface)]"
            >
              {t("terms")}
            </a>
            <span aria-hidden>·</span>
            <a
              href={CONTACT}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[var(--md-on-surface)]"
            >
              {t("contact")}
            </a>
            <span aria-hidden>·</span>
            <a
              href={WORKS}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[var(--md-on-surface)]"
            >
              {t("otherWorks")}
            </a>
            <span aria-hidden>·</span>
            <a
              href={SISTER_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-medium text-[var(--md-on-surface)]/80 transition-colors hover:text-[var(--md-primary)]"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/fbh-icon.png"
                alt=""
                className="h-3.5 w-3.5 shrink-0 object-contain"
              />
              <span>Fly-ball Hitter</span>
            </a>
          </nav>
          <p className="text-[10px]">© 2026 Haru Nakajima</p>
        </div>
      </div>
    </footer>
  );
}
