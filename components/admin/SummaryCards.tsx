"use client";

import { useEffect, useState } from "react";
import type { LucideIcon } from "lucide-react";
import {
  Users,
  BedDouble,
  Bus,
  UtensilsCrossed,
  ClipboardCheck,
  GraduationCap,
  Info,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

type Summary = Record<string, number>;

function AnimatedValue({
  value,
  duration = 800,
}: {
  value: number;
  duration?: number;
}) {
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    const startTime = performance.now();
    let rafId: number;

    function animate(currentTime: number) {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.floor(value * eased));
      if (progress < 1) {
        rafId = requestAnimationFrame(animate);
      }
    }

    rafId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(rafId);
  }, [value, duration]);

  return <>{display}</>;
}

function MetricCard({
  icon: Icon,
  title,
  className = "",
  children,
}: {
  icon: LucideIcon;
  title: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className={`flex min-h-[122px] flex-col rounded-xl border border-border bg-white p-4 shadow-[0_2px_8px_rgba(0,0,0,0.04)] ${className}`}
    >
      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        <Icon className="h-3.5 w-3.5 text-brand-royal" />
        <span>{title}</span>
      </div>
      {children}
    </div>
  );
}

export default function SummaryCards() {
  const [summary, setSummary] = useState<Summary | null>(null);

  async function load() {
    try {
      const res = await fetch("/api/admin/peserta/summary");
      if (res.ok) {
        setSummary((await res.json()) as Summary);
      }
    } catch {
      // Silent
    }
  }

  useEffect(() => {
    window.addEventListener("kehadiran-updated", load);
    Promise.resolve().then(() => {
      void load();
    });
    return () => window.removeEventListener("kehadiran-updated", load);
  }, []);

  if (!summary) {
    return (
      <div className="flex flex-col gap-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {Array.from({ length: 5 }).map((_, i) => (
            <div
              key={i}
              className="min-h-[122px] animate-pulse rounded-xl border border-border bg-white p-4"
            >
              <div className="mb-4 h-3 w-24 rounded bg-muted" />
              <div className="h-8 w-16 rounded bg-muted" />
              <div className="mt-2 h-3 w-28 rounded bg-muted" />
            </div>
          ))}
        </div>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {Array.from({ length: 2 }).map((_, i) => (
            <div
              key={i}
              className="h-14 animate-pulse rounded-xl border border-border bg-white"
            />
          ))}
        </div>
      </div>
    );
  }

  const totalHeadcount = summary.total_headcount ?? 0;
  const totalHadir = summary.total_hadir ?? 0;
  const totalAsatidzah = summary.total_asatidzah ?? 0;
  const totalMenginap = summary.total_menginap ?? 0;

  const totalIkhwan =
    (summary.total_ikhwan_dewasa ?? 0) + (summary.total_anak_laki ?? 0);
  const totalAkhwat =
    (summary.total_akhwat_dewasa ?? 0) + (summary.total_anak_perempuan ?? 0);
  const totalGender = totalIkhwan + totalAkhwat;
  const ikhwanPercent = totalGender > 0 ? (totalIkhwan / totalGender) * 100 : 0;
  const akhwatPercent = totalGender > 0 ? (totalAkhwat / totalGender) * 100 : 0;
  const kehadiranPercent =
    totalHeadcount > 0 ? Math.min(100, (totalHadir / totalHeadcount) * 100) : 0;

  return (
    <div className="flex flex-col gap-4">
      {/* Baris 1 — Metrik Utama Peserta */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <MetricCard icon={Users} title="Total Peserta">
          <div className="mt-2 font-sans text-3xl font-bold tabular-nums text-brand-navy">
            <AnimatedValue value={totalHeadcount} />
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            Peserta terdaftar
          </p>
        </MetricCard>

        <MetricCard icon={GraduationCap} title="Asatidzah">
          <div className="mt-2 font-sans text-3xl font-bold tabular-nums text-brand-navy">
            <AnimatedValue value={totalAsatidzah} />
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            Ustadz &amp; Pemateri
          </p>
        </MetricCard>

        <MetricCard icon={Users} title="Komposisi Gender">
          <div className="mt-2 flex items-end justify-between gap-3">
            <div>
              <p className="text-[11px] font-medium text-muted-foreground">
                Ikhwan
              </p>
              <p className="font-sans text-2xl font-bold tabular-nums text-brand-royal">
                <AnimatedValue value={totalIkhwan} />
              </p>
            </div>
            <div className="text-right">
              <p className="text-[11px] font-medium text-muted-foreground">
                Akhwat
              </p>
              <p className="font-sans text-2xl font-bold tabular-nums text-rose-600">
                <AnimatedValue value={totalAkhwat} />
              </p>
            </div>
          </div>
          <div
            className="mt-2.5 flex h-2 w-full overflow-hidden rounded-full bg-muted"
            role="img"
            aria-label={`Komposisi gender non-asatidzah: ${totalIkhwan} ikhwan, ${totalAkhwat} akhwat`}
          >
            {totalGender > 0 && (
              <>
                <div
                  className="h-full bg-brand-royal transition-all duration-700"
                  style={{ width: `${ikhwanPercent}%` }}
                />
                <div
                  className="h-full bg-rose-400 transition-all duration-700"
                  style={{ width: `${akhwatPercent}%` }}
                />
              </>
            )}
          </div>
          <div className="mt-1.5 flex items-center justify-between gap-2">
            <p className="text-[11px] text-muted-foreground">
              Non-asatidzah
            </p>
            <Dialog>
              <DialogTrigger asChild>
                <button
                  type="button"
                  aria-label="Lihat rincian komposisi gender"
                  className="-my-1 shrink-0 rounded-full p-1 text-muted-foreground transition-colors hover:bg-brand-ice hover:text-brand-royal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-ocean"
                >
                  <Info className="h-4 w-4" />
                </button>
              </DialogTrigger>
              <DialogContent className="max-w-sm">
                <DialogHeader>
                  <DialogTitle className="font-serif text-brand-navy">
                    Rincian Komposisi Gender
                  </DialogTitle>
                </DialogHeader>
                <div className="space-y-3 text-sm text-gray-700">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between rounded-lg bg-brand-ice px-4 py-3">
                      <span className="font-semibold">Ikhwan Dewasa</span>
                      <span className="font-serif text-xl font-bold text-brand-royal">
                        {summary.total_ikhwan_dewasa ?? 0}
                      </span>
                    </div>
                    <div className="flex items-center justify-between rounded-lg bg-brand-ice px-4 py-3">
                      <span className="font-semibold">Ikhwan Anak-anak</span>
                      <span className="font-serif text-xl font-bold text-brand-royal">
                        {summary.total_anak_laki ?? 0}
                      </span>
                    </div>
                    <div className="flex items-center justify-between rounded-lg bg-brand-ice px-4 py-3">
                      <span className="font-semibold">Akhwat Dewasa</span>
                      <span className="font-serif text-xl font-bold text-brand-royal">
                        {summary.total_akhwat_dewasa ?? 0}
                      </span>
                    </div>
                    <div className="flex items-center justify-between rounded-lg bg-brand-ice px-4 py-3">
                      <span className="font-semibold">Akhwat Anak-anak</span>
                      <span className="font-serif text-xl font-bold text-brand-royal">
                        {summary.total_anak_perempuan ?? 0}
                      </span>
                    </div>
                  </div>
                  <div className="border-t border-border pt-3">
                    <p className="text-xs text-muted-foreground">
                      Rincian hanya menghitung peserta non-asatidzah yang
                      terkonfirmasi. Asatidzah dihitung terpisah.
                    </p>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </MetricCard>

        <MetricCard icon={BedDouble} title="Menginap">
          <div className="mt-2 font-sans text-3xl font-bold tabular-nums text-brand-navy">
            <AnimatedValue value={totalMenginap} />
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            Memerlukan akomodasi
          </p>
        </MetricCard>

        <MetricCard
          icon={ClipboardCheck}
          title="Kehadiran"
          className="sm:col-span-2 lg:col-span-1"
        >
          <div className="mt-2 flex items-center justify-between gap-3">
            <div>
              <p className="font-sans text-2xl font-bold tabular-nums text-brand-navy">
                {totalHadir}{" "}
                <span className="text-lg font-semibold text-muted-foreground">
                  / {totalHeadcount}
                </span>
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Sudah check-in
              </p>
            </div>
            <div
              className="relative h-14 w-14 shrink-0"
              role="img"
              aria-label={`Persentase kehadiran ${Math.round(kehadiranPercent)}%`}
            >
              <svg viewBox="0 0 36 36" className="h-14 w-14 -rotate-90">
                <circle
                  cx="18"
                  cy="18"
                  r="15.9155"
                  fill="none"
                  strokeWidth="3.5"
                  className="stroke-muted"
                />
                <circle
                  cx="18"
                  cy="18"
                  r="15.9155"
                  fill="none"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  strokeDasharray={`${kehadiranPercent} ${100 - kehadiranPercent}`}
                  className="stroke-emerald-500 transition-all duration-700"
                />
              </svg>
              <span className="absolute inset-0 flex items-center justify-center text-[11px] font-semibold tabular-nums text-brand-navy">
                {Math.round(kehadiranPercent)}%
              </span>
            </div>
          </div>
        </MetricCard>
      </div>

      {/* Baris 2 — Ringkasan Logistik & Konsumsi */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="flex items-center gap-3 rounded-xl border border-border bg-white px-4 py-3 shadow-[0_2px_8px_rgba(0,0,0,0.04)]">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-ice text-brand-royal">
            <UtensilsCrossed className="h-4 w-4" />
          </div>
          <p className="text-sm text-muted-foreground">
            Paket Makan:{" "}
            <span className="font-semibold text-brand-navy">
              {summary.total_paket_makan_peserta ?? 0}
            </span>{" "}
            Peserta
            <span className="mx-1.5 text-muted-foreground/60">•</span>
            <span className="font-semibold text-brand-navy">
              {summary.total_paket_makan_asatidzah ?? 0}
            </span>{" "}
            Asatidzah
          </p>
          <Dialog>
            <DialogTrigger asChild>
              <button
                type="button"
                aria-label="Lihat rincian paket makan"
                className="ml-auto shrink-0 rounded-full p-1 text-muted-foreground transition-colors hover:bg-brand-ice hover:text-brand-royal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-ocean"
              >
                <Info className="h-4 w-4" />
              </button>
            </DialogTrigger>
            <DialogContent className="max-w-sm">
              <DialogHeader>
                <DialogTitle className="font-serif text-brand-navy">
                  Rincian Paket Makan
                </DialogTitle>
              </DialogHeader>
              <div className="space-y-3 text-sm text-gray-700">
                <div className="flex items-center justify-between rounded-lg bg-brand-ice px-4 py-3">
                  <span className="font-semibold">Paket Makan Peserta</span>
                  <span className="font-serif text-xl font-bold text-brand-royal">
                    {summary.total_peserta_non_asatidzah ?? 0} peserta × 5
                  </span>
                </div>
                <div className="flex items-center justify-between rounded-lg bg-brand-ice px-4 py-3">
                  <span className="font-semibold">Paket Makan Asatidzah</span>
                  <span className="font-serif text-xl font-bold text-brand-royal">
                    {summary.total_asatidzah ?? 0} asatidzah × 5
                  </span>
                </div>
                <div className="border-t border-border pt-3">
                  <div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    Rincian per Gender
                  </div>
                  <div className="mt-2 space-y-2">
                    <div className="rounded-lg bg-brand-ice px-4 py-3">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold">Paket Makan Ikhwan</span>
                        <span className="font-serif text-lg font-bold text-brand-royal">
                          {(summary.total_ikhwan_dewasa ?? 0) +
                            (summary.total_anak_laki ?? 0)}{" "}
                          × 5
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-muted-foreground">
                        Dewasa: {summary.total_ikhwan_dewasa ?? 0} · Anak:{" "}
                        {summary.total_anak_laki ?? 0}
                      </p>
                    </div>
                    <div className="rounded-lg bg-brand-ice px-4 py-3">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold">Paket Makan Akhwat</span>
                        <span className="font-serif text-lg font-bold text-brand-royal">
                          {(summary.total_akhwat_dewasa ?? 0) +
                            (summary.total_anak_perempuan ?? 0)}{" "}
                          × 5
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-muted-foreground">
                        Dewasa: {summary.total_akhwat_dewasa ?? 0} · Anak:{" "}
                        {summary.total_anak_perempuan ?? 0}
                      </p>
                    </div>
                  </div>
                </div>
                <div className="flex items-center justify-between rounded-lg bg-brand-gold/25 px-4 py-3">
                  <span className="font-semibold">
                    Total makan selama acara
                  </span>
                  <span className="font-serif text-xl font-bold text-brand-navy">
                    5 kali
                  </span>
                </div>
                <div className="flex items-center justify-between rounded-lg bg-brand-ice px-4 py-3">
                  <span className="font-semibold">Paket per orang</span>
                  <span className="font-serif text-xl font-bold text-brand-royal">
                    5 kali makan
                  </span>
                </div>
                <div className="border-t border-border pt-3">
                  <div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    Rincian 5 kali makan
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">
                    1× makan malam (21 Agustus), 3× makan (22 Agustus), 1×
                    makan pagi (23 Agustus).
                  </p>
                  <p className="mt-2 text-xs text-muted-foreground">
                    Rincian per gender di atas tidak termasuk asatidzah;
                    paket asatidzah dihitung terpisah pada baris di atas.
                  </p>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        <div className="flex items-center gap-3 rounded-xl border border-border bg-white px-4 py-3 shadow-[0_2px_8px_rgba(0,0,0,0.04)]">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-ice text-brand-royal">
            <Bus className="h-4 w-4" />
          </div>
          <p className="text-sm text-muted-foreground">
            Transportasi:{" "}
            <span className="font-semibold text-brand-navy">
              {summary.total_motor ?? 0}
            </span>{" "}
            Motor
            <span className="mx-1.5 text-muted-foreground/60">•</span>
            <span className="font-semibold text-brand-navy">
              {summary.total_mobil ?? 0}
            </span>{" "}
            Mobil
            <span className="mx-1.5 text-muted-foreground/60">•</span>
            <span className="font-semibold text-brand-navy">
              {summary.total_angkotan_umum ?? 0}
            </span>{" "}
            Angkutan Umum
          </p>
        </div>
      </div>

      <p className="text-xs text-muted-foreground">
        Total hanya menghitung peserta terkonfirmasi.{" "}
        <span className="font-semibold text-amber-700">
          {summary.total_pending ?? 0} pending
        </span>{" "}
        dan{" "}
        <span className="font-semibold text-red-600">
          {summary.total_cancelled ?? 0} dibatalkan
        </span>{" "}
        tidak dihitung.
      </p>
    </div>
  );
}
