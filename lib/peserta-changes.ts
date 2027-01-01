import { formatInTimeZone, fromZonedTime } from "date-fns-tz";
import { JENIS_KENDARAAN } from "@/lib/constants";
import { getPesertaHeadcount } from "@/lib/headcount";
import type { Peserta, StatusKonfirmasi, TipeWaktu } from "@/types/peserta";

const TIME_ZONE = "Asia/Jakarta";
const MAX_SUMMARY_ITEMS = 3;
const MAX_SUMMARY_LENGTH = 220;

export type PesertaChange = {
  label: string;
  from: string;
  to: string;
};

function normalizeText(value: string | null | undefined): string {
  return (value ?? "").trim();
}

function truncateText(value: string, maxLength: number): string {
  if (value.length <= maxLength) return value;
  return `${value.slice(0, maxLength - 1).trimEnd()}…`;
}

function formatText(value: string | null | undefined, maxLength = 40): string {
  const normalized = normalizeText(value);
  return normalized ? truncateText(normalized, maxLength) : "-";
}

function formatBoolean(value: boolean): string {
  return value ? "Ya" : "Tidak";
}

function formatKendaraan(value: Peserta["jenis_kendaraan"]): string {
  return (
    JENIS_KENDARAAN.find((k) => k.value === value)?.label ?? String(value)
  );
}

function parseTimestamp(value: string | null | undefined): number | null {
  const normalized = normalizeText(value);
  if (!normalized) return null;

  const hasExplicitZone = /(?:z|[+-]\d{2}:?\d{2})$/i.test(normalized);
  const date = hasExplicitZone
    ? new Date(normalized)
    : fromZonedTime(normalized.replace(" ", "T"), TIME_ZONE);

  const time = date.getTime();
  return Number.isNaN(time) ? null : time;
}

function formatWaktu(
  tipe: TipeWaktu,
  waktu: string | null,
  deskripsi: string | null,
): string {
  if (tipe === "jam_pasti") {
    const normalized = normalizeText(waktu);
    if (!normalized) return "-";
    const timestamp = parseTimestamp(normalized);
    if (timestamp === null) return normalized;
    return formatInTimeZone(
      new Date(timestamp),
      TIME_ZONE,
      "dd MMM yyyy, HH:mm 'WIB'",
    );
  }

  const normalized = normalizeText(deskripsi);
  return normalized ? `Fleksibel: ${truncateText(normalized, 60)}` : "Fleksibel";
}

function waktuKey(
  tipe: TipeWaktu,
  waktu: string | null,
  deskripsi: string | null,
): string {
  if (tipe === "jam_pasti") {
    const timestamp = parseTimestamp(waktu);
    return `jam_pasti:${timestamp ?? normalizeText(waktu)}`;
  }
  return `fleksibel:${normalizeText(deskripsi)}`;
}

function addChange(
  changes: PesertaChange[],
  label: string,
  beforeValue: string,
  afterValue: string,
  beforeKey = beforeValue,
  afterKey = afterValue,
) {
  if (beforeKey === afterKey) return;
  changes.push({ label, from: beforeValue, to: afterValue });
}

