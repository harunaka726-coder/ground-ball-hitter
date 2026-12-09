"use client";

import { Clock3, Droplets, Layers, RotateCcw } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import type { SortMode, TextureTag } from "@/lib/types";
import { TEXTURE_TAGS } from "@/lib/types";

interface SortBarProps {
  sortModes: SortMode[];
  onToggleMode: (mode: SortMode) => void;
  selectedTextures: TextureTag[];
  onToggleTexture: (tag: TextureTag) => void;
  onClearTextures: () => void;
  onReset: () => void;
}

const SORT_OPTIONS: {
  id: SortMode;
  labelKey: "sortNewest" | "sortTexture" | "sortHue";
  icon: typeof Droplets;
}[] = [
  { id: "newest", labelKey: "sortNewest", icon: Clock3 },
  { id: "texture", labelKey: "sortTexture", icon: Layers },
  { id: "hue", labelKey: "sortHue", icon: Droplets },
];

const SECONDARY_ROW = "h-11";

export function SortBar({
  sortModes,
  onToggleMode,
  selectedTextures,
  onToggleTexture,
  onClearTextures,
  onReset,
}: SortBarProps) {
  const { t, textureLabel } = useI18n();
  const showTextures = sortModes.includes("texture");

  return (
    <div className="border-b border-[var(--md-outline-variant)] bg-white/90">
      <div className="flex items-center gap-1 px-3 py-2 sm:px-4">
        {SORT_OPTIONS.map((opt) => {
          const active = sortModes.includes(opt.id);
          const Icon = opt.icon;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => onToggleMode(opt.id)}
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
        <button
          type="button"
          onClick={onReset}
          className="ml-auto inline-flex h-10 w-10 items-center justify-center rounded-full text-[var(--md-on-surface-variant)] transition hover:bg-[var(--md-surface-container)]"
          aria-label={t("reset")}
          title={t("reset")}
        >
          <RotateCcw size={18} />
        </button>
      </div>

      <div
        className={`${SECONDARY_ROW} flex items-center gap-2 overflow-x-auto px-3 sm:px-4`}
      >
        {showTextures ? (
          <>
            <Chip
              label={t("textureAll")}
              active={selectedTextures.length === 0}
              onClick={onClearTextures}
            />
            {TEXTURE_TAGS.map((tag) => (
              <Chip
                key={tag}
                label={textureLabel(tag)}
                active={selectedTextures.includes(tag)}
                onClick={() => onToggleTexture(tag)}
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
