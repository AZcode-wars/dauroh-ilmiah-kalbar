"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Save,
  Loader2,
  RotateCcw,
  Clock,
  Phone,
  CalendarDays,
  MapPin,
  BookOpen,
  Mic,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type FormData = {
  registration_open_at: string;
  registration_close_at: string;
  contact_person_wa: string;
  event_start_at: string;
  event_date_label: string;
  event_location_label: string;
  event_theme: string;
  event_speaker: string;
};

type RegistrationWindowStatus = {
  label: string;
  toneClass: string;
  dotClass: string;
  detail: string;
};

function getRegistrationWindowStatus(
  openAt: string,
  closeAt: string,
): RegistrationWindowStatus {
  const openMs = Date.parse(openAt);
  const closeMs = Date.parse(closeAt);
  const nowMs = Date.now();

  if (Number.isNaN(openMs) || Number.isNaN(closeMs)) {
    return {
      label: "Jadwal Belum Lengkap",
      toneClass: "border-border bg-muted text-muted-foreground",
      dotClass: "bg-muted-foreground",
      detail: "Lengkapi waktu buka dan tutup pendaftaran.",
    };
  }

  if (closeMs <= openMs) {
    return {
      label: "Jadwal Tidak Valid",
      toneClass: "border-red-200 bg-red-50 text-red-700",
      dotClass: "bg-red-600",
      detail: "Waktu tutup harus lebih lambat dari waktu buka.",
    };
  }

  if (nowMs < openMs) {
    return {
      label: "Belum Dibuka",
      toneClass: "border-amber-200 bg-amber-50 text-amber-800",
      dotClass: "bg-amber-600",
      detail: "Formulir pendaftaran publik belum menerima pendaftar.",
    };
  }

  if (nowMs > closeMs) {
    return {
      label: "Sudah Ditutup",
      toneClass: "border-border bg-muted text-muted-foreground",
      dotClass: "bg-muted-foreground",
      detail: "Periode pendaftaran telah berakhir.",
    };
  }

  return {
    label: "Sedang Dibuka",
    toneClass: "border-emerald-200 bg-emerald-50 text-emerald-800",
    dotClass: "bg-emerald-600",
    detail: "Formulir pendaftaran publik aktif menerima peserta.",
  };
}

