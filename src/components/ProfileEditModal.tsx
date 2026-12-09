"use client";

import { Camera, Loader2, Trash2, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useI18n } from "@/lib/i18n";
import { cropSquareAndStripExif } from "@/lib/image";
import { MAX_UPLOAD_BYTES } from "@/lib/limits";
import { deleteOwnAccount, updateProfile } from "@/lib/supabase/data";
import type { Author } from "@/lib/types";
import { BaseballGlyph } from "./BaseballGlyph";

const AVATAR_COLORS = [
  "#2F3E2E",
  "#556B2F",
  "#8A9A5B",
  "#7B4B2A",
  "#E7DDC8",
];

const HANDLE_RE = /^[a-z0-9_]{3,24}$/;

interface ProfileEditModalProps {
  open: boolean;
  author: Author;
  onClose: () => void;
  onSaved: (updated: Author) => void;
  onDeleted: () => void;
}

export function ProfileEditModal({
  open,
  author,
  onClose,
  onSaved,
  onDeleted,
}: ProfileEditModalProps) {
  const { t } = useI18n();
  const fileRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState(author.name);
  const [handle, setHandle] = useState(author.handle);
  const [avatarColor, setAvatarColor] = useState(author.avatarColor);
  // undefined = keep existing, null = remove, dataURL = new image
  const [avatarDraft, setAvatarDraft] = useState<string | null | undefined>(
    undefined,
  );
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setName(author.name);
    setHandle(author.handle);
    setAvatarColor(author.avatarColor);
    setAvatarDraft(undefined);
    setError(null);
    setSaving(false);
    setDeleting(false);
    setConfirmDelete(false);
  }, [open, author]);

  if (!open) return null;

  const previewUrl =
    avatarDraft === undefined ? author.avatarUrl : avatarDraft ?? undefined;

  const handleFile = async (file: File | null) => {
    if (!file) return;
    setError(null);
    if (file.size > MAX_UPLOAD_BYTES) {
      setError(t("fileTooLarge"));
      return;
    }
    try {
      const cropped = await cropSquareAndStripExif(file, 256);
      setAvatarDraft(cropped);
    } catch {
      setError(t("saveFailed"));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const cleanName = name.trim();
    const cleanHandle = handle.trim().toLowerCase();
    if (!cleanName) return;
    if (!HANDLE_RE.test(cleanHandle)) {
      setError(t("handleInvalid"));
      return;
    }

    setSaving(true);
    try {
      const updated = await updateProfile(author.id, {
        name: cleanName,
        handle: cleanHandle,
        avatarColor,
        avatarDataUrl: avatarDraft,
      });
      onSaved(updated);
      onClose();
    } catch (err) {
      const code =
        err && typeof err === "object" && "code" in err
          ? String((err as { code: unknown }).code)
          : "";
      if (code === "23505") {
        setError(t("handleTaken"));
      } else {
        setError(t("saveFailed"));
      }
      setSaving(false);
    }
  };

  const handleDeleteAccount = async () => {
    setError(null);
    setDeleting(true);
    try {
      await deleteOwnAccount(author.id);
      onDeleted();
    } catch {
      setError(t("saveFailed"));
      setDeleting(false);
      setConfirmDelete(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-[2px]"
      onClick={onClose}
      role="presentation"
    >
      <div
        className="relative w-full max-w-sm rounded-[28px] bg-white p-6 text-[var(--md-on-surface)] shadow-[var(--md-elevation-3)]"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={t("editProfile")}
      >
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-medium">{t("editProfile")}</h2>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[var(--md-on-surface-variant)] hover:bg-[var(--md-surface-container)]"
            aria-label={t("cancel")}
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={(e) => void handleSubmit(e)} className="mt-5 space-y-4">
          <div className="flex flex-col items-center gap-3">
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="group relative h-20 w-20 overflow-hidden rounded-full outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-primary)]"
              aria-label={t("changeAvatar")}
              title={t("changeAvatar")}
            >
              {previewUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={previewUrl}
                  alt=""
                  className="h-full w-full object-cover"
                />
              ) : (
                <span
                  className="flex h-full w-full items-center justify-center"
                  style={{ backgroundColor: avatarColor }}
                >
                  <BaseballGlyph color={avatarColor} />
                </span>
              )}
              <span className="absolute inset-0 flex items-center justify-center bg-black/35 text-white opacity-0 transition group-hover:opacity-100">
                <Camera size={20} />
              </span>
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => void handleFile(e.target.files?.[0] ?? null)}
            />

            <div className="flex items-center gap-2">
              {AVATAR_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setAvatarColor(c)}
                  className={`h-6 w-6 rounded-full transition ${
                    avatarColor === c ? "ring-2 ring-[var(--md-primary)] ring-offset-2" : ""
                  }`}
                  style={{ backgroundColor: c }}
                  aria-label={c}
                />
              ))}
              {previewUrl && (
                <button
                  type="button"
                  onClick={() => setAvatarDraft(null)}
                  className="ml-1 inline-flex h-7 w-7 items-center justify-center rounded-full text-[var(--md-on-surface-variant)] hover:bg-[var(--md-surface-container)]"
                  aria-label={t("removeAvatar")}
                  title={t("removeAvatar")}
                >
                  <Trash2 size={14} />
                </button>
              )}
            </div>
          </div>

          <label className="block">
            <span className="mb-1 block text-xs text-[var(--md-on-surface-variant)]">
              {t("displayName")}
            </span>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={40}
              required
              className="w-full rounded-2xl bg-[var(--md-surface-container)] px-3.5 py-2.5 text-sm outline-none ring-[var(--md-primary)] focus:ring-2"
            />
          </label>

          <label className="block">
            <span className="mb-1 block text-xs text-[var(--md-on-surface-variant)]">
              {t("handle")}
            </span>
            <div className="flex items-center rounded-2xl bg-[var(--md-surface-container)] px-3.5 py-2.5 text-sm focus-within:ring-2 focus-within:ring-[var(--md-primary)]">
              <span className="text-[var(--md-on-surface-variant)]">@</span>
              <input
                value={handle}
                onChange={(e) => setHandle(e.target.value.toLowerCase())}
                maxLength={24}
                required
                className="min-w-0 flex-1 bg-transparent pl-0.5 font-mono text-sm outline-none"
              />
            </div>
          </label>

          {error && <p className="text-xs text-[#d93025]">{error}</p>}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full px-4 py-2 text-sm text-[var(--md-on-surface-variant)] hover:bg-[var(--md-surface-container)]"
            >
              {t("cancel")}
            </button>
            <button
              type="submit"
              disabled={saving || deleting}
              className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[var(--md-primary)] px-5 py-2 text-sm font-medium text-white transition hover:brightness-105 disabled:opacity-60"
            >
              {saving && <Loader2 size={14} className="animate-spin" />}
              {t("saveChanges")}
            </button>
          </div>
        </form>

        <div className="mt-5 border-t border-[var(--md-outline-variant)] pt-4">
          {!confirmDelete ? (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="text-xs text-[#d93025] hover:underline"
            >
              {t("deleteAccount")}
            </button>
          ) : (
            <div className="space-y-2.5">
              <p className="text-xs font-medium text-[#d93025]">
                {t("confirmDeleteAccount")}
              </p>
              <p className="text-xs leading-relaxed text-[var(--md-on-surface-variant)]">
                {t("confirmDeleteAccountBody")}
              </p>
              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  disabled={deleting}
                  onClick={() => setConfirmDelete(false)}
                  className="rounded-full px-3 py-1.5 text-xs text-[var(--md-on-surface-variant)] hover:bg-[var(--md-surface-container)]"
                >
                  {t("cancel")}
                </button>
                <button
                  type="button"
                  disabled={deleting}
                  onClick={() => void handleDeleteAccount()}
                  className="inline-flex items-center gap-1 rounded-full bg-[#d93025] px-3.5 py-1.5 text-xs font-medium text-white hover:brightness-105 disabled:opacity-60"
                >
                  {deleting && <Loader2 size={12} className="animate-spin" />}
                  {t("deleteAccount")}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
