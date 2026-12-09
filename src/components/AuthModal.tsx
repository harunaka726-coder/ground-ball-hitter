"use client";

import { Loader2, Mail, X } from "lucide-react";
import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useI18n } from "@/lib/i18n";
import { PRIVACY_GITHUB_URL } from "./SiteFooter";

export function AuthModal() {
  const { authOpen, closeAuth, signInWithOAuth, signInWithEmail } = useAuth();
  const { t } = useI18n();
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!authOpen) return null;

  const handleOAuth = async (provider: "google" | "apple") => {
    setError(null);
    setBusy(provider);
    const err = await signInWithOAuth(provider);
    if (err) {
      setError(err);
      setBusy(null);
    }
  };

  const handleEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setError(null);
    setBusy("email");
    const err = await signInWithEmail(email);
    setBusy(null);
    if (err) {
      setError(err);
    } else {
      setSent(true);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      onClick={closeAuth}
      role="presentation"
    >
      <div
        className="w-full max-w-sm rounded-[28px] bg-white p-6 shadow-[var(--md-elevation-3)]"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={t("signIn")}
      >
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-medium text-[var(--md-on-surface)]">
            {t("signIn")}
          </h2>
          <button
            type="button"
            onClick={closeAuth}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[var(--md-on-surface-variant)] hover:bg-[var(--md-surface-container)]"
            aria-label={t("cancel")}
          >
            <X size={18} />
          </button>
        </div>

        <div className="mt-5 space-y-2.5">
          <button
            type="button"
            disabled={busy != null}
            onClick={() => void handleOAuth("google")}
            className="flex h-11 w-full items-center justify-center gap-2.5 rounded-full border border-[var(--md-outline-variant)] bg-white px-4 text-sm font-medium text-[var(--md-on-surface)] transition hover:bg-[var(--md-surface-container)] disabled:opacity-60"
          >
            {busy === "google" ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <GoogleGlyph />
            )}
            <span>{t("continueGoogle")}</span>
          </button>

          <button
            type="button"
            disabled={busy != null}
            onClick={() => void handleOAuth("apple")}
            className="flex h-11 w-full items-center justify-center gap-2.5 rounded-full bg-[#141414] px-4 text-sm font-medium text-white transition hover:bg-black disabled:opacity-60"
          >
            {busy === "apple" ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <AppleGlyph />
            )}
            <span>{t("continueApple")}</span>
          </button>
        </div>

        <div className="my-4 flex items-center gap-3 text-xs text-[var(--md-on-surface-variant)]">
          <div className="h-px flex-1 bg-[var(--md-outline-variant)]" />
          <span>or</span>
          <div className="h-px flex-1 bg-[var(--md-outline-variant)]" />
        </div>

        {sent ? (
          <p className="rounded-2xl bg-[var(--md-primary-container)] px-4 py-3 text-center text-sm text-[var(--md-on-primary-container)]">
            {t("emailSent")}
          </p>
        ) : (
          <form onSubmit={(e) => void handleEmail(e)} className="space-y-2.5">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={t("emailPlaceholder")}
              className="h-11 w-full rounded-full bg-[var(--md-surface-container)] px-4 text-sm outline-none ring-[var(--md-primary)] focus:ring-2"
            />
            <button
              type="submit"
              disabled={busy != null}
              className="flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[var(--md-primary)] px-4 text-sm font-medium text-white transition hover:brightness-105 disabled:opacity-60"
            >
              {busy === "email" ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <Mail size={16} />
              )}
              <span>{t("continueEmail")}</span>
            </button>
          </form>
        )}

        {error && (
          <p className="mt-3 text-center text-xs text-[#d93025]">{error}</p>
        )}

        <p className="mt-5 text-center text-[11px] leading-relaxed text-[var(--md-on-surface-variant)]">
          {t("agreePrefix")}{" "}
          <a
            href={`${PRIVACY_GITHUB_URL}#terms`}
            target="_blank"
            rel="noopener noreferrer"
            className="underline hover:text-[var(--md-on-surface)]"
          >
            {t("terms")}
          </a>{" "}
          &amp;{" "}
          <a
            href={PRIVACY_GITHUB_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="underline hover:text-[var(--md-on-surface)]"
          >
            {t("privacy")}
          </a>
          {t("agreeSuffix")}
        </p>
      </div>
    </div>
  );
}

function GoogleGlyph() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden>
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.3h6.45a5.52 5.52 0 0 1-2.4 3.62v3h3.88c2.27-2.09 3.56-5.17 3.56-8.65z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.07 7.93-2.91l-3.88-3c-1.07.72-2.45 1.15-4.05 1.15-3.12 0-5.76-2.1-6.7-4.93H1.3v3.1A12 12 0 0 0 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.3 14.31A7.2 7.2 0 0 1 4.92 12c0-.8.14-1.58.38-2.31v-3.1H1.3A12 12 0 0 0 0 12c0 1.94.46 3.77 1.3 5.41l4-3.1z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.76 0 3.34.61 4.58 1.8l3.43-3.43C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.3 6.59l4 3.1c.94-2.83 3.58-4.94 6.7-4.94z"
      />
    </svg>
  );
}

function AppleGlyph() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M16.36 12.7c.02 2.26 1.98 3.01 2 3.02-.02.05-.31 1.07-1.03 2.12-.62.91-1.26 1.81-2.28 1.83-1 .02-1.32-.59-2.46-.59s-1.5.57-2.44.61c-.98.04-1.72-.98-2.35-1.88-1.28-1.85-2.26-5.22-.94-7.5.65-1.13 1.82-1.85 3.09-1.87.97-.02 1.88.65 2.47.65.59 0 1.7-.8 2.86-.68.49.02 1.85.2 2.73 1.48-.07.04-1.63.95-1.61 2.81zm-1.88-5.5c.52-.63.87-1.5.77-2.37-.75.03-1.66.5-2.2 1.13-.48.55-.9 1.44-.79 2.29.84.07 1.7-.42 2.22-1.05z" />
    </svg>
  );
}
