"use client";

import { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { formatInTimeZone } from "date-fns-tz";
import {
  ArrowLeft,
  CarFront,
  Check,
  Loader2,
  Minus,
  Motorbike,
  Plus,
  Search,
  TramFront,
  XCircle,
} from "lucide-react";
import { JENIS_KENDARAAN } from "@/lib/constants";
import type {
  JenisKendaraan,
  Peserta,
  StatusKonfirmasi,
  TipeWaktu,
} from "@/types/peserta";

const MAX_KETERANGAN_LENGTH = 500;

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

const kendaraanIcons: Record<string, React.ReactNode> = {
  motor: <Motorbike className="w-[18px] h-[18px]" strokeWidth={1.5} />,
  mobil: <CarFront className="w-[18px] h-[18px]" strokeWidth={1.5} />,
  angkutan_umum: <TramFront className="w-[18px] h-[18px]" strokeWidth={1.5} />,
};

function toDatetimeLocalWIB(value: string | null): string {
  if (!value) return "";
  try {
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return value;
    return formatInTimeZone(d, "Asia/Jakarta", "yyyy-MM-dd'T'HH:mm");
  } catch {
    return value;
  }
}

function ToggleSwitch({
  checked,
  onToggle,
  ariaLabel,
}: {
  checked: boolean;
  onToggle: () => void;
  ariaLabel: string;
}) {
  return (
    <button
      type="button"
      aria-label={ariaLabel}
      aria-pressed={checked}
      onClick={onToggle}
      className={`relative w-12 h-6 rounded-full shrink-0 transition-colors ${
        checked ? "bg-brand-royal" : "bg-border"
      }`}
    >
      <span
        className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform ${
          checked ? "translate-x-6" : ""
        }`}
      />
    </button>
  );
}

function TimeToggleSection({
  label,
  typeValue,
  onTypeChange,
  fixedValue,
  onFixedChange,
  flexValue,
  onFlexChange,
}: {
  label: string;
  typeValue: TipeWaktu;
  onTypeChange: (val: TipeWaktu) => void;
  fixedValue: string;
  onFixedChange: (val: string) => void;
  flexValue: string;
  onFlexChange: (val: string) => void;
}) {
  return (
    <section className="bg-card border border-border rounded-2xl p-6 flex flex-col gap-4">
      <h2 className="text-sm font-sans font-medium text-brand-royal">
        {label}
      </h2>

      {/* Segmented control */}
      <div className="flex bg-muted rounded-xl p-1">
        <button
          type="button"
          onClick={() => onTypeChange("fleksibel")}
          className={`flex-1 py-2 rounded-lg font-sans text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-royal ${
            typeValue === "fleksibel"
              ? "bg-brand-royal text-primary-foreground"
              : "text-brand-body hover:text-foreground"
          }`}
        >
          Fleksibel
        </button>
        <button
          type="button"
          onClick={() => onTypeChange("jam_pasti")}
          className={`flex-1 py-2 rounded-lg font-sans text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-royal ${
            typeValue === "jam_pasti"
              ? "bg-brand-royal text-primary-foreground"
              : "text-brand-body hover:text-foreground"
          }`}
        >
          Jam Pasti
        </button>
      </div>

      {typeValue === "jam_pasti" ? (
        <div className="space-y-1.5">
          <label className="font-sans text-sm font-medium text-foreground">
            Pilih Waktu
          </label>
          <input
            type="datetime-local"
            value={fixedValue}
            onChange={(e) => onFixedChange(e.target.value)}
            className="w-full bg-background border border-border rounded-xl px-4 py-3 font-sans text-base sm:text-sm text-foreground focus-visible:outline-none focus-visible:border-brand-royal focus-visible:ring-2 focus-visible:ring-brand-royal/25 transition-colors"
          />
        </div>
      ) : (
        <div className="space-y-1.5">
          <label className="font-sans text-sm font-medium text-foreground">
            Jelaskan waktu {label.toLowerCase()} Anda
          </label>
          <textarea
            value={flexValue}
            onChange={(e) => onFlexChange(e.target.value)}
            rows={3}
            className="w-full bg-background border border-border rounded-xl px-4 py-3 font-sans text-base sm:text-sm text-foreground focus-visible:outline-none focus-visible:border-brand-royal focus-visible:ring-2 focus-visible:ring-brand-royal/25 transition-colors resize-none"
          />
        </div>
      )}
    </section>
  );
}

export default function KonfirmasiPage() {
  const [nomorWa, setNomorWa] = useState("");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [peserta, setPeserta] = useState<Peserta | null>(null);

  // State form edit (non-identitas)
  const [menginap, setMenginap] = useState(false);
  const [membawaRombongan, setMembawaRombongan] = useState(false);
  const [amirNotSelf, setAmirNotSelf] = useState(false);
  const [amirSafar, setAmirSafar] = useState("");
  const [driverNotSelf, setDriverNotSelf] = useState(false);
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
    useState<TipeWaktu>("fleksibel");
  const [waktuBerangkat, setWaktuBerangkat] = useState("");
  const [deskripsiBerangkat, setDeskripsiBerangkat] = useState("");
  const [tipeWaktuKepulangan, setTipeWaktuKepulangan] =
    useState<TipeWaktu>("fleksibel");
  const [waktuKepulangan, setWaktuKepulangan] = useState("");
  const [deskripsiKepulangan, setDeskripsiKepulangan] = useState("");

  function syncForm(data: Peserta) {
    setMenginap(data.menginap);
    setMembawaRombongan(data.membawa_rombongan);

    const hasOtherAmir = Boolean(
      data.amir_safar && data.amir_safar.trim() !== data.nama.trim(),
    );
    setAmirNotSelf(hasOtherAmir);
    setAmirSafar(data.amir_safar ?? data.nama);

    const hasOtherDriver = Boolean(
      data.driver && data.driver.trim() !== data.nama.trim(),
    );
    setDriverNotSelf(hasOtherDriver);
    setDriver(data.driver ?? data.nama);

    setIkhwanDewasa(data.rombongan_ikhwan_dewasa);
    setIkhwanAnak(data.rombongan_ikhwan_anak);
    setAkhwatDewasa(data.rombongan_akhwat_dewasa);
    setAkhwatAnak(data.rombongan_akhwat_anak);
    setIsAsatidzah(data.is_asatidzah);
    setJumlahAsatidzah(data.jumlah_asatidzah);
    setJenisKendaraan(data.jenis_kendaraan);
    setKeterangan(data.keterangan ?? "");
    setTipeWaktuBerangkat(data.tipe_waktu_berangkat);
    setWaktuBerangkat(toDatetimeLocalWIB(data.waktu_berangkat));
    setDeskripsiBerangkat(data.deskripsi_berangkat ?? "");
    setTipeWaktuKepulangan(data.tipe_waktu_kepulangan);
    setWaktuKepulangan(toDatetimeLocalWIB(data.waktu_kepulangan));
    setDeskripsiKepulangan(data.deskripsi_kepulangan ?? "");
  }

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch(
        `/api/peserta/konfirmasi?nomor_wa=${encodeURIComponent(nomorWa.trim())}`,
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
      toast.error("Gagal terhubung ke server. Periksa koneksi anda");
    } finally {
      setLoading(false);
    }
  }

  async function handleAction(action: "confirm" | "cancel" | "update") {
    if (!peserta) return;

    if (action !== "cancel") {
      if (membawaRombongan) {
        const total =
          ikhwanDewasa + ikhwanAnak + akhwatDewasa + akhwatAnak;
        if (total <= 0) {
          toast.error("Harap rincian rombongan diisi terlebih dahulu!");
          return;
        }
        if (jumlahAsatidzah > ikhwanDewasa + akhwatDewasa) {
          toast.error("Jumlah asatidzah tidak boleh melebihi jumlah dewasa");
          return;
        }
        const effectiveAmir = amirNotSelf ? amirSafar.trim() : peserta.nama;
        if (!effectiveAmir) {
          toast.error("Harap Amir Safar diisi terlebih dahulu!");
          return;
        }
        const effectiveDriver = driverNotSelf ? driver.trim() : peserta.nama;
        if (jenisKendaraan !== "angkutan_umum" && !effectiveDriver) {
          toast.error("Harap Driver diisi terlebih dahulu!");
          return;
        }
      }

      if (tipeWaktuBerangkat === "jam_pasti" && !waktuBerangkat) {
        toast.error("Harap Waktu Berangkat diisi terlebih dahulu!");
        return;
      }
      if (tipeWaktuBerangkat === "fleksibel" && !deskripsiBerangkat.trim()) {
        toast.error("Harap Deskripsi Waktu Berangkat diisi terlebih dahulu!");
        return;
      }
      if (tipeWaktuKepulangan === "jam_pasti" && !waktuKepulangan) {
        toast.error("Harap Waktu Kepulangan diisi terlebih dahulu!");
        return;
      }
      if (tipeWaktuKepulangan === "fleksibel" && !deskripsiKepulangan.trim()) {
        toast.error("Harap Deskripsi Waktu Kepulangan diisi terlebih dahulu!");
        return;
      }
    }

    setSaving(true);

    try {
      const effectiveAmir = amirNotSelf ? amirSafar.trim() : peserta.nama;
      const effectiveDriver = driverNotSelf ? driver.trim() : peserta.nama;

      const payload =
        action === "cancel"
          ? { nomor_wa: peserta.nomor_wa, action: "cancel" }
          : {
              nomor_wa: peserta.nomor_wa,
              action,
              menginap,
              membawa_rombongan: membawaRombongan,
              amir_safar: membawaRombongan ? effectiveAmir || null : null,
              driver:
                membawaRombongan && jenisKendaraan !== "angkutan_umum"
                  ? effectiveDriver || null
                  : null,
              rombongan_ikhwan_dewasa: membawaRombongan ? ikhwanDewasa : 0,
              rombongan_ikhwan_anak: membawaRombongan ? ikhwanAnak : 0,
              rombongan_akhwat_dewasa: membawaRombongan ? akhwatDewasa : 0,
              rombongan_akhwat_anak: membawaRombongan ? akhwatAnak : 0,
              is_asatidzah: isAsatidzah,
              jumlah_asatidzah: membawaRombongan ? jumlahAsatidzah : 0,
              jenis_kendaraan: jenisKendaraan,
              keterangan: keterangan.trim() || null,
              tipe_waktu_berangkat: tipeWaktuBerangkat,
              waktu_berangkat:
                tipeWaktuBerangkat === "jam_pasti"
                  ? waktuBerangkat || null
                  : null,
              deskripsi_berangkat:
                tipeWaktuBerangkat === "fleksibel"
                  ? deskripsiBerangkat.trim() || null
                  : null,
              tipe_waktu_kepulangan: tipeWaktuKepulangan,
              waktu_kepulangan:
                tipeWaktuKepulangan === "jam_pasti"
                  ? waktuKepulangan || null
                  : null,
              deskripsi_kepulangan:
                tipeWaktuKepulangan === "fleksibel"
                  ? deskripsiKepulangan.trim() || null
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
      toast.error("Gagal terhubung ke server. Periksa koneksi anda");
    } finally {
      setSaving(false);
    }
  }

  const badge = peserta
    ? STATUS_LABEL[peserta.status_konfirmasi ?? "pending"]
    : null;

  const rombonganSteppers = [
    {
      key: "ikhwan_dewasa",
      label: "Ikhwan: Dewasa",
      value: ikhwanDewasa,
      setter: setIkhwanDewasa,
    },
    {
      key: "ikhwan_anak",
      label: "Ikhwan: Anak (<12 thn)",
      value: ikhwanAnak,
      setter: setIkhwanAnak,
    },
    {
      key: "akhwat_dewasa",
      label: "Akhwat: Dewasa",
      value: akhwatDewasa,
      setter: setAkhwatDewasa,
    },
    {
      key: "akhwat_anak",
      label: "Akhwat: Anak (<12 thn)",
      value: akhwatAnak,
      setter: setAkhwatAnak,
    },
    {
      key: "jumlah_asatidzah",
      label: "Asatidzah lain dalam rombongan",
      hint: "Selain Anda. Jumlah tidak boleh melebihi jumlah orang dewasa.",
      value: jumlahAsatidzah,
      setter: setJumlahAsatidzah,
    },
  ];

  return (
    <main className="min-h-screen bg-background">
      {/* Top App Bar */}
      <header className="fixed top-0 w-full z-50 bg-background/95 backdrop-blur-sm h-16 flex items-center px-4 md:px-6 border-b border-border">
        <div className="max-w-xl w-full mx-auto flex items-center gap-2">
          <Link
            href="/"
            aria-label="Kembali ke beranda"
            className="w-9 h-9 -ml-2 flex items-center justify-center text-foreground hover:bg-muted transition-colors rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-royal"
          >
            <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
          </Link>
          <span className="font-serif text-lg font-medium text-foreground">
            Konfirmasi
          </span>
        </div>
      </header>

      <div className="pt-20 pb-12 md:pt-24 md:pb-20 px-4 flex flex-col gap-4 max-w-xl mx-auto">
        {/* Header Card */}
        <section className="bg-card border border-border rounded-2xl p-6">
          <h1 className="font-serif text-2xl font-medium text-foreground">
            Konfirmasi &amp; Update Data
          </h1>
          <p className="font-sans text-sm text-muted-foreground mt-1">
            Dauroh Ilmiah Kalbar · Konfirmasi keberangkatan &amp; pembaruan
            rombongan
          </p>
        </section>

        {/* Pencarian Nomor WhatsApp */}
        <form
          onSubmit={handleSearch}
          className="bg-card border border-border rounded-2xl p-6 flex flex-col gap-4"
        >
          <h2 className="text-sm font-sans font-medium text-brand-royal">
            Cari Data Pendaftaran
          </h2>

          <div className="space-y-1">
            <label
              htmlFor="nomor_wa"
              className="font-sans text-sm font-semibold text-brand-navy"
            >
              Nomor WhatsApp
            </label>
            <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
              <input
                id="nomor_wa"
                type="tel"
                value={nomorWa}
                onChange={(e) => setNomorWa(e.target.value)}
                placeholder="08xxxxxxxxxx"
                className="flex-1 bg-background border border-border rounded-xl px-4 py-3 font-sans text-base sm:text-sm text-brand-navy focus-visible:outline-none focus-visible:border-brand-ocean focus-visible:ring-2 focus-visible:ring-brand-ocean/25 transition-colors"
                required
              />
              <button
                type="submit"
                disabled={loading}
                className="h-12 bg-brand-royal text-primary-foreground font-sans font-medium text-sm px-5 rounded-[10px] hover:bg-brand-ocean transition-colors disabled:opacity-50 flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-royal focus-visible:ring-offset-2 shrink-0"
              >
                {loading ? (
                  <Loader2 className="w-4 h-4 animate-spin" strokeWidth={1.5} />
                ) : (
                  <Search className="w-4 h-4" strokeWidth={1.5} />
                )}
                {loading ? "Mencari..." : "Cek Data"}
              </button>
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Mulai dengan 08 atau 628
            </p>
          </div>
        </form>

        {peserta && (
          <div className="flex flex-col gap-4 animate-in fade-in-0 slide-in-from-bottom-2 duration-200 motion-reduce:animate-none">
            {/* Identitas Peserta (Read-only) */}
            <section className="bg-card border border-border rounded-2xl p-6 flex flex-col gap-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="text-sm font-sans font-medium text-brand-royal">
                    Data Peserta
                  </h2>
                  <p className="font-serif text-xl font-medium text-foreground mt-1">
                    {peserta.nama}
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

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 border-t border-border pt-4 text-sm">
                <div>
                  <p className="text-xs text-muted-foreground">Nomor WA</p>
                  <p className="font-mono text-sm text-foreground mt-0.5">
                    {peserta.nomor_wa}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Asal</p>
                  <p className="font-sans text-sm text-foreground mt-0.5">
                    {peserta.asal}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Jenis Kelamin</p>
                  <p className="font-sans text-sm text-foreground mt-0.5">
                    {peserta.jenis_kelamin === "ikhwan"
                      ? "Laki-laki"
                      : "Perempuan"}
                  </p>
                </div>
              </div>
            </section>

            {/* Akomodasi & Status Asatidzah */}
            <section className="bg-card border border-border rounded-2xl p-6 flex flex-col gap-4">
              <h2 className="text-sm font-sans font-medium text-brand-royal">
                Kehadiran &amp; Status
              </h2>

              <div className="flex items-center justify-between py-2">
                <span className="font-sans text-sm font-semibold text-brand-navy">
                  Menginap selama acara?
                </span>
                <ToggleSwitch
                  ariaLabel="Menginap selama acara?"
                  checked={menginap}
                  onToggle={() => setMenginap(!menginap)}
                />
              </div>

              <div className="flex items-center justify-between gap-4 py-2">
                <div>
                  <span className="font-sans text-sm font-semibold text-brand-navy">
                    Saya asatidzah
                  </span>
                  <p className="text-xs text-muted-foreground mt-1 max-w-72">
                    Asatidzah adalah orang dewasa. Jika diaktifkan, Anda
                    otomatis dihitung sebagai asatidzah (1) dan dikeluarkan dari
                    hitungan Ikhwan/Akhwat Dewasa.
                  </p>
                </div>
                <ToggleSwitch
                  ariaLabel="Saya asatidzah"
                  checked={isAsatidzah}
                  onToggle={() => setIsAsatidzah(!isAsatidzah)}
                />
              </div>
            </section>

            {/* Rombongan */}
            <section className="bg-card border border-border rounded-2xl p-6 flex flex-col gap-4">
              <h2 className="text-sm font-sans font-medium text-brand-royal">
                Rombongan
              </h2>

              <div className="flex items-center justify-between py-2">
                <span className="font-sans text-sm font-semibold text-brand-navy">
                  Saya membawa rombongan
                </span>
                <ToggleSwitch
                  ariaLabel="Saya membawa rombongan"
                  checked={membawaRombongan}
                  onToggle={() => setMembawaRombongan(!membawaRombongan)}
                />
              </div>

              {membawaRombongan && (
                <div className="flex flex-col gap-3 pt-1">
                  {rombonganSteppers.map((field) => (
                    <div
                      key={field.key}
                      className="rounded-xl border border-border bg-background px-4 py-3 space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <span className="font-sans text-sm font-medium text-foreground">
                          {field.label}
                        </span>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            aria-label={`Kurangi ${field.label}`}
                            disabled={field.value <= 0}
                            onClick={() =>
                              field.setter(Math.max(0, field.value - 1))
                            }
                            className="w-11 h-11 rounded-lg border border-border bg-card text-foreground flex items-center justify-center hover:bg-muted disabled:opacity-40 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-royal"
                          >
                            <Minus className="w-4 h-4" strokeWidth={1.5} />
                          </button>
                          <span className="w-8 text-center font-mono text-base font-medium tabular-nums text-foreground">
                            {field.value}
                          </span>
                          <button
                            type="button"
                            aria-label={`Tambah ${field.label}`}
                            onClick={() => field.setter(field.value + 1)}
                            className="w-11 h-11 rounded-lg border border-border bg-card text-foreground flex items-center justify-center hover:bg-muted transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-royal"
                          >
                            <Plus className="w-4 h-4" strokeWidth={1.5} />
                          </button>
                        </div>
                      </div>
                      {field.hint && (
                        <p className="text-xs text-muted-foreground">
                          {field.hint}
                        </p>
                      )}
                      {field.key === "jumlah_asatidzah" && isAsatidzah && (
                        <p className="text-xs text-brand-royal font-medium">
                          Total asatidzah: {1 + (Number(jumlahAsatidzah) || 0)}{" "}
                          (termasuk Anda)
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Amir Safar */}
            {membawaRombongan && (
              <section className="bg-card border border-border rounded-2xl p-6 flex flex-col gap-4">
                <h2 className="text-sm font-sans font-medium text-brand-royal">
                  Amir Safar
                </h2>

                <div className="flex items-center justify-between py-2">
                  <span className="font-sans text-sm font-semibold text-brand-navy">
                    Bukan anda?
                  </span>
                  <ToggleSwitch
                    ariaLabel="Amir safar bukan anda"
                    checked={amirNotSelf}
                    onToggle={() => {
                      const next = !amirNotSelf;
                      setAmirNotSelf(next);
                      if (next && amirSafar === peserta.nama) {
                        setAmirSafar("");
                      } else if (!next) {
                        setAmirSafar(peserta.nama);
                      }
                    }}
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-sans text-sm font-semibold text-brand-navy">
                    Siapa amir safar?
                  </label>
                  <p className="text-xs text-muted-foreground">
                    Amir safar memimpin perjalanan rombongan
                  </p>
                  {amirNotSelf ? (
                    <input
                      type="text"
                      placeholder="Masukkan nama amir safar"
                      value={amirSafar}
                      onChange={(e) => setAmirSafar(e.target.value)}
                      className="w-full bg-background border border-border rounded-xl px-4 py-3 font-sans text-base sm:text-sm text-brand-navy focus-visible:outline-none focus-visible:border-brand-ocean focus-visible:ring-2 focus-visible:ring-brand-ocean/25 transition-colors mt-1"
                    />
                  ) : (
                    <p className="font-sans text-sm text-brand-navy pt-1">
                      Anda — {peserta.nama}
                    </p>
                  )}
                </div>
              </section>
            )}

            {/* Kendaraan */}
            <section className="bg-card border border-border rounded-2xl p-6 flex flex-col gap-4">
              <h2 className="text-sm font-sans font-medium text-brand-royal">
                Kendaraan
              </h2>

              <div className="grid grid-cols-3 gap-3">
                {JENIS_KENDARAAN.map((k) => (
                  <button
                    key={k.value}
                    type="button"
                    onClick={() =>
                      setJenisKendaraan(
                        k.value as "motor" | "mobil" | "angkutan_umum",
                      )
                    }
                    className={`flex flex-col items-center gap-2 p-4 rounded-xl border transition-colors duration-150 ${
                      jenisKendaraan === k.value
                        ? "border-brand-royal bg-muted"
                        : "border-border bg-background hover:bg-muted/60"
                    }`}
                  >
                    <span
                      className={
                        jenisKendaraan === k.value
                          ? "text-brand-royal"
                          : "text-muted-foreground"
                      }
                    >
                      {kendaraanIcons[k.value]}
                    </span>
                    <span
                      className={`text-xs font-sans font-medium ${
                        jenisKendaraan === k.value
                          ? "text-foreground"
                          : "text-brand-body"
                      }`}
                    >
                      {k.label}
                    </span>
                  </button>
                ))}
              </div>

              <p className="text-xs text-muted-foreground leading-relaxed">
                Mobil berlaku untuk mobil pribadi maupun rental/sewa. Jika
                menggunakan taksi, travel, atau bus, pilih Angkutan Umum.
              </p>
            </section>

            {/* Driver */}
            {membawaRombongan && jenisKendaraan !== "angkutan_umum" && (
              <section className="bg-card border border-border rounded-2xl p-6 flex flex-col gap-4">
                <h2 className="text-sm font-sans font-medium text-brand-royal">
                  Driver
                </h2>

                <div className="flex items-center justify-between py-2">
                  <span className="font-sans text-sm font-semibold text-brand-navy">
                    Bukan anda?
                  </span>
                  <ToggleSwitch
                    ariaLabel="Driver bukan anda"
                    checked={driverNotSelf}
                    onToggle={() => {
                      const next = !driverNotSelf;
                      setDriverNotSelf(next);
                      if (next && driver === peserta.nama) {
                        setDriver("");
                      } else if (!next) {
                        setDriver(peserta.nama);
                      }
                    }}
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-sans text-sm font-semibold text-brand-navy">
                    Siapa driver?
                  </label>
                  <p className="text-xs text-muted-foreground">
                    Driver mengendarai kendaraan rombongan
                  </p>
                  {driverNotSelf ? (
                    <input
                      type="text"
                      placeholder="Masukkan nama driver"
                      value={driver}
                      onChange={(e) => setDriver(e.target.value)}
                      className="w-full bg-background border border-border rounded-xl px-4 py-3 font-sans text-base sm:text-sm text-brand-navy focus-visible:outline-none focus-visible:border-brand-ocean focus-visible:ring-2 focus-visible:ring-brand-ocean/25 transition-colors mt-1"
                    />
                  ) : (
                    <p className="font-sans text-sm text-brand-navy pt-1">
                      Anda — {peserta.nama}
                    </p>
                  )}
                </div>
              </section>
            )}

            {/* Waktu Keberangkatan */}
            <TimeToggleSection
              label="Waktu Keberangkatan"
              typeValue={tipeWaktuBerangkat}
              onTypeChange={setTipeWaktuBerangkat}
              fixedValue={waktuBerangkat}
              onFixedChange={setWaktuBerangkat}
              flexValue={deskripsiBerangkat}
              onFlexChange={setDeskripsiBerangkat}
            />

            {/* Waktu Kepulangan */}
            <TimeToggleSection
              label="Waktu Kepulangan"
              typeValue={tipeWaktuKepulangan}
              onTypeChange={setTipeWaktuKepulangan}
              fixedValue={waktuKepulangan}
              onFixedChange={setWaktuKepulangan}
              flexValue={deskripsiKepulangan}
              onFlexChange={setDeskripsiKepulangan}
            />

            {/* Keterangan */}
            <section className="bg-card border border-border rounded-2xl p-6 flex flex-col gap-4">
              <h2 className="text-sm font-sans font-medium text-brand-royal">
                Keterangan
              </h2>

              <div className="space-y-1">
                <textarea
                  rows={3}
                  maxLength={MAX_KETERANGAN_LENGTH}
                  placeholder="Catatan tambahan (opsional, maksimal 500 karakter)"
                  value={keterangan}
                  onChange={(e) => setKeterangan(e.target.value)}
                  className="w-full bg-background border border-border rounded-xl px-4 py-3 font-sans text-base sm:text-sm text-foreground focus-visible:outline-none focus-visible:border-brand-royal focus-visible:ring-2 focus-visible:ring-brand-royal/25 transition-colors resize-none"
                />
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs text-muted-foreground ml-auto tabular-nums">
                    {keterangan.length}/{MAX_KETERANGAN_LENGTH}
                  </span>
                </div>
              </div>
            </section>

            {/* Tombol Aksi */}
            <div className="flex flex-col sm:flex-row gap-3 mt-1">
              <button
                type="button"
                disabled={saving}
                onClick={() => handleAction("cancel")}
                className="h-12 border border-destructive/40 bg-card text-destructive font-sans font-medium text-sm px-4 rounded-[10px] hover:bg-destructive/5 transition-colors disabled:opacity-60 flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-destructive"
              >
                <XCircle className="w-4 h-4" strokeWidth={1.5} />
                Batalkan Keberangkatan
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => handleAction("update")}
                className="flex-1 h-12 bg-brand-royal text-primary-foreground font-sans font-medium text-sm px-4 rounded-[10px] hover:bg-brand-ocean transition-colors disabled:opacity-60 flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-royal focus-visible:ring-offset-2"
              >
                {saving ? (
                  <>
                    <Loader2
                      className="w-4 h-4 animate-spin"
                      strokeWidth={1.5}
                    />
                    Menyimpan...
                  </>
                ) : (
                  <>
                    <Check className="w-4 h-4" strokeWidth={1.5} />
                    Simpan &amp; Konfirmasi Berangkat
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
