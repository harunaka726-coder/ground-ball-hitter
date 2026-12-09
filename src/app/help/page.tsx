"use client";

import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { useI18n } from "@/lib/i18n";

export default function HelpPage() {
  const { t } = useI18n();

  const sections = [
    { title: t("howTo1Title"), body: t("howTo1Body") },
    { title: t("howTo2Title"), body: t("howTo2Body") },
    { title: t("howTo3Title"), body: t("howTo3Body") },
    { title: t("howTo4Title"), body: t("howTo4Body") },
  ];

  return (
    <div className="flex min-h-full flex-1 flex-col bg-white text-[var(--md-on-surface)]">
      <SiteHeader showBack />
      <main className="mx-auto w-full max-w-2xl flex-1 px-4 pb-36 pt-8">
        <h1 className="text-2xl font-medium">{t("howToTitle")}</h1>
        <div className="mt-8 space-y-8">
          {sections.map((s, i) => (
            <section key={s.title}>
              <h2 className="text-base font-medium">
                <span className="mr-2 font-mono text-[var(--md-on-surface-variant)]">
                  {String(i + 1).padStart(2, "0")}
                </span>
                {s.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[var(--md-on-surface-variant)]">
                {s.body}
              </p>
            </section>
          ))}
        </div>
      </main>
      <SiteFooter showAd />
    </div>
  );
}
