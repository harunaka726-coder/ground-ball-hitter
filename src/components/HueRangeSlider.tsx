"use client";

interface HueRangeSliderProps {
  value: [number, number];
  onChange: (range: [number, number]) => void;
}

export function HueRangeSlider({ value, onChange }: HueRangeSliderProps) {
  const [minVal, maxVal] = value;
  const leftPct = (minVal / 360) * 100;
  const rightPct = 100 - (maxVal / 360) * 100;

  return (
    <div className="space-y-2">
      <div className="relative h-8 select-none">
        {/* Full rainbow track */}
        <div
          className="absolute inset-x-0 top-1/2 h-3 -translate-y-1/2 overflow-hidden rounded-full"
          style={{
            background:
              "linear-gradient(to right, #ff0000 0%, #ffff00 17%, #00ff00 33%, #00ffff 50%, #0000ff 67%, #ff00ff 83%, #ff0000 100%)",
          }}
          aria-hidden
        >
          {/* Dim unselected left */}
          {leftPct > 0 && (
            <div
              className="absolute inset-y-0 left-0 bg-white/75"
              style={{ width: `${leftPct}%` }}
            />
          )}
          {/* Dim unselected right */}
          {rightPct > 0 && (
            <div
              className="absolute inset-y-0 right-0 bg-white/75"
              style={{ width: `${rightPct}%` }}
            />
          )}
        </div>

        {/* Min thumb */}
        <input
          type="range"
          min={0}
          max={360}
          value={minVal}
          onChange={(e) => {
            const v = Math.min(Number(e.target.value), maxVal);
            onChange([v, maxVal]);
          }}
          className="dual-range absolute inset-0 w-full appearance-none bg-transparent"
          aria-label="Hue min"
        />
        {/* Max thumb */}
        <input
          type="range"
          min={0}
          max={360}
          value={maxVal}
          onChange={(e) => {
            const v = Math.max(Number(e.target.value), minVal);
            onChange([minVal, v]);
          }}
          className="dual-range absolute inset-0 w-full appearance-none bg-transparent"
          aria-label="Hue max"
        />
      </div>
      <div className="flex justify-between font-mono text-[11px] text-[var(--md-on-surface-variant)]">
        <span>{minVal}°</span>
        <span>{maxVal}°</span>
      </div>
    </div>
  );
}
