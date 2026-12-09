"use client";

import { Calendar, ChevronLeft, ChevronRight, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useI18n } from "@/lib/i18n";

interface DatePickerFieldProps {
  value: string; // YYYY-MM-DD or ""
  onChange: (value: string) => void;
  placeholder: string;
}

function pad2(n: number) {
  return String(n).padStart(2, "0");
}

function toIsoDate(y: number, m: number, d: number) {
  return `${y}-${pad2(m + 1)}-${pad2(d)}`;
}

export function DatePickerField({
  value,
  onChange,
  placeholder,
}: DatePickerFieldProps) {
  const { locale } = useI18n();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  const initial = useMemo(() => {
    if (value) {
      const [y, m] = value.split("-").map(Number);
      if (y && m) return { year: y, month: m - 1 };
    }
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() };
  }, [value]);

  const [viewYear, setViewYear] = useState(initial.year);
  const [viewMonth, setViewMonth] = useState(initial.month);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener("pointerdown", onPointerDown, true);
    return () => window.removeEventListener("pointerdown", onPointerDown, true);
  }, [open]);

  const monthLabel = useMemo(() => {
    const d = new Date(viewYear, viewMonth, 1);
    return new Intl.DateTimeFormat(locale, {
      year: "numeric",
      month: "short",
      calendar: "gregory",
    }).format(d);
  }, [locale, viewYear, viewMonth]);

  const weekdays = useMemo(() => {
    const fmt = new Intl.DateTimeFormat(locale, { weekday: "narrow" });
    // 2026-01-04 is Sunday
    return Array.from({ length: 7 }, (_, i) =>
      fmt.format(new Date(2026, 0, 4 + i)),
    );
  }, [locale]);

  const cells = useMemo(() => {
    const firstDow = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const list: (number | null)[] = Array(firstDow).fill(null);
    for (let d = 1; d <= daysInMonth; d++) list.push(d);
    return list;
  }, [viewYear, viewMonth]);

  const prevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const nextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  return (
    <div ref={rootRef} className="relative">
      <div className="flex w-full items-center rounded-2xl bg-[var(--md-surface-container)] px-3 py-3 text-sm">
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          className="flex min-w-0 flex-1 items-center gap-2 text-left"
        >
          <Calendar
            size={15}
            className="shrink-0 text-[var(--md-on-surface-variant)]"
          />
          <span
            className={`truncate whitespace-nowrap font-mono text-sm ${
              value ? "" : "text-[var(--md-on-surface-variant)]/70"
            }`}
          >
            {value || placeholder}
          </span>
        </button>
        {value && (
          <button
            type="button"
            onClick={() => onChange("")}
            className="ml-1 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[var(--md-on-surface-variant)] hover:bg-black/10"
            aria-label="Clear"
          >
            <X size={12} />
          </button>
        )}
      </div>

      {open && (
        <div className="absolute left-0 top-full z-40 mt-1 w-64 rounded-2xl bg-white p-3 shadow-[var(--md-elevation-3)] ring-1 ring-[var(--md-outline-variant)]">
          <div className="mb-2 flex items-center justify-between gap-1">
            <button
              type="button"
              onClick={prevMonth}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full hover:bg-[var(--md-surface-container)]"
              aria-label="Previous month"
            >
              <ChevronLeft size={16} />
            </button>
            <span className="whitespace-nowrap text-sm font-medium">
              {monthLabel}
            </span>
            <button
              type="button"
              onClick={nextMonth}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full hover:bg-[var(--md-surface-container)]"
              aria-label="Next month"
            >
              <ChevronRight size={16} />
            </button>
          </div>

          <div className="grid grid-cols-7 gap-0.5 text-center text-[11px] text-[var(--md-on-surface-variant)]">
            {weekdays.map((w, i) => (
              <div key={i} className="py-1">
                {w}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-0.5 text-center text-xs">
            {cells.map((day, idx) => {
              if (day == null) return <div key={`e-${idx}`} />;
              const iso = toIsoDate(viewYear, viewMonth, day);
              const selected = value === iso;
              return (
                <button
                  key={iso}
                  type="button"
                  onClick={() => {
                    onChange(iso);
                    setOpen(false);
                  }}
                  className={`flex h-8 w-8 items-center justify-center rounded-full transition ${
                    selected
                      ? "bg-[var(--md-primary)] text-white"
                      : "hover:bg-[var(--md-surface-container)]"
                  }`}
                >
                  {day}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