function toDatetimeLocal(iso: string) {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function SettingsSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Memuat pengaturan"
      className="overflow-hidden rounded-xl border border-border bg-card"
    >
      <div className="flex items-center justify-between border-b border-border px-6 py-4">
        <div className="h-5 w-48 animate-pulse rounded bg-muted" />
        <div className="h-6 w-32 animate-pulse rounded-full bg-muted" />
      </div>
      <div className="divide-y divide-border">
        {[3, 5].map((fieldCount, sectionIdx) => (
          <div
            key={sectionIdx}
            className="grid gap-6 p-6 lg:grid-cols-[240px_1fr] lg:gap-10"
          >
            <div className="space-y-2">
              <div className="h-5 w-40 animate-pulse rounded bg-muted" />
              <div className="h-4 w-52 animate-pulse rounded bg-muted" />
            </div>
            <div className="space-y-4">
              {Array.from({ length: fieldCount }).map((_, idx) => (
                <div key={idx} className="space-y-2">
                  <div className="h-4 w-36 animate-pulse rounded bg-muted" />
                  <div className="h-10 w-full animate-pulse rounded-md bg-muted" />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="flex justify-end border-t border-border bg-muted/30 px-6 py-4">
        <div className="h-9 w-40 animate-pulse rounded-md bg-muted" />
      </div>
    </div>
  );
}

// Formulir pengaturan pendaftaran: waktu buka/tutup, nomor kontak, dan konten event landing page
export default function SettingsForm() {
  const [data, setData] = useState<FormData | null>(null);
  const [initialData, setInitialData] = useState<FormData | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch("/api/admin/settings")
      .then((r) => r.json())
      .then((d) => {
        const mapped: FormData = {
          registration_open_at: toDatetimeLocal(d.registration_open_at),
          registration_close_at: toDatetimeLocal(d.registration_close_at),
          contact_person_wa: d.contact_person_wa ?? "",
          event_start_at: toDatetimeLocal(d.event_start_at),
          event_date_label: d.event_date_label ?? "",
          event_location_label: d.event_location_label ?? "",
          event_theme: d.event_theme ?? "",
          event_speaker: d.event_speaker ?? "",
        };
        setData(mapped);
        setInitialData(mapped);
      })
      .catch(() => toast.error("Gagal memuat pengaturan"))
      .finally(() => setLoading(false));
  }, []);

  const isDirty = useMemo(() => {
    if (!data || !initialData) return false;
    return (
      data.registration_open_at !== initialData.registration_open_at ||
      data.registration_close_at !== initialData.registration_close_at ||
      data.contact_person_wa !== initialData.contact_person_wa ||
      data.event_start_at !== initialData.event_start_at ||
      data.event_date_label !== initialData.event_date_label ||
      data.event_location_label !== initialData.event_location_label ||
      data.event_theme !== initialData.event_theme ||
      data.event_speaker !== initialData.event_speaker
    );
  }, [data, initialData]);

  const windowStatus = useMemo(
    () =>
      getRegistrationWindowStatus(
        data?.registration_open_at ?? "",
        data?.registration_close_at ?? "",
      ),
    [data?.registration_open_at, data?.registration_close_at],
  );

  function handleReset() {
    if (initialData) {
      setData(initialData);
    }
  }

  async function handleSave() {
    if (!data) return;
    setSaving(true);

    try {
      const openDate = new Date(data.registration_open_at);
      const closeDate = new Date(data.registration_close_at);
      const eventStartDate = new Date(data.event_start_at);

      if (
        Number.isNaN(openDate.getTime()) ||
        Number.isNaN(closeDate.getTime()) ||
        Number.isNaN(eventStartDate.getTime())
      ) {
        toast.error("Pastikan semua kolom tanggal & waktu terisi dengan valid");
        return;
      }

      const body = {
        registration_open_at: openDate.toISOString(),
        registration_close_at: closeDate.toISOString(),
        contact_person_wa: data.contact_person_wa,
        event_start_at: eventStartDate.toISOString(),
        event_date_label: data.event_date_label,
        event_location_label: data.event_location_label,
        event_theme: data.event_theme,
        event_speaker: data.event_speaker,
      };

      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (!res.ok) {
        const err = await res.json();
        const detail =
          err.errors?.map((e: { message: string }) => e.message).join(", ") ||
          err.message ||
          "Gagal menyimpan";
        toast.error(detail);
        return;
      }

      const saved: FormData = {
        registration_open_at: toDatetimeLocal(body.registration_open_at),
        registration_close_at: toDatetimeLocal(body.registration_close_at),
        contact_person_wa: body.contact_person_wa,
        event_start_at: toDatetimeLocal(body.event_start_at),
        event_date_label: body.event_date_label,
        event_location_label: body.event_location_label,
        event_theme: body.event_theme,
        event_speaker: body.event_speaker,
      };

      toast.success("Pengaturan berhasil disimpan");
      setData(saved);
      setInitialData(saved);
    } catch {
      toast.error("Terjadi kesalahan sistem");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <SettingsSkeleton />;
  }

  return (
    <section className="overflow-hidden rounded-xl border border-border bg-card">
      {/* Status Jendela Pendaftaran */}
      <div className="flex flex-col gap-2 border-b border-border bg-muted/30 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-medium text-muted-foreground">
            Status Pendaftaran Publik
          </p>
          <p className="text-sm text-brand-navy">{windowStatus.detail}</p>
        </div>
        <span
          className={`inline-flex w-fit items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium ${windowStatus.toneClass}`}
        >
          <span className={`h-2 w-2 rounded-full ${windowStatus.dotClass}`} />
          {windowStatus.label}
        </span>
      </div>

      <div className="divide-y divide-border">
        {/* Bagian 1: Jadwal & Kontak */}
        <div className="grid gap-6 p-6 lg:grid-cols-[240px_1fr] lg:gap-10">
          <div className="space-y-1">
            <h2 className="font-serif text-lg font-semibold text-brand-navy">
              Jadwal &amp; Kontak
            </h2>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Menentukan kapan formulir dibuka secara otomatis dan nomor panitia
              tujuan konfirmasi WhatsApp.
            </p>
          </div>

          <div className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label
                  htmlFor="open_at"
                  className="flex items-center gap-2 text-sm font-medium text-brand-navy"
                >
                  <Clock className="h-4 w-4 text-brand-royal" />
                  Waktu Buka Pendaftaran
                </Label>
                <Input
                  id="open_at"
                  type="datetime-local"
                  className="bg-white font-mono text-sm"
                  value={data?.registration_open_at ?? ""}
                  onChange={(e) =>
                    setData((prev) =>
                      prev
                        ? { ...prev, registration_open_at: e.target.value }
                        : prev,
                    )
                  }
                />
              </div>

              <div className="space-y-2">
                <Label
                  htmlFor="close_at"
                  className="flex items-center gap-2 text-sm font-medium text-brand-navy"
                >
                  <Clock className="h-4 w-4 text-brand-royal" />
                  Waktu Tutup Pendaftaran
                </Label>
                <Input
                  id="close_at"
                  type="datetime-local"
                  className="bg-white font-mono text-sm"
                  value={data?.registration_close_at ?? ""}
                  onChange={(e) =>
                    setData((prev) =>
                      prev
                        ? { ...prev, registration_close_at: e.target.value }
                        : prev,
                    )
                  }
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="contact_wa"
                className="flex items-center gap-2 text-sm font-medium text-brand-navy"
              >
                <Phone className="h-4 w-4 text-brand-royal" />
                Nomor WA Contact Person
              </Label>
              <Input
                id="contact_wa"
                type="text"
                placeholder="08xxxxxxxxxx"
                className="bg-white font-mono text-sm sm:max-w-xs"
                value={data?.contact_person_wa ?? ""}
                onChange={(e) =>
                  setData((prev) =>
                    prev
                      ? { ...prev, contact_person_wa: e.target.value }
                      : prev,
                  )
                }
              />
              <p className="text-xs text-muted-foreground">
                Gunakan format 08... atau 628... untuk tautan bantuan peserta.
              </p>
            </div>
          </div>
        </div>

        {/* Bagian 2: Konten Event & Landing Page */}
        <div className="grid gap-6 p-6 lg:grid-cols-[240px_1fr] lg:gap-10">
          <div className="space-y-1">
            <h2 className="font-serif text-lg font-semibold text-brand-navy">
              Konten Event
            </h2>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Informasi utama yang ditampilkan pada hero dan hitung mundur di
              halaman utama publik.
            </p>
          </div>

          <div className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label
                  htmlFor="event_start_at"
                  className="flex items-center gap-2 text-sm font-medium text-brand-navy"
                >
                  <Clock className="h-4 w-4 text-brand-royal" />
                  Target Waktu Mulai Event (Countdown)
                </Label>
                <Input
                  id="event_start_at"
                  type="datetime-local"
                  className="bg-white font-mono text-sm"
                  value={data?.event_start_at ?? ""}
                  onChange={(e) =>
                    setData((prev) =>
                      prev ? { ...prev, event_start_at: e.target.value } : prev,
                    )
                  }
                />
              </div>

              <div className="space-y-2">
                <Label
                  htmlFor="event_date_label"
                  className="flex items-center gap-2 text-sm font-medium text-brand-navy"
                >
                  <CalendarDays className="h-4 w-4 text-brand-royal" />
                  Tanggal Pelaksanaan (Teks Badge &amp; Countdown)
                </Label>
                <Input
                  id="event_date_label"
                  type="text"
                  placeholder="Contoh: 21–23 Agustus 2026"
                  className="bg-white"
                  value={data?.event_date_label ?? ""}
                  onChange={(e) =>
                    setData((prev) =>
                      prev
                        ? { ...prev, event_date_label: e.target.value }
                        : prev,
                    )
                  }
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label
                  htmlFor="event_location_label"
                  className="flex items-center gap-2 text-sm font-medium text-brand-navy"
                >
                  <MapPin className="h-4 w-4 text-brand-royal" />
                  Lokasi Singkat (Teks Badge)
                </Label>
                <Input
                  id="event_location_label"
                  type="text"
                  placeholder="Contoh: Sintang-Manis Raya"
                  className="bg-white"
                  value={data?.event_location_label ?? ""}
                  onChange={(e) =>
                    setData((prev) =>
                      prev
                        ? { ...prev, event_location_label: e.target.value }
                        : prev,
                    )
                  }
                />
              </div>

              <div className="space-y-2">
                <Label
                  htmlFor="event_speaker"
                  className="flex items-center gap-2 text-sm font-medium text-brand-navy"
                >
                  <Mic className="h-4 w-4 text-brand-royal" />
                  Nama Pemateri
                </Label>
                <Input
                  id="event_speaker"
                  type="text"
                  placeholder="Contoh: Al-Ustadz Qomar Z.A, Lc."
                  className="bg-white"
                  value={data?.event_speaker ?? ""}
                  onChange={(e) =>
                    setData((prev) =>
                      prev ? { ...prev, event_speaker: e.target.value } : prev,
                    )
                  }
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="event_theme"
                className="flex items-center gap-2 text-sm font-medium text-brand-navy"
              >
                <BookOpen className="h-4 w-4 text-brand-royal" />
                Tema Event
              </Label>
              <Input
                id="event_theme"
                type="text"
                placeholder="Contoh: Transaksi Syariah Tanpa Riba di Era Digital"
                className="bg-white"
                value={data?.event_theme ?? ""}
                onChange={(e) =>
                  setData((prev) =>
                    prev ? { ...prev, event_theme: e.target.value } : prev,
                  )
                }
              />
            </div>
          </div>
        </div>
      </div>

      {/* Footer Aksi Form */}
      <div className="flex flex-col gap-3 border-t border-border bg-muted/30 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-muted-foreground">
          {isDirty
            ? "Ada perubahan yang belum disimpan."
            : "Semua perubahan pengaturan sudah tersimpan."}
        </p>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          {isDirty && (
            <Button
              type="button"
              variant="ghost"
              onClick={handleReset}
              disabled={saving}
              className="gap-2 text-muted-foreground hover:text-brand-navy"
            >
              <RotateCcw className="h-4 w-4" />
              Batalkan
            </Button>
          )}
          <Button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="gap-2 bg-brand-royal text-white hover:bg-brand-ocean disabled:opacity-50"
          >
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            Simpan Pengaturan
          </Button>
        </div>
      </div>
    </section>
  );
}
