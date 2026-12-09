"use client";

/** Full-bleed ad placeholder (no label). Swap with a real ad unit later. */
export function AdSlot() {
  return (
    <div className="w-full" aria-hidden>
      <div className="h-[90px] w-full border-y border-[var(--md-outline-variant)] bg-[var(--md-surface-container)] sm:h-[100px]" />
    </div>
  );
}
