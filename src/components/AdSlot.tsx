"use client";

/** Full-bleed ad placeholder (no label). */
export function AdSlot() {
  return (
    <div className="w-full" aria-hidden>
      <div className="h-[50px] w-full border-y border-[var(--md-outline-variant)] bg-[var(--md-surface-container)] sm:h-[56px]" />
    </div>
  );
}