// Daftar field yang bisa diubah peserta lewat halaman konfirmasi.
export function getPesertaChanges(
  before: Peserta,
  after: Peserta,
): PesertaChange[] {
  const changes: PesertaChange[] = [];

  addChange(
    changes,
    "Menginap",
    formatBoolean(before.menginap),
    formatBoolean(after.menginap),
    String(before.menginap),
    String(after.menginap),
  );
  addChange(
    changes,
    "Rombongan",
    formatBoolean(before.membawa_rombongan),
    formatBoolean(after.membawa_rombongan),
    String(before.membawa_rombongan),
    String(after.membawa_rombongan),
  );

  addChange(
    changes,
    "Kendaraan",
    formatKendaraan(before.jenis_kendaraan),
    formatKendaraan(after.jenis_kendaraan),
    before.jenis_kendaraan,
    after.jenis_kendaraan,
  );
  addChange(
    changes,
    "Asatidzah",
    formatBoolean(before.is_asatidzah),
    formatBoolean(after.is_asatidzah),
    String(before.is_asatidzah),
    String(after.is_asatidzah),
  );

  if (!after.membawa_rombongan && before.membawa_rombongan) {
    // Field rombongan dikosongkan sebagai konsekuensi; cukup tampilkan
    // perubahan status rombongan saja.
  } else {
    addChange(
      changes,
      "Jumlah asatidzah",
      String(before.jumlah_asatidzah ?? 0),
      String(after.jumlah_asatidzah ?? 0),
    );
    addChange(
      changes,
      "Ikhwan dewasa",
      String(before.rombongan_ikhwan_dewasa ?? 0),
      String(after.rombongan_ikhwan_dewasa ?? 0),
    );
    addChange(
      changes,
      "Ikhwan anak",
      String(before.rombongan_ikhwan_anak ?? 0),
      String(after.rombongan_ikhwan_anak ?? 0),
    );
    addChange(
      changes,
      "Akhwat dewasa",
      String(before.rombongan_akhwat_dewasa ?? 0),
      String(after.rombongan_akhwat_dewasa ?? 0),
    );
    addChange(
      changes,
      "Akhwat anak",
      String(before.rombongan_akhwat_anak ?? 0),
      String(after.rombongan_akhwat_anak ?? 0),
    );
    addChange(
      changes,
      "Amir safar",
      formatText(before.amir_safar),
      formatText(after.amir_safar),
      normalizeText(before.amir_safar),
      normalizeText(after.amir_safar),
    );
    addChange(
      changes,
      "Driver",
      formatText(before.driver),
      formatText(after.driver),
      normalizeText(before.driver),
      normalizeText(after.driver),
    );
  }

  addChange(
    changes,
    "Waktu berangkat",
    formatWaktu(
      before.tipe_waktu_berangkat,
      before.waktu_berangkat,
      before.deskripsi_berangkat,
    ),
    formatWaktu(
      after.tipe_waktu_berangkat,
      after.waktu_berangkat,
      after.deskripsi_berangkat,
    ),
    waktuKey(
      before.tipe_waktu_berangkat,
      before.waktu_berangkat,
      before.deskripsi_berangkat,
    ),
    waktuKey(
      after.tipe_waktu_berangkat,
      after.waktu_berangkat,
      after.deskripsi_berangkat,
    ),
  );
  addChange(
    changes,
    "Waktu kepulangan",
    formatWaktu(
      before.tipe_waktu_kepulangan,
      before.waktu_kepulangan,
      before.deskripsi_kepulangan,
    ),
    formatWaktu(
      after.tipe_waktu_kepulangan,
      after.waktu_kepulangan,
      after.deskripsi_kepulangan,
    ),
    waktuKey(
      before.tipe_waktu_kepulangan,
      before.waktu_kepulangan,
      before.deskripsi_kepulangan,
    ),
    waktuKey(
      after.tipe_waktu_kepulangan,
      after.waktu_kepulangan,
      after.deskripsi_kepulangan,
    ),
  );

  addChange(
    changes,
    "Keterangan",
    formatText(before.keterangan, 32),
    formatText(after.keterangan, 32),
    normalizeText(before.keterangan),
    normalizeText(after.keterangan),
  );

  return changes;
}

function limitSummary(items: string[]): string {
  if (items.length === 0) return "";
  const shown = items.slice(0, MAX_SUMMARY_ITEMS);
  const remaining = items.length - shown.length;
  let summary = shown.join("; ");
  if (remaining > 0) {
    summary += `; +${remaining} lainnya`;
  }
  return truncateText(summary, MAX_SUMMARY_LENGTH);
}

export function formatPesertaChangesSummary(changes: PesertaChange[]): string {
  return limitSummary(
    changes.map((change) => `${change.label}: ${change.from} → ${change.to}`),
  );
}

export function formatPesertaRegistrationSummary(peserta: Peserta): string {
  const items: string[] = [];

  items.push(`Menginap: ${formatBoolean(peserta.menginap)}`);

  if (peserta.membawa_rombongan) {
    const headcount = getPesertaHeadcount(
      peserta.rombongan_ikhwan_dewasa,
      peserta.rombongan_ikhwan_anak,
      peserta.rombongan_akhwat_dewasa,
      peserta.rombongan_akhwat_anak,
    );
    items.push(
      `Rombongan: ${headcount} orang (Ikhwan ${peserta.rombongan_ikhwan_dewasa}D/${peserta.rombongan_ikhwan_anak}A, Akhwat ${peserta.rombongan_akhwat_dewasa}D/${peserta.rombongan_akhwat_anak}A)`,
    );
  } else {
    items.push("Tanpa rombongan");
  }

  const asatidzahCount =
    (peserta.is_asatidzah ? 1 : 0) + (peserta.jumlah_asatidzah ?? 0);
  if (asatidzahCount > 0) {
    items.push(`Asatidzah: ${asatidzahCount}`);
  }

  items.push(`Kendaraan: ${formatKendaraan(peserta.jenis_kendaraan)}`);

  return limitSummary(items);
}

export function formatStatusLabel(status: StatusKonfirmasi): string {
  switch (status) {
    case "confirmed":
      return "Terkonfirmasi";
    case "cancelled":
      return "Dibatalkan";
    default:
      return "Pending";
  }
}
