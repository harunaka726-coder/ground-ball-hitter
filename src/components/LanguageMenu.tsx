"use client";

import { Globe } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useI18n } from "@/lib/i18n";
import type { LocaleCode } from "@/lib/types";

const OPTIONS: { code: LocaleCode; key: "langAuto" | "langEn" | "langEs" | "langZh" | "langJa" }[] =
  [
    { code: "auto", key: "langAuto" },
    { code: "en", key: "langEn" },
    { code: "es", key: "langEs" },
    { code: "zh", key: "langZh" },
    { code: "ja", key: "langJa" },
  ];

export function LanguageMenu() {
  const { pref, setPref, t } = useI18n();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [open]);

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="inline-flex h-10 items-center gap-1 rounded-full px-2 text-[var(--md-on-surface-variant)] transition hover:bg-[var(--md-surface-container)]"
        aria-label={t("language")}
        aria-expanded={open}
        title={t("language")}
      >
        <Globe size={18} />
      </button>
      {open && (
        <ul className="absolute right-0 z-50 mt-1 min-w-[9.5rem] overflow-hidden rounded-2xl bg-white py-1 shadow-[var(--md-elevation-3)] ring-1 ring-[var(--md-outline-variant)]">
          {OPTIONS.map((opt) => (
            <li key={opt.code}>
              <button
                type="button"
                onClick={() => {
                  setPref(opt.code);
                  setOpen(false);
                }}
                className={`flex w-full px-3 py-2 text-left text-sm transition hover:bg-[var(--md-surface-container)] ${
                  pref === opt.code
                    ? "font-medium text-[var(--md-primary)]"
                    : "text-[var(--md-on-surface)]"
                }`}
              >
                {t(opt.key)}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
