"use client";

import { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
  ArrowLeft,
  CarFront,
  Check,
  Loader2,
  Motorbike,
  Search,
  TramFront,
  XCircle,
} from "lucide-react";
import type {
  JenisKendaraan,
  Peserta,
  StatusKonfirmasi,
  TipeWaktu,
} from "@/types/peserta";

const STATUS_LABEL: Record<
  StatusKonfirmasi,
  { text: string; className: string }
> = {
  pending: {
    text: "Menunggu Konfirmasi",
    className: "bg-amber-500/10 text-amber-700 border-amber-500/30",
  },
  confirmed: {
    text: "Terkonfirmasi Berangkat",
    className: "bg-emerald-500/10 text-emerald-700 border-emerald-500/30",
  },
  cancelled: {
    text: "Dibatalkan",
    className: "bg-destructive/10 text-destructive border-destructive/30",
  },
};

const KENDARAAN_OPTIONS: {
  value: JenisKendaraan;
  label: string;
  icon: React.ReactNode;
}[] = [
  {
    value: "motor",
    label: "Motor",
    icon: <Motorbike className="w-[18px] h-[18px]" strokeWidth={1.5} />,
  },
  {
    value: "mobil",
    label: "Mobil",
    icon: <CarFront className="w-[18px] h-[18px]" strokeWidth={1.5} />,
  },
  {
    value: "angkutan_umum",
    label: "Angkutan Umum",
    icon: <TramFront className="w-[18px] h-[18px]" strokeWidth={1.5} />,
  },
];

