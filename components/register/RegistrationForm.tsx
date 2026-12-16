"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState, useEffect, useRef } from "react";
import { toast } from "sonner";
import Link from "next/link";
import {
  registerPesertaSchema,
  canonicalizeRegisterInput,
  type RegisterPesertaFormValues,
  type RegisterPesertaOutput,
} from "@/lib/validations";
import {
  KABUPATEN_KALBAR,
  JENIS_KENDARAAN,
  PANITIA_KONFIRMASI_WA,
  ABU_YUSUF,
} from "@/lib/constants";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { TimeToggleField } from "@/components/register/TimeToggleField";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Loader2,
  Minus,
  Plus,
  Motorbike,
  CarFront,
  TramFront,
} from "lucide-react";

const kendaraanIcons: Record<string, React.ReactNode> = {
  motor: <Motorbike className="w-[18px] h-[18px]" strokeWidth={1.5} />,
  mobil: <CarFront className="w-[18px] h-[18px]" strokeWidth={1.5} />,
  angkutan_umum: <TramFront className="w-[18px] h-[18px]" strokeWidth={1.5} />,
};

// Batas maksimal karakter keterangan — disamakan dengan rule max(500) di lib/validations.ts
const MAX_KETERANGAN_LENGTH = 500;
const DRAFT_STORAGE_KEY = "dauroh_registration_draft_v1";
const DRAFT_TTL_MS = 24 * 60 * 60 * 1000;

type WizardStep = 0 | 1 | 2 | 3;

type RegistrationDraft = {
  step: WizardStep;
  values: Partial<RegisterPesertaFormValues>;
  savedAt: number;
};

const WIZARD_STEPS = [
  { id: 1 as const, num: "01", label: "Data Diri" },
  { id: 2 as const, num: "02", label: "Rombongan" },
  { id: 3 as const, num: "03", label: "Waktu" },
];

