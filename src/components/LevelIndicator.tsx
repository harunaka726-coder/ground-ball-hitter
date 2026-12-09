"use client";

interface LevelIndicatorProps {
  isLevel: boolean;
  tiltX: number;
  tiltY: number;
  supported: boolean;
  skipMode?: boolean;
}

export function LevelIndicator({
  isLevel,
  tiltX,
  tiltY,
  supported,
  skipMode = false,
}: LevelIndicatorProps) {
  const freeMode = skipMode || !supported;
  const bubbleX = freeMode ? 0 : tiltX * 36;
  const bubbleY = freeMode ? 0 : tiltY * 36;
  const ok = freeMode || isLevel;

  return (
    <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center">
      <div className="relative flex flex-col items-center gap-3">
        <div
          className={`relative h-28 w-28 rounded-full border transition-all duration-200 ${
            ok
              ? "border-emerald-400/90 shadow-[0_0_24px_rgba(52,211,153,0.45)]"
              : "border-white/40"
          }`}
        >
          {/* crosshair */}
          <div className="absolute left-1/2 top-2 bottom-2 w-px -translate-x-1/2 bg-white/25" />
          <div className="absolute top-1/2 left-2 right-2 h-px -translate-y-1/2 bg-white/25" />
          <div
            className={`absolute left-1/2 top-1/2 h-10 w-10 -translate-x-1/2 -translate-y-1/2 rounded-full border ${
              ok ? "border-emerald-300/80" : "border-white/50"
            }`}
          />
          {/* bubble */}
          <div
            className={`absolute left-1/2 top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full transition-colors duration-150 ${
              ok ? "bg-emerald-300 shadow-[0_0_12px_rgba(110,231,183,0.9)]" : "bg-white/85"
            }`}
            style={{
              transform: `translate(calc(-50% + ${bubbleX}px), calc(-50% + ${bubbleY}px))`,
            }}
          />
        </div>
        <div
          className={`rounded-sm px-3 py-1 font-mono text-[11px] tracking-[0.18em] uppercase transition-colors ${
            ok
              ? "bg-emerald-400/20 text-emerald-200"
              : "bg-black/35 text-white/70"
          }`}
        >
          {skipMode
            ? "SKIP MODE"
            : !supported
              ? "NO SENSOR · FREE"
              : ok
                ? "LEVEL OK"
                : "LEVEL…"}
        </div>
      </div>
    </div>
  );
}
