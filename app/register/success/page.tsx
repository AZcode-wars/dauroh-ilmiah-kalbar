"use client";

import { useState } from "react";
import Link from "next/link";
import type { Peserta } from "@/types/peserta";
import {
  ConfirmationSummary,
  buildConfirmationMessage,
} from "@/components/register/ConfirmationSummary";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { PANITIA_KONFIRMASI_WA } from "@/lib/constants";

export default function SuccessPage() {
  const [data] = useState<Peserta | null>(() => {
    // Baca data dari sessionStorage yang disimpan saat submit berhasil
    // Gunakan lazy initializer agar hanya dijalankan sekali di mount
    if (typeof window !== "undefined") {
      try {
        const raw = sessionStorage.getItem("registration_success_data");
        return raw ? (JSON.parse(raw) as Peserta) : null;
      } catch {
        return null;
      }
    }
    return null;
  });

  if (!data) {
    const fallbackWaUrl = buildWhatsAppUrl(
      PANITIA_KONFIRMASI_WA,
      "Assalamu'alaikum, saya sudah mendaftar Dauroh Ilmiah Kalbar dan ingin konfirmasi pendaftaran.",
    );

    return (
      <main className="min-h-screen bg-background flex flex-col items-center justify-center px-4">
        <div className="max-w-sm w-full text-center space-y-4">
          <p className="text-brand-body font-sans text-sm leading-relaxed">
            Data pendaftaran tidak ditemukan di sesi browser ini. Jika Anda
            sudah mengisi formulir, silakan tetap konfirmasi ke panitia melalui
            WhatsApp.
          </p>
          <a
            href={fallbackWaUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 w-full bg-emerald-600 text-white font-sans font-semibold px-6 py-3.5 rounded-xl hover:bg-emerald-700 transition-colors shadow-sm"
          >
            Konfirmasi via WhatsApp
          </a>
          <Link
            href="/"
            className="inline-flex items-center justify-center w-full border border-border bg-white text-brand-navy font-sans font-medium px-6 py-3 rounded-xl hover:bg-muted transition-colors"
          >
            Kembali ke Beranda
          </Link>
        </div>
      </main>
    );
  }

  const waUrl = buildWhatsAppUrl(
    PANITIA_KONFIRMASI_WA,
    buildConfirmationMessage(data),
  );

  return (
    <main className="min-h-screen bg-background">
      {/* Top App Bar */}
      <header className="fixed top-0 w-full z-50 bg-white/95 backdrop-blur-sm h-16 flex items-center px-4 border-b border-border">
        <Link
          href="/"
          aria-label="Kembali ke beranda"
          className="w-10 h-10 flex items-center justify-center text-brand-navy hover:text-brand-royal transition-colors rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-ocean"
        >
          <svg
            className="w-6 h-6"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M10 19l-7-7m0 0l7-7m-7 7h18"
            />
          </svg>
        </Link>
        <h1 className="ml-4 font-serif text-lg font-semibold text-brand-navy">
          Konfirmasi
        </h1>
      </header>

      <div className="pt-24 pb-32 px-4 max-w-md mx-auto flex flex-col gap-6">
        {/* Success Header */}
        <section className="text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-status-success rounded-full mb-4 shadow-sm">
            <svg
              className="w-9 h-9 text-white"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2.5}
                d="M5 13l4 4L19 7"
              />
            </svg>
          </div>

          <div className="mb-2">
            <span className="inline-block rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-900">
              1 Langkah Lagi · Wajib Konfirmasi
            </span>
          </div>

          <h2 className="font-serif text-2xl font-bold text-brand-navy mb-1.5">
            Data Pendaftaran Tersimpan
          </h2>
          <p className="font-sans text-sm text-brand-body">
            Klik tombol di bawah untuk mengirim konfirmasi ke WhatsApp panitia
            agar pendaftaran Anda tercatat.
          </p>
        </section>

        {/* Primary CTA: Konfirmasi WhatsApp (Above the Fold) */}
        <div className="space-y-3">
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2.5 w-full bg-emerald-600 text-white font-sans font-semibold py-4 px-5 rounded-xl hover:bg-emerald-700 transition-colors shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2"
          >
            <svg
              className="w-5 h-5 shrink-0"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
              />
            </svg>
            Konfirmasi via WhatsApp Sekarang
          </a>
          <p className="text-center font-sans text-xs text-muted-foreground">
            Pesan konfirmasi sudah terisi otomatis — Anda tinggal tekan kirim
            di WhatsApp.
          </p>
        </div>

        {/* Summary Card */}
        <ConfirmationSummary peserta={data} />

        {/* Secondary Action */}
        <Link
          href="/"
          className="flex items-center justify-center gap-2 w-full border border-border bg-white text-brand-navy font-sans font-medium py-3.5 rounded-xl hover:bg-muted transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-ocean"
        >
          Kembali ke Beranda
        </Link>
      </div>
    </main>
  );
}
