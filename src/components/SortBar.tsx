"use client";

import { Clock3, Droplets, Layers, RotateCcw } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useI18n } from "@/lib/i18n";
import type { SortMode, TextureTag } from "@/lib/types";
import { TEXTURE_TAGS } from "@/lib/types";
import { HueRangeSlider } from "./HueRangeSlider";

interface SortBarProps {
  sortModes: SortMode[];
  onToggleMode: (mode: SortMode) => void;
  selectedTextures: TextureTag[];
  onToggleTexture: (tag: TextureTag) => void;
  onClearTextures: () => void;
  hueRange: [number, number];
  onHueRangeChange: (range: [number, number]) => void;
  onReset: () => void;
}

type OpenPanel = "texture" | "hue" | null;

export function SortBar({
  sortModes,
  onToggleMode,
  selectedTextures,
  onToggleTexture,
  onClearTextures,
  hueRange,
  onHueRangeChange,
  onReset,
}: SortBarProps) {
  const { t, textureLabel } = useI18n();
  const [panel, setPanel] = useState<OpenPanel>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!panel) return;
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node;
      if (
        panelRef.current?.contains(target) ||
        triggerRef.current?.contains(target)
      ) {
        return;
      }
      setPanel(null);
    };
    window.addEventListener("pointerdown", onPointerDown, true);
    return () => window.removeEventListener("pointerdown", onPointerDown, true);
  }, [panel]);

  const newestActive = sortModes.includes("newest");
  const textureActive =
    sortModes.includes("texture") || selectedTextures.length > 0;
  const hueActive =
    sortModes.includes("hue") || hueRange[0] > 0 || hueRange[1] < 360;

  return (
    <div className="relative border-b border-[var(--md-outline-variant)] bg-white/90">
      <div className="flex items-center gap-1 px-3 py-2 sm:px-4">
        <div ref={triggerRef} className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => {
              onToggleMode("newest");
              setPanel(null);
            }}
            className={`inline-flex h-10 w-10 items-center justify-center rounded-full transition ${
              newestActive
                ? "bg-[var(--md-secondary-container)] text-[var(--md-on-secondary-container)]"
                : "text-[var(--md-on-surface-variant)] hover:bg-[var(--md-surface-container)]"
            }`}
            aria-label={t("sortNewest")}
            title={t("sortNewest")}
            aria-pressed={newestActive}
          >
            <Clock3 size={18} strokeWidth={newestActive ? 2.25 : 1.75} />
          </button>

          <button
            type="button"
            onClick={() =>
              setPanel((p) => (p === "texture" ? null : "texture"))
            }
            className={`relative inline-flex h-10 w-10 items-center justify-center rounded-full transition ${
              textureActive || panel === "texture"
                ? "bg-[var(--md-secondary-container)] text-[var(--md-on-secondary-container)]"
                : "text-[var(--md-on-surface-variant)] hover:bg-[var(--md-surface-container)]"
            }`}
            aria-label={t("sortTexture")}
            title={t("sortTexture")}
            aria-expanded={panel === "texture"}
          >
            <Layers size={18} strokeWidth={textureActive ? 2.25 : 1.75} />
            {selectedTextures.length > 0 && (
              <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-[var(--md-primary)]" />
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              if (!sortModes.includes("hue")) onToggleMode("hue");
              setPanel((p) => (p === "hue" ? null : "hue"));
            }}
            className={`relative inline-flex h-10 w-10 items-center justify-center rounded-full transition ${
              hueActive || panel === "hue"
                ? "bg-[var(--md-secondary-container)] text-[var(--md-on-secondary-container)]"
                : "text-[var(--md-on-surface-variant)] hover:bg-[var(--md-surface-container)]"
            }`}
            aria-label={t("sortHue")}
            title={t("sortHue")}
            aria-expanded={panel === "hue"}
          >
            <Droplets size={18} strokeWidth={hueActive ? 2.25 : 1.75} />
            {(hueRange[0] > 0 || hueRange[1] < 360) && (
              <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-[var(--md-primary)]" />
            )}
          </button>
        </div>

        <button
          type="button"
          onClick={() => {
            setPanel(null);
            onReset();
          }}
          className="ml-auto inline-flex h-10 w-10 items-center justify-center rounded-full text-[var(--md-on-surface-variant)] transition hover:bg-[var(--md-surface-container)]"
          aria-label={t("reset")}
          title={t("reset")}
        >
          <RotateCcw size={18} />
        </button>
      </div>

      {panel === "texture" && (
        <div
          ref={panelRef}
          className="absolute left-3 right-3 top-full z-30 mt-1 max-w-md rounded-2xl bg-white p-3 shadow-[var(--md-elevation-3)] ring-1 ring-[var(--md-outline-variant)] sm:left-4"
        >
          <div className="flex flex-wrap gap-2">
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
          </div>
        </div>
      )}

      {panel === "hue" && (
        <div
          ref={panelRef}
          className="absolute left-3 right-3 top-full z-30 mt-1 max-w-md rounded-2xl bg-white p-4 shadow-[var(--md-elevation-3)] ring-1 ring-[var(--md-outline-variant)] sm:left-4"
        >
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs text-[var(--md-on-surface-variant)]">
              {t("hueRange")}
            </span>
            {(hueRange[0] > 0 || hueRange[1] < 360) && (
              <button
                type="button"
                onClick={() => onHueRangeChange([0, 360])}
                className="text-xs text-[var(--md-primary)]"
              >
                {t("textureAll")}
              </button>
            )}
          </div>
          <HueRangeSlider value={hueRange} onChange={onHueRangeChange} />
        </div>
      )}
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
