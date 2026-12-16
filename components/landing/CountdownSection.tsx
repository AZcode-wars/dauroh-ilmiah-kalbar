"use client";

import { useState, useEffect } from "react";

interface CountdownSectionProps {
  targetDate: string;
  dateLabel: string;
}

const INITIAL_TIME = { days: 0, hours: 0, minutes: 0, seconds: 0 };

function calc(targetMs: number) {
  if (Number.isNaN(targetMs)) {
    return INITIAL_TIME;
  }
  const now = Date.now();
  const diff = Math.max(0, targetMs - now);
  return {
    days: Math.floor(diff / 86400000),
    hours: Math.floor((diff % 86400000) / 3600000),
    minutes: Math.floor((diff % 3600000) / 60000),
    seconds: Math.floor((diff % 60000) / 1000),
  };
}

function formatTwoDigits(value: number) {
  return String(value).padStart(2, "0");
}

function SplitFlapTile({ value, label }: { value: number; label: string }) {
  const formatted = formatTwoDigits(value);
  const [flap, setFlap] = useState({
    current: formatted,
    previous: formatted,
    generation: 0,
  });

  if (flap.current !== formatted) {
    setFlap({
      current: formatted,
      previous: flap.current,
      generation: flap.generation + 1,
    });
  }

  const isAnimating = flap.generation > 0 && flap.previous !== flap.current;

  return (
    <div className="flex flex-col items-center gap-1.5">
      <div
        className="relative w-16 sm:w-20 h-14 sm:h-16 rounded-xl border border-border bg-background overflow-hidden select-none shadow-[0_1px_2px_rgba(28,25,20,0.06)]"
        style={{ perspective: "320px" }}
      >
        {/* Paruh atas statis: menampilkan angka baru */}
        <div className="absolute top-0 inset-x-0 h-1/2 overflow-hidden bg-card">
          <div className="absolute top-0 inset-x-0 h-[200%] flex items-center justify-center font-mono text-2xl sm:text-[28px] font-medium text-foreground leading-none tabular-nums">
            {flap.current}
          </div>
        </div>

        {/* Paruh bawah statis: menampilkan angka lama selama lipatan berlangsung */}
        <div className="absolute bottom-0 inset-x-0 h-1/2 overflow-hidden bg-background">
          <div className="absolute -top-full inset-x-0 h-[200%] flex items-center justify-center font-mono text-2xl sm:text-[28px] font-medium text-foreground leading-none tabular-nums">
            {isAnimating ? flap.previous : flap.current}
          </div>
        </div>

        {/* Flap atas yang melipat ke bawah */}
        {isAnimating && (
          <div
            key={`top-${flap.generation}`}
            className="absolute top-0 inset-x-0 h-1/2 overflow-hidden bg-card origin-bottom backface-hidden animate-flap-top motion-reduce:hidden z-10"
          >
            <div className="absolute top-0 inset-x-0 h-[200%] flex items-center justify-center font-mono text-2xl sm:text-[28px] font-medium text-foreground leading-none tabular-nums">
              {flap.previous}
            </div>
          </div>
        )}

        {/* Flap bawah yang terbuka menimpa paruh bawah lama */}
        {isAnimating && (
          <div
            key={`bottom-${flap.generation}`}
            className="absolute bottom-0 inset-x-0 h-1/2 overflow-hidden bg-background origin-top backface-hidden animate-flap-bottom motion-reduce:hidden z-10"
          >
            <div className="absolute -top-full inset-x-0 h-[200%] flex items-center justify-center font-mono text-2xl sm:text-[28px] font-medium text-foreground leading-none tabular-nums">
              {flap.current}
            </div>
          </div>
        )}

        {/* Garis engsel mekanik tengah */}
        <div
          aria-hidden="true"
          className="absolute top-1/2 inset-x-0 h-px -translate-y-1/2 bg-border z-20"
        />
      </div>

      <span className="text-muted-foreground font-sans text-xs">{label}</span>
    </div>
  );
}

export function CountdownSection({
  targetDate,
  dateLabel,
}: CountdownSectionProps) {
  const targetMs = new Date(targetDate).getTime();
  // Mulai dari nilai statis yang identik antara SSR dan client untuk mencegah hydration mismatch.
  const [t, setT] = useState(INITIAL_TIME);

  useEffect(() => {
    const initialId = setTimeout(() => setT(calc(targetMs)), 0);
    const intervalId = setInterval(() => setT(calc(targetMs)), 1000);
    return () => {
      clearTimeout(initialId);
      clearInterval(intervalId);
    };
  }, [targetMs]);

  const items = [
    { label: "Hari", value: t.days },
    { label: "Jam", value: t.hours },
    { label: "Menit", value: t.minutes },
    { label: "Detik", value: t.seconds },
  ];

  return (
    <section className="bg-card border-y border-border px-4 md:px-6 py-6">
      <div className="max-w-6xl mx-auto flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-foreground">
            Menuju hari pelaksanaan
          </p>
          <p className="text-xs text-muted-foreground mt-0.5">{dateLabel}</p>
        </div>

        <div className="flex items-center justify-between sm:justify-end gap-2.5 sm:gap-3">
          {items.map((item) => (
            <SplitFlapTile
              key={item.label}
              value={item.value}
              label={item.label}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
