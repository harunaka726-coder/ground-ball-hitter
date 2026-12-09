"use client";

import { Camera } from "lucide-react";
import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useSpecimens } from "@/hooks/useSpecimens";
import { useI18n } from "@/lib/i18n";
import { CaptureModal } from "./CaptureModal";
import { SiteFooter } from "./SiteFooter";
import { SiteHeader } from "./SiteHeader";
import { SortBar } from "./SortBar";
import { TileGrid } from "./TileGrid";

export function EarthApp() {
  const {
    ready,
    visible,
    sortModes,
    toggleSortMode,
    selectedTextures,
    toggleTexture,
    clearTextures,
    hueRange,
    setHueRange,
    addFromCapture,
    toggleLiked,
    toggleSaved,
    reorderVisible,
    resetView,
  } = useSpecimens();
  const { t } = useI18n();
  const { requireAuth } = useAuth();
  const [captureOpen, setCaptureOpen] = useState(false);

  return (
    <div className="flex min-h-full flex-1 flex-col bg-white text-[var(--md-on-surface)]">
      <SiteHeader>
        <div className="mx-auto max-w-6xl">
          <SortBar
            sortModes={sortModes}
            onToggleMode={toggleSortMode}
            selectedTextures={selectedTextures}
            onToggleTexture={toggleTexture}
            onClearTextures={clearTextures}
            hueRange={hueRange}
            onHueRangeChange={setHueRange}
            onReset={resetView}
          />
        </div>
      </SiteHeader>

      <main className="mx-auto w-full max-w-6xl flex-1 pb-44">
        {!ready ? (
          <div className="flex items-center justify-center py-32">
            <span className="h-8 w-8 animate-spin rounded-full border-2 border-[var(--md-primary)] border-t-transparent" />
          </div>
        ) : (
          <TileGrid
            specimens={visible}
            onToggleLiked={(id) => {
              if (requireAuth()) toggleLiked(id);
            }}
            onToggleSaved={(id) => {
              if (requireAuth()) toggleSaved(id);
            }}
            onReorder={reorderVisible}
            sortable
          />
        )}
      </main>

      <div className="pointer-events-none fixed inset-x-0 bottom-[114px] z-30 flex justify-center">
        <button
          type="button"
          onClick={() => {
            if (requireAuth()) setCaptureOpen(true);
          }}
          className="pointer-events-auto inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--md-primary-container)] text-[var(--md-on-primary-container)] shadow-[var(--md-elevation-3)] transition hover:shadow-[var(--md-elevation-4)] active:scale-[0.98]"
          aria-label={t("post")}
          title={t("post")}
        >
          <Camera size={22} />
        </button>
      </div>

      <SiteFooter showAd />

      <CaptureModal
        open={captureOpen}
        onClose={() => setCaptureOpen(false)}
        onCapture={addFromCapture}
      />
    </div>
  );
}
