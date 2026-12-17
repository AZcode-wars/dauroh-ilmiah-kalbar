"use client";

import { useState } from "react";
import type { Peserta } from "@/types/peserta";
import { KABUPATEN_KALBAR, JENIS_KENDARAAN } from "@/lib/constants";
import { formatToWIB } from "@/lib/dates";

interface ConfirmationSummaryProps {
  peserta: Peserta;
}

export function buildConfirmationRows(peserta: Peserta): Array<{ label: string; value: string }> {
  const asalLabel = KABUPATEN_KALBAR.find((k) => k === peserta.asal) || peserta.asal;
  const kendaraanLabel = JENIS_KENDARAAN.find((k) => k.value === peserta.jenis_kendaraan)?.label || peserta.jenis_kendaraan;

  // Total orang dalam rombongan termasuk pendaftar
  const totalRombongan =
    1 +
    peserta.rombongan_ikhwan_dewasa +
    peserta.rombongan_ikhwan_anak +
    peserta.rombongan_akhwat_dewasa +
    peserta.rombongan_akhwat_anak;

  const rombonganValue = peserta.membawa_rombongan
    ? [
        `Ya (total ${totalRombongan} orang)`,
        `Ikhwan dewasa: ${peserta.rombongan_ikhwan_dewasa} · Anak: ${peserta.rombongan_ikhwan_anak}`,
        `Akhwat dewasa: ${peserta.rombongan_akhwat_dewasa} · Anak: ${peserta.rombongan_akhwat_anak}`,
        `Asatidzah: ${(peserta.is_asatidzah ? 1 : 0) + peserta.jumlah_asatidzah}${peserta.is_asatidzah ? " (termasuk Anda)" : ""}`,
      ].join("\n")
    : "Tidak";

  return [
    { label: "Nama", value: peserta.nama },
    { label: "Nomor WA", value: peserta.nomor_wa },
    { label: "Asal", value: asalLabel },
    {
      label: "Jenis Kelamin",
      value: peserta.jenis_kelamin === "ikhwan" ? "Ikhwan Dewasa" : "Akhwat Dewasa",
    },
    { label: "Menginap", value: peserta.menginap ? "Ya" : "Tidak" },
    { label: "Rombongan", value: rombonganValue },
    ...(peserta.membawa_rombongan
      ? [
          { label: "Amir Safar", value: peserta.amir_safar ?? "-" },
          { label: "Driver", value: peserta.driver ?? "-" },
        ]
      : []),
    {
      label: "Keberangkatan",
      value: peserta.tipe_waktu_berangkat === "jam_pasti"
        ? `Jam Pasti - ${formatToWIB(peserta.waktu_berangkat)}`
        : `Fleksibel - ${peserta.deskripsi_berangkat ?? "-"}`,
    },
    {
      label: "Kepulangan",
      value: peserta.tipe_waktu_kepulangan === "jam_pasti"
        ? `Jam Pasti - ${formatToWIB(peserta.waktu_kepulangan)}`
        : `Fleksibel - ${peserta.deskripsi_kepulangan ?? "-"}`,
    },
    { label: "Kendaraan", value: kendaraanLabel },
    { label: "Nomor Kendaraan", value: peserta.nomor_kendaraan ?? "-" },
    ...(peserta.keterangan ? [{ label: "Keterangan", value: peserta.keterangan }] : []),
  ];
}

export function buildConfirmationMessage(peserta: Peserta): string {
  const rows = buildConfirmationRows(peserta);
  const body = rows.map((row) => `${row.label}: ${row.value}`).join("\n");
  return `Assalamu'alaikum, saya ingin konfirmasi pendaftaran Dauroh Ilmiah Kalbar - Manis Raya 2026.\n\n${body}`;
}

export function ConfirmationSummary({ peserta }: ConfirmationSummaryProps) {
  const [showDetails, setShowDetails] = useState(false);

  const asalLabel =
    KABUPATEN_KALBAR.find((k) => k === peserta.asal) || peserta.asal;
  const kendaraanLabel =
    JENIS_KENDARAAN.find((k) => k.value === peserta.jenis_kendaraan)?.label ||
    peserta.jenis_kendaraan;

  const totalRombongan =
    1 +
    peserta.rombongan_ikhwan_dewasa +
    peserta.rombongan_ikhwan_anak +
    peserta.rombongan_akhwat_dewasa +
    peserta.rombongan_akhwat_anak;

  const berangkatRingkas =
    peserta.tipe_waktu_berangkat === "jam_pasti"
      ? formatToWIB(peserta.waktu_berangkat)
      : (peserta.deskripsi_berangkat ?? "-");

  const pulangRingkas =
    peserta.tipe_waktu_kepulangan === "jam_pasti"
      ? formatToWIB(peserta.waktu_kepulangan)
      : (peserta.deskripsi_kepulangan ?? "-");

  const summaryRows = [
    { label: "Peserta", value: `${peserta.nama}\n${peserta.nomor_wa}` },
    { label: "Asal", value: asalLabel },
    {
      label: "Kehadiran",
      value: `${peserta.menginap ? "Menginap" : "Tidak menginap"} · ${
        peserta.membawa_rombongan ? `Rombongan (${totalRombongan} org)` : "Sendiri"
      }`,
    },
    {
      label: "Jadwal",
      value: `Berangkat: ${berangkatRingkas}\nPulang: ${pulangRingkas}`,
    },
    {
      label: "Kendaraan",
      value: peserta.nomor_kendaraan
        ? `${kendaraanLabel} (${peserta.nomor_kendaraan})`
        : kendaraanLabel,
    },
  ];

  const detailRows = showDetails ? buildConfirmationRows(peserta) : [];

  return (
    <div className="bg-white border border-border rounded-2xl p-6 shadow-sm">
      <h3 className="font-sans text-xs font-bold tracking-[0.2em] text-brand-royal uppercase mb-4 border-b border-border pb-2.5">
        Ringkasan Data
      </h3>

      <div className="space-y-3.5">
        {(showDetails ? detailRows : summaryRows).map((row) => (
          <div key={row.label} className="flex justify-between items-start gap-4">
            <span className="text-muted-foreground font-sans text-sm font-medium shrink-0">
              {row.label}
            </span>
            <span className="text-brand-navy font-sans text-sm font-semibold text-right whitespace-pre-line">
              {row.value}
            </span>
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={() => setShowDetails((prev) => !prev)}
        aria-expanded={showDetails}
        className="mt-4 pt-3 border-t border-border w-full flex items-center justify-center gap-1.5 font-sans text-xs font-semibold text-brand-royal hover:text-brand-ocean transition-colors cursor-pointer"
      >
        <span>{showDetails ? "Sembunyikan detail" : "Lihat detail lengkap"}</span>
        <svg
          className={`w-4 h-4 transition-transform ${showDetails ? "rotate-180" : ""}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M19 9l-7 7-7-7"
          />
        </svg>
      </button>
    </div>
  );
}
