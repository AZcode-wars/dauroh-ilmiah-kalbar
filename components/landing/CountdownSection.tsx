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

export function CountdownSection({ targetDate, dateLabel }: CountdownSectionProps) {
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
    <section className="py-10 md:py-14 px-4 bg-brand-ice/50 border-b border-border/60">
      <div className="max-w-3xl mx-auto text-center">
        <p className="text-brand-royal font-sans text-xs md:text-sm font-bold tracking-[0.2em] uppercase mb-2">
          Menuju Hari H
        </p>
        <p className="text-muted-foreground font-sans text-xs mb-6">
          {dateLabel}
        </p>

        <div className="flex justify-center gap-3 md:gap-5">
          {items.map((item) => (
            <div
              key={item.label}
              className="flex flex-col items-center bg-white border border-border rounded-xl px-4 py-3 md:px-6 md:py-4 min-w-18 md:min-w-22 shadow-sm"
            >
              <span className="font-serif text-2xl md:text-3xl font-bold text-brand-navy leading-none tabular-nums">
                {String(item.value).padStart(2, "0")}
              </span>
              <span className="text-muted-foreground font-sans text-[10px] md:text-xs font-semibold mt-1.5 uppercase tracking-wider">
                {item.label}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
