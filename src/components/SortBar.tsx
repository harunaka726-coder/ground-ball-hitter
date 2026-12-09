"use client";

import { Clock3, Droplets, Layers } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import type { SortMode, TextureTag } from "@/lib/types";
import { TEXTURE_TAGS } from "@/lib/types";

interface SortBarProps {
  sortMode: SortMode;
  onSortModeChange: (mode: SortMode) => void;
  textureFilter: TextureTag | "all";
  onTextureFilterChange: (filter: TextureTag | "all") => void;
}

const SORT_OPTIONS: { id: SortMode; labelKey: "sortNewest" | "sortTexture" | "sortHue"; icon: typeof Droplets }[] =
  [
    { id: "newest", labelKey: "sortNewest", icon: Clock3 },
    { id: "texture", labelKey: "sortTexture", icon: Layers },
    { id: "hue", labelKey: "sortHue", icon: Droplets },
  ];

/** Fixed secondary row height so the grid does not jump. */
const SECONDARY_ROW = "h-11";

export function SortBar({
  sortMode,
  onSortModeChange,
  textureFilter,
  onTextureFilterChange,
}: SortBarProps) {
  const { t } = useI18n();

  return (
    <div className="border-b border-[var(--md-outline-variant)] bg-white/90">
      <div className="flex items-center gap-1 px-3 py-2 sm:px-4">
        {SORT_OPTIONS.map((opt) => {
          const active = sortMode === opt.id;
          const Icon = opt.icon;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => onSortModeChange(opt.id)}
              className={`inline-flex h-10 w-10 items-center justify-center rounded-full transition ${
                active
                  ? "bg-[var(--md-secondary-container)] text-[var(--md-on-secondary-container)]"
                  : "text-[var(--md-on-surface-variant)] hover:bg-[var(--md-surface-container)]"
              }`}
              aria-label={t(opt.labelKey)}
              title={t(opt.labelKey)}
              aria-pressed={active}
            >
              <Icon size={18} strokeWidth={active ? 2.25 : 1.75} />
            </button>
          );
        })}
      </div>

      <div
        className={`${SECONDARY_ROW} flex items-center gap-2 overflow-x-auto px-3 sm:px-4`}
      >
        {sortMode === "texture" ? (
          <>
            <Chip
              label={t("textureAll")}
              active={textureFilter === "all"}
              onClick={() => onTextureFilterChange("all")}
            />
            {TEXTURE_TAGS.map((tag) => (
              <Chip
                key={tag}
                label={tag}
                active={textureFilter === tag}
                onClick={() => onTextureFilterChange(tag)}
              />
            ))}
          </>
        ) : null}
      </div>
    </div>
  );
}

function Chip({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`shrink-0 rounded-full px-3 py-1.5 text-[12px] transition ${
        active
          ? "bg-[var(--md-primary)] text-white"
          : "bg-[var(--md-surface-container)] text-[var(--md-on-surface-variant)] hover:bg-[var(--md-surface-container-high)]"
      }`}
    >
      {label}
    </button>
  );
}