export default function KonfirmasiPage() {
  const [nomorWa, setNomorWa] = useState("");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [peserta, setPeserta] = useState<Peserta | null>(null);

  // State form edit rombongan
  const [menginap, setMenginap] = useState(false);
  const [membawaRombongan, setMembawaRombongan] = useState(false);
  const [amirSafar, setAmirSafar] = useState("");
  const [driver, setDriver] = useState("");
  const [ikhwanDewasa, setIkhwanDewasa] = useState(0);
  const [ikhwanAnak, setIkhwanAnak] = useState(0);
  const [akhwatDewasa, setAkhwatDewasa] = useState(0);
  const [akhwatAnak, setAkhwatAnak] = useState(0);
  const [isAsatidzah, setIsAsatidzah] = useState(false);
  const [jumlahAsatidzah, setJumlahAsatidzah] = useState(0);
  const [jenisKendaraan, setJenisKendaraan] = useState<JenisKendaraan>("motor");
  const [keterangan, setKeterangan] = useState("");
  const [tipeWaktuBerangkat, setTipeWaktuBerangkat] =
    useState<TipeWaktu>("jam_pasti");
  const [waktuBerangkat, setWaktuBerangkat] = useState("");
  const [deskripsiBerangkat, setDeskripsiBerangkat] = useState("");
  const [tipeWaktuKepulangan, setTipeWaktuKepulangan] =
    useState<TipeWaktu>("jam_pasti");
  const [waktuKepulangan, setWaktuKepulangan] = useState("");
  const [deskripsiKepulangan, setDeskripsiKepulangan] = useState("");

  function syncForm(data: Peserta) {
    setMenginap(data.menginap);
    setMembawaRombongan(data.membawa_rombongan);
    setAmirSafar(data.amir_safar ?? "");
    setDriver(data.driver ?? "");
    setIkhwanDewasa(data.rombongan_ikhwan_dewasa);
    setIkhwanAnak(data.rombongan_ikhwan_anak);
    setAkhwatDewasa(data.rombongan_akhwat_dewasa);
    setAkhwatAnak(data.rombongan_akhwat_anak);
    setIsAsatidzah(data.is_asatidzah);
    setJumlahAsatidzah(data.jumlah_asatidzah);
    setJenisKendaraan(data.jenis_kendaraan);
    setKeterangan(data.keterangan ?? "");
    setTipeWaktuBerangkat(data.tipe_waktu_berangkat);
    setWaktuBerangkat(data.waktu_berangkat ?? "");
    setDeskripsiBerangkat(data.deskripsi_berangkat ?? "");
    setTipeWaktuKepulangan(data.tipe_waktu_kepulangan);
    setWaktuKepulangan(data.waktu_kepulangan ?? "");
    setDeskripsiKepulangan(data.deskripsi_kepulangan ?? "");
  }

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch(
        `/api/peserta/konfirmasi?nomor_wa=${encodeURIComponent(nomorWa.trim())}`
      );
      const json = await res.json();

      if (!res.ok || !json.success) {
        setPeserta(null);
        toast.error(json.message ?? "Data pendaftaran tidak ditemukan");
        return;
      }

      setPeserta(json.data);
      syncForm(json.data);
    } catch {
      toast.error("Gagal menghubungi server. Silakan coba lagi.");
    } finally {
      setLoading(false);
    }
  }

  async function handleAction(action: "confirm" | "cancel" | "update") {
    if (!peserta) return;
    setSaving(true);

    try {
      const payload =
        action === "cancel"
          ? { nomor_wa: peserta.nomor_wa, action: "cancel" }
          : {
              nomor_wa: peserta.nomor_wa,
              action,
              menginap,
              membawa_rombongan: membawaRombongan,
              amir_safar: membawaRombongan ? amirSafar || null : null,
              driver:
                membawaRombongan && jenisKendaraan !== "angkutan_umum"
                  ? driver || null
                  : null,
              rombongan_ikhwan_dewasa: membawaRombongan ? ikhwanDewasa : 0,
              rombongan_ikhwan_anak: membawaRombongan ? ikhwanAnak : 0,
              rombongan_akhwat_dewasa: membawaRombongan ? akhwatDewasa : 0,
              rombongan_akhwat_anak: membawaRombongan ? akhwatAnak : 0,
              is_asatidzah: isAsatidzah,
              jumlah_asatidzah: isAsatidzah ? jumlahAsatidzah : 0,
              jenis_kendaraan: jenisKendaraan,
              keterangan: keterangan || null,
              tipe_waktu_berangkat: tipeWaktuBerangkat,
              waktu_berangkat:
                tipeWaktuBerangkat === "jam_pasti"
                  ? waktuBerangkat || null
                  : null,
              deskripsi_berangkat:
                tipeWaktuBerangkat === "fleksibel"
                  ? deskripsiBerangkat || null
                  : null,
              tipe_waktu_kepulangan: tipeWaktuKepulangan,
              waktu_kepulangan:
                tipeWaktuKepulangan === "jam_pasti"
                  ? waktuKepulangan || null
                  : null,
              deskripsi_kepulangan:
                tipeWaktuKepulangan === "fleksibel"
                  ? deskripsiKepulangan || null
                  : null,
            };

      const res = await fetch("/api/peserta/konfirmasi", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();

      if (!res.ok || !json.success) {
        toast.error(json.message ?? "Gagal menyimpan perubahan");
        return;
      }

      setPeserta(json.data);
      syncForm(json.data);
      toast.success(json.message);
    } catch {
      toast.error("Gagal menghubungi server. Silakan coba lagi.");
    } finally {
      setSaving(false);
    }
  }

  const badge = peserta
    ? STATUS_LABEL[peserta.status_konfirmasi ?? "pending"]
    : null;

  return (
    <main className="min-h-screen bg-background py-8 px-4 sm:py-12">
      <div className="mx-auto max-w-2xl space-y-6">
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Kembali ke Beranda
          </Link>
        </div>

        <div className="space-y-2">
          <h1 className="font-serif text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
            Konfirmasi &amp; Update Data Dauroh
          </h1>
          <p className="text-sm text-muted-foreground">
            Masukkan nomor WhatsApp yang digunakan saat mendaftar untuk
            konfirmasi keberangkatan atau mengubah data rombongan.
          </p>
        </div>

        <form
          onSubmit={handleSearch}
          className="bg-card border border-border rounded-2xl p-5 sm:p-6 space-y-3"
        >
          <label
            htmlFor="nomor_wa"
            className="block text-sm font-medium text-foreground"
          >
            Nomor WhatsApp
          </label>
          <div className="flex flex-col sm:flex-row gap-2.5">
            <input
              id="nomor_wa"
              type="text"
              value={nomorWa}
              onChange={(e) => setNomorWa(e.target.value)}
              placeholder="Contoh: 081234567890"
              className="flex-1 rounded-xl border border-input bg-background px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:border-brand-royal focus:outline-none"
              required
            />
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-royal px-5 py-2.5 text-sm font-medium text-primary-foreground hover:opacity-95 disabled:opacity-50 transition-opacity"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Search className="w-4 h-4" />
              )}
              {loading ? "Mencari..." : "Cek Data"}
            </button>
          </div>
        </form>

        {peserta && (
          <div className="bg-card border border-border rounded-2xl p-5 sm:p-6 space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border pb-4">
              <div>
                <h2 className="text-lg font-semibold text-foreground">
                  {peserta.nama}
                </h2>
                <p className="text-sm text-muted-foreground">
                  Asal: {peserta.asal} &bull; WA: {peserta.nomor_wa}
                </p>
              </div>
              {badge && (
                <span
                  className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-medium ${badge.className}`}
                >
                  {badge.text}
                </span>
              )}
            </div>

            <div className="space-y-5">
              <h3 className="font-mono text-xs font-medium uppercase tracking-wider text-muted-foreground">
                Data Rombongan &amp; Keberangkatan
              </h3>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label className="flex items-center gap-2.5 rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground cursor-pointer">
                  <input
                    type="checkbox"
                    checked={menginap}
                    onChange={(e) => setMenginap(e.target.checked)}
                    className="h-4 w-4 rounded border-input accent-brand-royal"
                  />
                  Menginap di lokasi
                </label>

                <label className="flex items-center gap-2.5 rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground cursor-pointer">
                  <input
                    type="checkbox"
                    checked={membawaRombongan}
                    onChange={(e) => setMembawaRombongan(e.target.checked)}
                    className="h-4 w-4 rounded border-input accent-brand-royal"
                  />
                  Membawa rombongan
                </label>
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-foreground">
                  Jenis Kendaraan
                </label>
                <div className="grid grid-cols-3 gap-2.5">
                  {KENDARAAN_OPTIONS.map((opt) => {
                    const active = jenisKendaraan === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setJenisKendaraan(opt.value)}
                        className={`flex flex-col items-center justify-center gap-1.5 rounded-xl border px-3 py-2.5 text-xs font-medium transition-colors ${
                          active
                            ? "border-brand-royal bg-brand-royal/5 text-brand-royal"
                            : "border-border bg-background text-muted-foreground hover:text-foreground"
                        }`}
                      >
                        {opt.icon}
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {membawaRombongan && (
                <div className="space-y-4 rounded-xl border border-border bg-background p-4">
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-medium text-muted-foreground">
                        Amir Safar
                      </label>
                      <input
                        type="text"
                        value={amirSafar}
                        onChange={(e) => setAmirSafar(e.target.value)}
                        className="mt-1 w-full rounded-lg border border-input bg-card px-3 py-2 text-sm text-foreground focus:border-brand-royal focus:outline-none"
                      />
                    </div>
                    {jenisKendaraan !== "angkutan_umum" && (
                      <div>
                        <label className="block text-xs font-medium text-muted-foreground">
                          Driver
                        </label>
                        <input
                          type="text"
                          value={driver}
                          onChange={(e) => setDriver(e.target.value)}
                          className="mt-1 w-full rounded-lg border border-input bg-card px-3 py-2 text-sm text-foreground focus:border-brand-royal focus:outline-none"
                        />
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    <div>
                      <label className="block text-xs font-medium text-muted-foreground">
                        Ikhwan Dewasa
                      </label>
                      <input
                        type="number"
                        min={0}
                        value={ikhwanDewasa}
                        onChange={(e) =>
                          setIkhwanDewasa(Number(e.target.value) || 0)
                        }
                        className="mt-1 w-full rounded-lg border border-input bg-card px-3 py-2 text-sm text-foreground focus:border-brand-royal focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-muted-foreground">
                        Ikhwan Anak
                      </label>
                      <input
                        type="number"
                        min={0}
                        value={ikhwanAnak}
                        onChange={(e) =>
                          setIkhwanAnak(Number(e.target.value) || 0)
                        }
                        className="mt-1 w-full rounded-lg border border-input bg-card px-3 py-2 text-sm text-foreground focus:border-brand-royal focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-muted-foreground">
                        Akhwat Dewasa
                      </label>
                      <input
                        type="number"
                        min={0}
                        value={akhwatDewasa}
                        onChange={(e) =>
                          setAkhwatDewasa(Number(e.target.value) || 0)
                        }
                        className="mt-1 w-full rounded-lg border border-input bg-card px-3 py-2 text-sm text-foreground focus:border-brand-royal focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-muted-foreground">
                        Akhwat Anak
                      </label>
                      <input
                        type="number"
                        min={0}
                        value={akhwatAnak}
                        onChange={(e) =>
                          setAkhwatAnak(Number(e.target.value) || 0)
                        }
                        className="mt-1 w-full rounded-lg border border-input bg-card px-3 py-2 text-sm text-foreground focus:border-brand-royal focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-4 pt-1">
                    <label className="flex items-center gap-2 text-xs font-medium text-foreground cursor-pointer">
                      <input
                        type="checkbox"
                        checked={isAsatidzah}
                        onChange={(e) => setIsAsatidzah(e.target.checked)}
                        className="h-4 w-4 rounded border-input accent-brand-royal"
                      />
                      Ada Asatidzah dalam rombongan
                    </label>
                    {isAsatidzah && (
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-muted-foreground">
                          Jumlah:
                        </span>
                        <input
                          type="number"
                          min={0}
                          value={jumlahAsatidzah}
                          onChange={(e) =>
                            setJumlahAsatidzah(Number(e.target.value) || 0)
                          }
                          className="w-20 rounded-lg border border-input bg-card px-2.5 py-1 text-sm text-foreground focus:border-brand-royal focus:outline-none"
                        />
                      </div>
                    )}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-2 rounded-xl border border-border bg-background p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-foreground">
                      Waktu Berangkat
                    </span>
                    <div className="flex rounded-lg border border-border bg-card p-0.5 text-xs">
                      <button
                        type="button"
                        onClick={() => setTipeWaktuBerangkat("jam_pasti")}
                        className={`rounded-md px-2.5 py-1 font-medium transition-colors ${
                          tipeWaktuBerangkat === "jam_pasti"
                            ? "bg-brand-royal text-primary-foreground"
                            : "text-muted-foreground hover:text-foreground"
                        }`}
                      >
                        Jam Pasti
                      </button>
                      <button
                        type="button"
                        onClick={() => setTipeWaktuBerangkat("fleksibel")}
                        className={`rounded-md px-2.5 py-1 font-medium transition-colors ${
                          tipeWaktuBerangkat === "fleksibel"
                            ? "bg-brand-royal text-primary-foreground"
                            : "text-muted-foreground hover:text-foreground"
                        }`}
                      >
                        Fleksibel
                      </button>
                    </div>
                  </div>
                  {tipeWaktuBerangkat === "jam_pasti" ? (
                    <input
                      type="text"
                      value={waktuBerangkat}
                      onChange={(e) => setWaktuBerangkat(e.target.value)}
                      placeholder="Contoh: 08:00 WIB"
                      className="w-full rounded-lg border border-input bg-card px-3 py-2 text-sm text-foreground focus:border-brand-royal focus:outline-none"
                    />
                  ) : (
                    <input
                      type="text"
                      value={deskripsiBerangkat}
                      onChange={(e) => setDeskripsiBerangkat(e.target.value)}
                      placeholder="Contoh: Ba'da Subuh"
                      className="w-full rounded-lg border border-input bg-card px-3 py-2 text-sm text-foreground focus:border-brand-royal focus:outline-none"
                    />
                  )}
                </div>

                <div className="space-y-2 rounded-xl border border-border bg-background p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-foreground">
                      Waktu Kepulangan
                    </span>
                    <div className="flex rounded-lg border border-border bg-card p-0.5 text-xs">
                      <button
                        type="button"
                        onClick={() => setTipeWaktuKepulangan("jam_pasti")}
                        className={`rounded-md px-2.5 py-1 font-medium transition-colors ${
                          tipeWaktuKepulangan === "jam_pasti"
                            ? "bg-brand-royal text-primary-foreground"
                            : "text-muted-foreground hover:text-foreground"
                        }`}
                      >
                        Jam Pasti
                      </button>
                      <button
                        type="button"
                        onClick={() => setTipeWaktuKepulangan("fleksibel")}
                        className={`rounded-md px-2.5 py-1 font-medium transition-colors ${
                          tipeWaktuKepulangan === "fleksibel"
                            ? "bg-brand-royal text-primary-foreground"
                            : "text-muted-foreground hover:text-foreground"
                        }`}
                      >
                        Fleksibel
                      </button>
                    </div>
                  </div>
                  {tipeWaktuKepulangan === "jam_pasti" ? (
                    <input
                      type="text"
                      value={waktuKepulangan}
                      onChange={(e) => setWaktuKepulangan(e.target.value)}
                      placeholder="Contoh: 16:00 WIB"
                      className="w-full rounded-lg border border-input bg-card px-3 py-2 text-sm text-foreground focus:border-brand-royal focus:outline-none"
                    />
                  ) : (
                    <input
                      type="text"
                      value={deskripsiKepulangan}
                      onChange={(e) => setDeskripsiKepulangan(e.target.value)}
                      placeholder="Contoh: Ba'da Ashar"
                      className="w-full rounded-lg border border-input bg-card px-3 py-2 text-sm text-foreground focus:border-brand-royal focus:outline-none"
                    />
                  )}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground">
                  Keterangan Tambahan
                </label>
                <textarea
                  rows={2}
                  value={keterangan}
                  onChange={(e) => setKeterangan(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-input bg-background px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:border-brand-royal focus:outline-none"
                  placeholder="Catatan tambahan (opsional)"
                />
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 border-t border-border pt-5">
              <button
                type="button"
                disabled={saving}
                onClick={() => handleAction("update")}
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-brand-royal px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-95 disabled:opacity-50 transition-opacity"
              >
                {saving ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Check className="w-4 h-4" />
                )}
                {saving ? "Menyimpan..." : "Simpan & Konfirmasi Berangkat"}
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => handleAction("cancel")}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-destructive/40 bg-background px-4 py-2.5 text-sm font-medium text-destructive hover:bg-destructive/5 disabled:opacity-50 transition-colors"
              >
                <XCircle className="w-4 h-4" />
                Batalkan Keberangkatan
              </button>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