function RegistrationStepper({ currentStep }: { currentStep: WizardStep }) {
  return (
    <div
      aria-label="Progres pengisian formulir"
      className="bg-card border border-border rounded-2xl px-4 py-3.5 sm:px-6 space-y-2.5"
    >
      <div className="flex items-center justify-between">
        <span className="font-mono text-xs text-muted-foreground tabular-nums">
          Langkah {currentStep} dari {WIZARD_STEPS.length}
        </span>
        <span className="font-sans text-xs font-medium text-brand-royal">
          {WIZARD_STEPS.find((s) => s.id === currentStep)?.label}
        </span>
      </div>

      <div className="flex items-center">
        {WIZARD_STEPS.map((s, idx) => {
          const isDone = currentStep > s.id;
          const isActive = currentStep === s.id;
          return (
            <div
              key={s.id}
              className={`flex items-center ${idx < WIZARD_STEPS.length - 1 ? "flex-1" : ""}`}
            >
              <div className="flex items-center gap-2 shrink-0">
                <span
                  className={`w-7 h-7 rounded-full border flex items-center justify-center font-mono text-xs font-medium tabular-nums transition-colors ${
                    isDone
                      ? "bg-brand-royal border-brand-royal text-primary-foreground"
                      : isActive
                        ? "border-brand-royal text-brand-royal bg-background"
                        : "border-border text-muted-foreground bg-background"
                  }`}
                >
                  {isDone ? (
                    <Check className="w-3.5 h-3.5" strokeWidth={2} />
                  ) : (
                    s.num
                  )}
                </span>
                <span
                  className={`hidden sm:inline font-sans text-xs font-medium ${
                    isActive || isDone
                      ? "text-foreground"
                      : "text-muted-foreground"
                  }`}
                >
                  {s.label}
                </span>
              </div>

              {idx < WIZARD_STEPS.length - 1 && (
                <div
                  className={`h-px flex-1 mx-2 sm:mx-3 transition-colors ${
                    isDone ? "bg-brand-royal" : "bg-border"
                  }`}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function RegistrationForm({
  eventDateLabel = "15 - 17 Januari 2027",
}: {
  eventDateLabel?: string;
}) {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [step, setStep] = useState<WizardStep>(0);
  const [direction, setDirection] = useState<"next" | "prev">("next");
  const draftHydratedRef = useRef(false);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    getValues,
    reset,
    trigger,
    setError,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(registerPesertaSchema),
    defaultValues: {
      jenis_kelamin: "ikhwan",
      menginap: false,
      membawa_rombongan: false,
      amir_safar: null,
      driver: null,
      rombongan_ikhwan_dewasa: 0,
      rombongan_ikhwan_anak: 0,
      rombongan_akhwat_dewasa: 0,
      rombongan_akhwat_anak: 0,
      is_asatidzah: false,
      jumlah_asatidzah: 0,
      keterangan: null,
      tipe_waktu_berangkat: "fleksibel",
      waktu_berangkat: null,
      deskripsi_berangkat: null,
      tipe_waktu_kepulangan: "fleksibel",
      waktu_kepulangan: null,
      deskripsi_kepulangan: null,
      jenis_kendaraan: "motor",
    },
  });

  const menginap = watch("menginap");
  const membawaRombongan = watch("membawa_rombongan");
  const jenisKendaraan = watch("jenis_kendaraan");
  const jenisKelamin = watch("jenis_kelamin");
  const isAsatidzah = watch("is_asatidzah");
  const jumlahAsatidzah = watch("jumlah_asatidzah");
  const nama = watch("nama");
  const nomorWa = watch("nomor_wa");
  const asal = watch("asal");
  const amirSafar = watch("amir_safar");
  const driver = watch("driver");
  const keterangan = watch("keterangan");

  const isStep1Incomplete =
    !(nama ?? "").trim() || !(nomorWa ?? "").trim() || !(asal ?? "").trim();

  const totalRombongan =
    Number(watch("rombongan_ikhwan_dewasa") ?? 0) +
    Number(watch("rombongan_ikhwan_anak") ?? 0) +
    Number(watch("rombongan_akhwat_dewasa") ?? 0) +
    Number(watch("rombongan_akhwat_anak") ?? 0);

  const isStep2Incomplete =
    membawaRombongan &&
    (totalRombongan <= 0 ||
      !(amirSafar ?? "").trim() ||
      (jenisKendaraan !== "angkutan_umum" && !(driver ?? "").trim()));

  // Pulihkan progres draft dari localStorage saat halaman dimuat (maksimal 24 jam)
  useEffect(() => {
    try {
      const raw = localStorage.getItem(DRAFT_STORAGE_KEY);
      if (raw) {
        const draft = JSON.parse(raw) as RegistrationDraft;
        if (
          typeof draft.savedAt === "number" &&
          Date.now() - draft.savedAt <= DRAFT_TTL_MS &&
          draft.step >= 1 &&
          draft.step <= 3 &&
          draft.values
        ) {
          reset({ ...getValues(), ...draft.values });
          setStep(draft.step);
          toast.success("Progres berhasil dipulihkan!", {
            id: "registration-draft-restored",
          });
        } else {
          localStorage.removeItem(DRAFT_STORAGE_KEY);
        }
      }
    } catch {
      localStorage.removeItem(DRAFT_STORAGE_KEY);
    } finally {
      draftHydratedRef.current = true;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Simpan progres setiap kali input atau step berubah (mulai dari Step 1)
  useEffect(() => {
    if (!draftHydratedRef.current || step < 1) return;
    try {
      const draft: RegistrationDraft = {
        step,
        values: getValues(),
        savedAt: Date.now(),
      };
      localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(draft));
    } catch {
      // Abaikan jika storage penuh atau diblokir browser
    }
  }, [step, getValues]);

  useEffect(() => {
    const subscription = watch((values) => {
      if (!draftHydratedRef.current || step < 1) return;
      try {
        const draft: RegistrationDraft = {
          step,
          values,
          savedAt: Date.now(),
        };
        localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(draft));
      } catch {
        // Abaikan jika storage penuh atau diblokir browser
      }
    });
    return () => subscription.unsubscribe();
  }, [watch, step]);

  // State lokal: menandai apakah amir safar / driver diisi oleh orang lain (bukan pendaftar)
  const [amirNotSelf, setAmirNotSelf] = useState(false);
  const [driverNotSelf, setDriverNotSelf] = useState(false);

  // Fallback amir_safar = nama pendaftar selama "Bukan anda?" tidak aktif.
  useEffect(() => {
    if (membawaRombongan && !amirNotSelf) setValue("amir_safar", nama || "");
  }, [nama, amirNotSelf, membawaRombongan, setValue]);

  // Fallback driver = nama pendaftar, dengan kondisi sama + hanya kendaraan pribadi.
  useEffect(() => {
    if (
      membawaRombongan &&
      jenisKendaraan !== "angkutan_umum" &&
      !driverNotSelf
    ) {
      setValue("driver", nama || "");
    }
  }, [nama, driverNotSelf, membawaRombongan, jenisKendaraan, setValue]);

  function scrollToFirstError(fieldNames?: string[]) {
    setTimeout(() => {
      if (fieldNames) {
        for (const name of fieldNames) {
          const el = document.querySelector<HTMLElement>(`[name="${name}"]`);
          if (el) {
            el.scrollIntoView({ behavior: "smooth", block: "center" });
            el.focus({ preventScroll: true });
            return;
          }
        }
      }
      const fallbackError = document.querySelector<HTMLElement>(
        "[data-field-error='true']",
      );
      fallbackError?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 0);
  }

  function onInvalid(fieldErrors: Record<string, unknown>) {
    scrollToFirstError(Object.keys(fieldErrors));
  }

  async function handleNext() {
    if (step === 0) {
      setDirection("next");
      setStep(1);
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    if (step === 1) {
      const ok = await trigger([
        "nama",
        "nomor_wa",
        "asal",
        "jenis_kelamin",
        "menginap",
        "is_asatidzah",
      ]);
      if (!ok) {
        scrollToFirstError(["nama", "nomor_wa", "asal"]);
        return;
      }
      setDirection("next");
      setStep(2);
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    if (step === 2) {
      const ok = await trigger([
        "membawa_rombongan",
        "rombongan_ikhwan_dewasa",
        "rombongan_ikhwan_anak",
        "rombongan_akhwat_dewasa",
        "rombongan_akhwat_anak",
        "jumlah_asatidzah",
        "amir_safar",
        "driver",
        "jenis_kendaraan",
      ]);

      let step2Valid = ok;

      if (membawaRombongan) {
        const ikhwanDewasa = Number(watch("rombongan_ikhwan_dewasa") ?? 0);
        const ikhwanAnak = Number(watch("rombongan_ikhwan_anak") ?? 0);
        const akhwatDewasa = Number(watch("rombongan_akhwat_dewasa") ?? 0);
        const akhwatAnak = Number(watch("rombongan_akhwat_anak") ?? 0);
        const asatidzah = Number(watch("jumlah_asatidzah") ?? 0);
        const amir = (watch("amir_safar") ?? "").trim();
        const drv = (watch("driver") ?? "").trim();

        if (ikhwanDewasa + ikhwanAnak + akhwatDewasa + akhwatAnak <= 0) {
          setError("rombongan_ikhwan_dewasa", {
            type: "custom",
            message: "Harap rincian rombongan diisi terlebih dahulu!",
          });
          step2Valid = false;
        }
        if (asatidzah > ikhwanDewasa + akhwatDewasa) {
          setError("jumlah_asatidzah", {
            type: "custom",
            message: "Jumlah asatidzah tidak boleh melebihi jumlah dewasa",
          });
          step2Valid = false;
        }
        if (!amir) {
          setError("amir_safar", {
            type: "custom",
            message: "Harap Amir Safar diisi terlebih dahulu!",
          });
          step2Valid = false;
        }
        if (jenisKendaraan !== "angkutan_umum" && !drv) {
          setError("driver", {
            type: "custom",
            message: "Harap Driver diisi terlebih dahulu!",
          });
          step2Valid = false;
        }
      }

      if (!step2Valid) {
        scrollToFirstError(["amir_safar", "driver"]);
        return;
      }

      setDirection("next");
      setStep(3);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  function handlePrev() {
    setDirection("prev");
    setStep((s) => Math.max(0, s - 1) as WizardStep);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // Handler untuk submit form
  async function onSubmit(data: RegisterPesertaOutput) {
    setSubmitting(true);

    // Normalisasi data sebelum dikirim ke server
    const payload = canonicalizeRegisterInput(data);

    try {
      const res = await fetch("/api/peserta/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const result = await res.json();

      if (res.ok) {
        localStorage.removeItem(DRAFT_STORAGE_KEY);
        // Simpan data peserta ke sessionStorage untuk ditampilkan di halaman sukses
        sessionStorage.setItem(
          "registration_success_data",
          JSON.stringify(result.data),
        );
        router.push("/register/success");
        return;
      }

      if (res.status === 400) {
        const firstError =
          result.errors?.[0]?.message || "Data yang anda masukkan tidak valid";
        toast.error(firstError);
      } else if (res.status === 403) {
        toast.error("Pendaftaran sudah ditutup");
      } else if (res.status === 409) {
        toast.error("Nomor WA sudah terdaftar. Silahkan gunakan nomor lain");
      } else {
        toast.error("Terjadi kesalahan. Silahkan coba lagi");
      }
    } catch {
      toast.error("Gagal terhubung ke server. Periksa koneksi anda");
    } finally {
      setSubmitting(false);
    }
  }

  const stepAnimClass =
    direction === "next"
      ? "animate-in fade-in-0 slide-in-from-right-4 duration-200 motion-reduce:animate-none"
      : "animate-in fade-in-0 slide-in-from-left-4 duration-200 motion-reduce:animate-none";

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
            Pendaftaran
          </span>
        </div>
      </header>

      <form
        onSubmit={handleSubmit(onSubmit, onInvalid)}
        className="pt-20 pb-12 md:pt-24 md:pb-20 px-4 flex flex-col gap-4 max-w-xl mx-auto"
      >
        {/* Header Card */}
        <section className="bg-card border border-border rounded-2xl p-6">
          <h1 className="font-serif text-2xl font-medium text-foreground">
            Pendaftaran Peserta
          </h1>
          <p className="font-sans text-sm text-muted-foreground mt-1">
            Dauroh Ilmiah Kalbar · {eventDateLabel}
          </p>
        </section>

        {/* Timeline Stepper saat berada di step pengisian */}
        {step >= 1 && <RegistrationStepper currentStep={step} />}

        {/* STEP 0: Pengumuman */}
        {step === 0 && (
          <div key="step-0" className={`flex flex-col gap-4 ${stepAnimClass}`}>
            <section className="bg-card border border-border rounded-2xl p-6 flex flex-col gap-4">
              <div>
                <p className="font-serif text-lg font-medium text-foreground">
                  Bismillah
                </p>
                <p className="font-sans text-sm font-medium text-brand-royal mt-1">
                  Dauroh Ilmiah Kalimantan Barat di Manis Raya
                </p>
              </div>
              <p className="font-sans text-sm text-brand-body leading-relaxed">
                Bagi peserta yang berasal dari luar Kabupaten Sintang, baik yang
                akan menginap maupun tidak menginap, diharapkan melakukan
                registrasi terlebih dahulu melalui formulir berikut.
              </p>
              <div className="border-t border-border pt-4 space-y-2">
                <h2 className="text-sm font-sans font-medium text-brand-royal">
                  Konfirmasi Pendaftaran
                </h2>
                <p className="font-sans text-sm text-brand-body leading-relaxed">
                  Setelah mendaftar, harap konfirmasikan pendaftaran kepada
                  panitia untuk verifikasi data. Jika mengalami kendala
                  pengisian, hubungi:
                </p>
                <div className="flex flex-wrap gap-4 pt-1 text-sm">
                  <a
                    href={buildWhatsAppUrl(
                      ABU_YUSUF,
                      `Assalamu'alaikum, saya ingin bertanya tentang pendaftaran Dauroh Ilmiah Kalbar - Manis Raya (${eventDateLabel}).`,
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-brand-royal font-medium underline underline-offset-4 hover:text-brand-ocean transition-colors"
                  >
                    Abu Yusuf
                  </a>
                  <a
                    href={buildWhatsAppUrl(
                      PANITIA_KONFIRMASI_WA,
                      `Assalamu'alaikum, saya ingin bertanya tentang pendaftaran Dauroh Ilmiah Kalbar - Manis Raya (${eventDateLabel}).`,
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-brand-royal font-medium underline underline-offset-4 hover:text-brand-ocean transition-colors"
                  >
                    Ustadz Abu Zur&apos;ah
                  </a>
                </div>
              </div>
            </section>

            <button
              type="button"
              onClick={handleNext}
              className="w-full h-12 bg-brand-royal text-primary-foreground font-sans font-medium text-sm px-6 rounded-[10px] hover:bg-brand-ocean transition-colors flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-royal focus-visible:ring-offset-2"
            >
              Mulai Daftar
              <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
            </button>
          </div>
        )}

        {/* STEP 1: Data Diri */}
        {step === 1 && (
          <div key="step-1" className={`flex flex-col gap-4 ${stepAnimClass}`}>
            <section className="bg-card border border-border rounded-2xl p-6 flex flex-col gap-4">
              <h2 className="text-sm font-sans font-medium text-brand-royal">
                Data Diri
              </h2>

              <div className="space-y-1">
                <label className="font-sans text-sm font-semibold text-brand-navy">
                  Nama Lengkap
                </label>
                <input
                  type="text"
                  placeholder="Masukkan nama lengkap"
                  {...register("nama")}
                  className="w-full bg-background border border-border rounded-xl px-4 py-3 font-sans text-base sm:text-sm text-brand-navy focus-visible:outline-none focus-visible:border-brand-ocean focus-visible:ring-2 focus-visible:ring-brand-ocean/25 transition-colors"
                />
                {errors.nama && (
                  <p
                    data-field-error="true"
                    className="text-destructive font-sans text-xs mt-1"
                  >
                    {errors.nama.message}
                  </p>
                )}
              </div>

              <div className="space-y-1">
                <label className="font-sans text-sm font-semibold text-brand-navy">
                  Nomor WhatsApp
                </label>
                <input
                  type="tel"
                  placeholder="08xxxxxxxxxx"
                  {...register("nomor_wa")}
                  className="w-full bg-background border border-border rounded-xl px-4 py-3 font-sans text-base sm:text-sm text-brand-navy focus-visible:outline-none focus-visible:border-brand-ocean focus-visible:ring-2 focus-visible:ring-brand-ocean/25 transition-colors"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Mulai dengan 08 atau 628
                </p>
                {errors.nomor_wa && (
                  <p
                    data-field-error="true"
                    className="text-destructive font-sans text-xs mt-1"
                  >
                    {errors.nomor_wa.message}
                  </p>
                )}
              </div>

              <div className="space-y-1">
                <label className="font-sans text-sm font-semibold text-brand-navy">
                  Asal (Kabupaten/Kota)
                </label>
                <select
                  {...register("asal")}
                  className="w-full bg-background border border-border rounded-xl px-4 py-3 font-sans text-base sm:text-sm text-brand-navy focus-visible:outline-none focus-visible:border-brand-ocean focus-visible:ring-2 focus-visible:ring-brand-ocean/25 transition-colors appearance-none"
                >
                  <option value="">Pilih Kabupaten/Kota</option>
                  {KABUPATEN_KALBAR.map((kab) => (
                    <option key={kab} value={kab}>
                      {kab}
                    </option>
                  ))}
                </select>
                {errors.asal && (
                  <p
                    data-field-error="true"
                    className="text-destructive font-sans text-xs mt-1"
                  >
                    {errors.asal.message}
                  </p>
                )}
              </div>

              <div className="space-y-1">
                <label className="font-sans text-sm font-semibold text-brand-navy">
                  Jenis Kelamin
                </label>
                <div className="grid grid-cols-2 gap-3 pt-1">
                  <label
                    className={`flex items-center gap-2.5 min-h-11 px-3.5 rounded-xl border cursor-pointer transition-colors ${
                      jenisKelamin === "ikhwan"
                        ? "border-brand-royal bg-muted"
                        : "border-border bg-background"
                    }`}
                  >
                    <input
                      type="radio"
                      value="ikhwan"
                      checked={jenisKelamin === "ikhwan"}
                      onChange={() => setValue("jenis_kelamin", "ikhwan")}
                      className="w-4 h-4 text-brand-royal border-border focus:ring-brand-ocean/30"
                    />
                    <span className="font-sans text-sm text-foreground">
                      Laki-laki
                    </span>
                  </label>
                  <label
                    className={`flex items-center gap-2.5 min-h-11 px-3.5 rounded-xl border cursor-pointer transition-colors ${
                      jenisKelamin === "akhwat"
                        ? "border-brand-royal bg-muted"
                        : "border-border bg-background"
                    }`}
                  >
                    <input
                      type="radio"
                      value="akhwat"
                      checked={jenisKelamin === "akhwat"}
                      onChange={() => setValue("jenis_kelamin", "akhwat")}
                      className="w-4 h-4 text-brand-royal border-border focus:ring-brand-ocean/30"
                    />
                    <span className="font-sans text-sm text-foreground">
                      Perempuan
                    </span>
                  </label>
                </div>
                {errors.jenis_kelamin && (
                  <p
                    data-field-error="true"
                    className="text-destructive font-sans text-xs mt-1"
                  >
                    {errors.jenis_kelamin.message}
                  </p>
                )}
              </div>

              <div className="flex items-center justify-between py-2">
                <span className="font-sans text-sm font-semibold text-brand-navy">
                  Menginap selama acara?
                </span>
                <button
                  type="button"
                  onClick={() => setValue("menginap", !menginap)}
                  className={`relative w-12 h-6 rounded-full transition-colors ${
                    menginap ? "bg-brand-royal" : "bg-border"
                  }`}
                >
                  <span
                    className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform ${
                      menginap ? "translate-x-6" : ""
                    }`}
                  />
                </button>
              </div>

              <div className="flex items-center justify-between py-2">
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
                <button
                  type="button"
                  onClick={() => setValue("is_asatidzah", !isAsatidzah)}
                  className={`relative w-12 h-6 rounded-full transition-colors ${
                    isAsatidzah ? "bg-brand-royal" : "bg-border"
                  }`}
                >
                  <span
                    className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform ${
                      isAsatidzah ? "translate-x-6" : ""
                    }`}
                  />
                </button>
              </div>
            </section>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={handlePrev}
                className="h-12 border border-border bg-card text-foreground font-sans font-medium text-sm px-4 rounded-[10px] hover:bg-muted transition-colors flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-royal"
              >
                <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
                Sebelumnya
              </button>
              <button
                type="button"
                onClick={handleNext}
                disabled={step === 1 ? isStep1Incomplete : isStep2Incomplete}
                className="h-12 bg-brand-royal text-primary-foreground font-sans font-medium text-sm px-4 rounded-[10px] hover:bg-brand-ocean transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-royal focus-visible:ring-offset-2"
              >
                Lanjut
                <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
              </button>
            </div>
          </div>
        )}

        {/* STEP 2: Rombongan & Kendaraan */}
        {step === 2 && (
          <div key="step-2" className={`flex flex-col gap-4 ${stepAnimClass}`}>
            {/* Rombongan */}
            <section className="bg-card border border-border rounded-2xl p-6 flex flex-col gap-4">
              <h2 className="text-sm font-sans font-medium text-brand-royal">
                Rombongan
              </h2>

              <div className="flex items-center justify-between py-2">
                <span className="font-sans text-sm font-semibold text-brand-navy">
                  Saya membawa rombongan
                </span>
                <button
                  type="button"
                  onClick={() => setValue("membawa_rombongan", !membawaRombongan)}
                  className={`relative w-12 h-6 rounded-full transition-colors ${
                    membawaRombongan ? "bg-brand-royal" : "bg-border"
                  }`}
                >
                  <span
                    className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform ${
                      membawaRombongan ? "translate-x-6" : ""
                    }`}
                  />
                </button>
              </div>

              {membawaRombongan && (
                <div className="flex flex-col gap-3 pt-1">
                  {(
                    [
                      { name: "rombongan_ikhwan_dewasa", label: "Ikhwan: Dewasa" },
                      {
                        name: "rombongan_ikhwan_anak",
                        label: "Ikhwan: Anak (<12 thn)",
                      },
                      { name: "rombongan_akhwat_dewasa", label: "Akhwat: Dewasa" },
                      {
                        name: "rombongan_akhwat_anak",
                        label: "Akhwat: Anak (<12 thn)",
                      },
                      {
                        name: "jumlah_asatidzah",
                        label: "Asatidzah lain dalam rombongan",
                        hint: "Selain Anda. Jumlah tidak boleh melebihi jumlah orang dewasa.",
                      },
                    ] as const
                  ).map((field) => {
                    const rawVal = Number(watch(field.name) ?? 0);
                    const val = Number.isNaN(rawVal) ? 0 : rawVal;
                    const err = errors[field.name];
                    return (
                      <div
                        key={field.name}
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
                              disabled={val <= 0}
                              onClick={() =>
                                setValue(field.name, Math.max(0, val - 1), {
                                  shouldValidate: true,
                                })
                              }
                              className="w-11 h-11 rounded-lg border border-border bg-card text-foreground flex items-center justify-center hover:bg-muted disabled:opacity-40 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-royal"
                            >
                              <Minus className="w-4 h-4" strokeWidth={1.5} />
                            </button>
                            <span className="w-8 text-center font-mono text-base font-medium tabular-nums text-foreground">
                              {val}
                            </span>
                            <button
                              type="button"
                              aria-label={`Tambah ${field.label}`}
                              onClick={() =>
                                setValue(field.name, val + 1, {
                                  shouldValidate: true,
                                })
                              }
                              className="w-11 h-11 rounded-lg border border-border bg-card text-foreground flex items-center justify-center hover:bg-muted transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-royal"
                            >
                              <Plus className="w-4 h-4" strokeWidth={1.5} />
                            </button>
                          </div>
                        </div>
                        {"hint" in field && field.hint && (
                          <p className="text-xs text-muted-foreground">
                            {field.hint}
                          </p>
                        )}
                        {field.name === "jumlah_asatidzah" && isAsatidzah && (
                          <p className="text-xs text-brand-royal font-medium">
                            Total asatidzah: {1 + (Number(jumlahAsatidzah) || 0)}{" "}
                            (termasuk Anda)
                          </p>
                        )}
                        {err && (
                          <p
                            data-field-error="true"
                            className="text-destructive font-sans text-xs"
                          >
                            {err.message}
                          </p>
                        )}
                      </div>
                    );
                  })}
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
                  <button
                    type="button"
                    onClick={() => setAmirNotSelf(!amirNotSelf)}
                    className={`relative w-12 h-6 rounded-full transition-colors ${
                      amirNotSelf ? "bg-brand-royal" : "bg-border"
                    }`}
                  >
                    <span
                      className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform ${
                        amirNotSelf ? "translate-x-6" : ""
                      }`}
                    />
                  </button>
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
                      {...register("amir_safar")}
                      className="w-full bg-background border border-border rounded-xl px-4 py-3 font-sans text-base sm:text-sm text-brand-navy focus-visible:outline-none focus-visible:border-brand-ocean focus-visible:ring-2 focus-visible:ring-brand-ocean/25 transition-colors"
                    />
                  ) : (
                    <p className="font-sans text-sm text-brand-navy">
                      {nama ? `Anda — ${nama}` : "Anda"}
                    </p>
                  )}
                  {errors.amir_safar && (
                    <p
                      data-field-error="true"
                      className="text-destructive font-sans text-xs mt-1"
                    >
                      {errors.amir_safar.message}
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
                      setValue(
                        "jenis_kendaraan",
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
                  <button
                    type="button"
                    onClick={() => setDriverNotSelf(!driverNotSelf)}
                    className={`relative w-12 h-6 rounded-full transition-colors ${
                      driverNotSelf ? "bg-brand-royal" : "bg-border"
                    }`}
                  >
                    <span
                      className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform ${
                        driverNotSelf ? "translate-x-6" : ""
                      }`}
                    />
                  </button>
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
                      {...register("driver")}
                      className="w-full bg-background border border-border rounded-xl px-4 py-3 font-sans text-base sm:text-sm text-brand-navy focus-visible:outline-none focus-visible:border-brand-ocean focus-visible:ring-2 focus-visible:ring-brand-ocean/25 transition-colors"
                    />
                  ) : (
                    <p className="font-sans text-sm text-brand-navy">
                      {nama ? `Anda — ${nama}` : "Anda"}
                    </p>
                  )}
                  {errors.driver && (
                    <p
                      data-field-error="true"
                      className="text-destructive font-sans text-xs mt-1"
                    >
                      {errors.driver.message}
                    </p>
                  )}
                </div>
              </section>
            )}

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={handlePrev}
                className="h-12 border border-border bg-card text-foreground font-sans font-medium text-sm px-4 rounded-[10px] hover:bg-muted transition-colors flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-royal"
              >
                <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
                Sebelumnya
              </button>
              <button
                type="button"
                onClick={handleNext}
                disabled={isStep2Incomplete}
                className="h-12 bg-brand-royal text-primary-foreground font-sans font-medium text-sm px-4 rounded-[10px] hover:bg-brand-ocean transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-royal focus-visible:ring-offset-2"
              >
                Lanjut
                <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: Waktu Keberangkatan, Kepulangan, Keterangan, & Submit */}
        {step === 3 && (
          <div key="step-3" className={`flex flex-col gap-4 ${stepAnimClass}`}>
            <TimeToggleField
              label="Waktu Keberangkatan"
              typeField="tipe_waktu_berangkat"
              fixedField="waktu_berangkat"
              flexField="deskripsi_berangkat"
              register={register}
              watch={watch}
              setValue={setValue}
              errors={errors}
            />

            <TimeToggleField
              label="Waktu Kepulangan"
              typeField="tipe_waktu_kepulangan"
              fixedField="waktu_kepulangan"
              flexField="deskripsi_kepulangan"
              register={register}
              watch={watch}
              setValue={setValue}
              errors={errors}
            />

            <section className="bg-card border border-border rounded-2xl p-6 flex flex-col gap-4">
              <h2 className="text-sm font-sans font-medium text-brand-royal">
                Keterangan
              </h2>

              <div className="space-y-1">
                <textarea
                  rows={3}
                  maxLength={MAX_KETERANGAN_LENGTH}
                  placeholder="Catatan tambahan (opsional, maksimal 500 karakter)"
                  {...register("keterangan")}
                  className="w-full bg-background border border-border rounded-xl px-4 py-3 font-sans text-base sm:text-sm text-foreground focus-visible:outline-none focus-visible:border-brand-royal focus-visible:ring-2 focus-visible:ring-brand-royal/25 transition-colors resize-none"
                />
                <div className="flex items-center justify-between">
                  <p className="text-destructive font-sans text-xs mt-1">
                    {errors.keterangan?.message}
                  </p>
                  <span className="font-mono text-xs text-muted-foreground ml-auto tabular-nums">
                    {keterangan?.length ?? 0}/{MAX_KETERANGAN_LENGTH}
                  </span>
                </div>
              </div>
            </section>

            <div className="grid grid-cols-2 gap-3 mt-1">
              <button
                type="button"
                onClick={handlePrev}
                disabled={submitting}
                className="h-12 border border-border bg-card text-foreground font-sans font-medium text-sm px-4 rounded-[10px] hover:bg-muted transition-colors disabled:opacity-60 flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-royal"
              >
                <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
                Sebelumnya
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="h-12 bg-brand-royal text-primary-foreground font-sans font-medium text-sm px-4 rounded-[10px] hover:bg-brand-ocean transition-colors disabled:opacity-60 flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-royal focus-visible:ring-offset-2"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" strokeWidth={1.5} />
                    Mendaftarkan...
                  </>
                ) : (
                  <>
                    Daftar Sekarang
                    <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </form>
    </main>
  );
}
