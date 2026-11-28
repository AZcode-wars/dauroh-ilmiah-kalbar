"use client";

import { useEffect, useState } from "react";
import { Save, Loader2, Clock, Phone, CalendarDays, MapPin, BookOpen, Mic } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import AboutGalleryManager from "@/components/admin/AboutGalleryManager";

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

// Formulir pengaturan pendaftaran: waktu buka/tutup, nomor kontak, dan konten event landing page
export default function SettingsForm() {
  const [data, setData] = useState<FormData | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  useEffect(() => {
    fetch("/api/admin/settings")
      .then((r) => r.json())
      .then((d) => {
        // Konversi ISO ke format datetime-local (Y-m-d\TH:i)
        setData({
          registration_open_at: toDatetimeLocal(d.registration_open_at),
          registration_close_at: toDatetimeLocal(d.registration_close_at),
          contact_person_wa: d.contact_person_wa ?? "",
          event_start_at: toDatetimeLocal(d.event_start_at),
          event_date_label: d.event_date_label ?? "",
          event_location_label: d.event_location_label ?? "",
          event_theme: d.event_theme ?? "",
          event_speaker: d.event_speaker ?? "",
        });
      })
      .catch(() => setMessage({ type: "error", text: "Gagal memuat pengaturan" }))
      .finally(() => setLoading(false));
  }, []);

  function toDatetimeLocal(iso: string) {
    if (!iso) return "";
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return "";
    const pad = (n: number) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }

  async function handleSave() {
    if (!data) return;
    setSaving(true);
    setMessage(null);

    try {
      const openDate = new Date(data.registration_open_at);
      const closeDate = new Date(data.registration_close_at);
      const eventStartDate = new Date(data.event_start_at);

      if (Number.isNaN(openDate.getTime()) || Number.isNaN(closeDate.getTime()) || Number.isNaN(eventStartDate.getTime())) {
        setMessage({ type: "error", text: "Pastikan semua kolom tanggal & waktu terisi dengan valid" });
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
        const detail = err.errors?.map((e: { message: string }) => e.message).join(", ") || err.message || "Gagal menyimpan";
        setMessage({ type: "error", text: detail });
        return;
      }

      setMessage({ type: "success", text: "Pengaturan berhasil disimpan" });
      setData({
        registration_open_at: toDatetimeLocal(body.registration_open_at),
        registration_close_at: toDatetimeLocal(body.registration_close_at),
        contact_person_wa: body.contact_person_wa,
        event_start_at: toDatetimeLocal(body.event_start_at),
        event_date_label: body.event_date_label,
        event_location_label: body.event_location_label,
        event_theme: body.event_theme,
        event_speaker: body.event_speaker,
      });
    } catch {
      setMessage({ type: "error", text: "Terjadi kesalahan sistem" });
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="max-w-3xl space-y-6">
      {message && (
        <div
          className={`rounded-md px-4 py-3 text-sm ${
            message.type === "success"
              ? "bg-emerald/10 text-emerald"
              : "bg-red-50 text-red-600"
          }`}
        >
          {message.text}
        </div>
      )}

      <div className="space-y-4 rounded-lg border border-[#e2e8f0] bg-white p-6 shadow-[0_2px_8px_rgba(0,0,0,0.04)]">
        <div className="space-y-2">
          <Label htmlFor="open_at" className="flex items-center gap-2 text-sm font-semibold text-gray-700">
            <Clock className="h-4 w-4 text-emerald" />
            Waktu Buka Pendaftaran
          </Label>
          <Input
            id="open_at"
            type="datetime-local"
            value={data?.registration_open_at ?? ""}
            onChange={(e) => setData((prev) => prev ? { ...prev, registration_open_at: e.target.value } : prev)}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="close_at" className="flex items-center gap-2 text-sm font-semibold text-gray-700">
            <Clock className="h-4 w-4 text-emerald" />
            Waktu Tutup Pendaftaran
          </Label>
          <Input
            id="close_at"
            type="datetime-local"
            value={data?.registration_close_at ?? ""}
            onChange={(e) => setData((prev) => prev ? { ...prev, registration_close_at: e.target.value } : prev)}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="contact_wa" className="flex items-center gap-2 text-sm font-semibold text-gray-700">
            <Phone className="h-4 w-4 text-emerald" />
            Nomor WA Contact Person
          </Label>
          <Input
            id="contact_wa"
            type="text"
            placeholder="08xxxxxxxxxx"
            value={data?.contact_person_wa ?? ""}
            onChange={(e) => setData((prev) => prev ? { ...prev, contact_person_wa: e.target.value } : prev)}
          />
        </div>
      </div>

      <div className="space-y-4 rounded-lg border border-[#e2e8f0] bg-white p-6 shadow-[0_2px_8px_rgba(0,0,0,0.04)]">
        <h3 className="text-base font-semibold text-gray-800">
          Pengaturan Konten Event &amp; Landing Page
        </h3>

        <div className="space-y-2">
          <Label htmlFor="event_start_at" className="flex items-center gap-2 text-sm font-semibold text-gray-700">
            <Clock className="h-4 w-4 text-emerald" />
            Target Waktu Mulai Event (Countdown)
          </Label>
          <Input
            id="event_start_at"
            type="datetime-local"
            value={data?.event_start_at ?? ""}
            onChange={(e) => setData((prev) => prev ? { ...prev, event_start_at: e.target.value } : prev)}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="event_date_label" className="flex items-center gap-2 text-sm font-semibold text-gray-700">
            <CalendarDays className="h-4 w-4 text-emerald" />
            Tanggal Pelaksanaan (Teks Badge &amp; Countdown)
          </Label>
          <Input
            id="event_date_label"
            type="text"
            placeholder="Contoh: 21–23 Agustus 2026"
            value={data?.event_date_label ?? ""}
            onChange={(e) => setData((prev) => prev ? { ...prev, event_date_label: e.target.value } : prev)}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="event_location_label" className="flex items-center gap-2 text-sm font-semibold text-gray-700">
            <MapPin className="h-4 w-4 text-emerald" />
            Lokasi Singkat (Teks Badge)
          </Label>
          <Input
            id="event_location_label"
            type="text"
            placeholder="Contoh: Sintang-Manis Raya"
            value={data?.event_location_label ?? ""}
            onChange={(e) => setData((prev) => prev ? { ...prev, event_location_label: e.target.value } : prev)}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="event_theme" className="flex items-center gap-2 text-sm font-semibold text-gray-700">
            <BookOpen className="h-4 w-4 text-emerald" />
            Tema Event
          </Label>
          <Input
            id="event_theme"
            type="text"
            placeholder="Contoh: Transaksi Syariah Tanpa Riba di Era Digital"
            value={data?.event_theme ?? ""}
            onChange={(e) => setData((prev) => prev ? { ...prev, event_theme: e.target.value } : prev)}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="event_speaker" className="flex items-center gap-2 text-sm font-semibold text-gray-700">
            <Mic className="h-4 w-4 text-emerald" />
            Nama Pemateri
          </Label>
          <Input
            id="event_speaker"
            type="text"
            placeholder="Contoh: Al-Ustadz Qomar Z.A, Lc."
            value={data?.event_speaker ?? ""}
            onChange={(e) => setData((prev) => prev ? { ...prev, event_speaker: e.target.value } : prev)}
          />
        </div>
      </div>

      <AboutGalleryManager />

      <Button
        onClick={handleSave}
        disabled={saving}
        className="w-full gap-2 bg-emerald hover:bg-emerald-soft sm:w-auto"
      >
        {saving ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Save className="h-4 w-4" />
        )}
        Simpan Pengaturan
      </Button>
    </div>
  );
}
