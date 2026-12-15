"use client";

import type { UseFormRegister, UseFormWatch, UseFormSetValue, FieldErrors } from "react-hook-form";
import type { RegisterPesertaFormValues } from "@/lib/validations";

type TimeType = "jam_pasti" | "fleksibel";

interface TimeToggleFieldProps {
  label: string;
  typeField: "tipe_waktu_berangkat" | "tipe_waktu_kepulangan";
  fixedField: "waktu_berangkat" | "waktu_kepulangan";
  flexField: "deskripsi_berangkat" | "deskripsi_kepulangan";
  register: UseFormRegister<RegisterPesertaFormValues>;
  watch: UseFormWatch<RegisterPesertaFormValues>;
  setValue: UseFormSetValue<RegisterPesertaFormValues>;
  errors: FieldErrors<RegisterPesertaFormValues>;
}

export function TimeToggleField({
  label,
  typeField,
  fixedField,
  flexField,
  register,
  watch,
  setValue,
  errors,
}: TimeToggleFieldProps) {
  const currentType: TimeType = watch(typeField) ?? "jam_pasti";

  return (
    <section className="bg-white border border-border rounded-2xl p-6 shadow-sm flex flex-col gap-4">
      <h2 className="text-xs font-sans font-bold tracking-[0.2em] text-brand-sky uppercase">
        {label}
      </h2>

      {/* Segmented control */}
      <div className="flex bg-brand-ice rounded-xl p-1">
        <button
          type="button"
          onClick={() => setValue(typeField, "jam_pasti")}
          className={`flex-1 py-2 rounded-lg font-sans text-sm font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-ocean ${
            currentType === "jam_pasti"
              ? "bg-brand-royal text-white shadow-xs"
              : "text-brand-navy/70 hover:text-brand-navy"
          }`}
        >
          Jam Pasti
        </button>
        <button
          type="button"
          onClick={() => setValue(typeField, "fleksibel")}
          className={`flex-1 py-2 rounded-lg font-sans text-sm font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-ocean ${
            currentType === "fleksibel"
              ? "bg-brand-royal text-white shadow-xs"
              : "text-brand-navy/70 hover:text-brand-navy"
          }`}
        >
          Fleksibel
        </button>
      </div>

      {/* Input sesuai tipe yang dipilih */}
      {currentType === "jam_pasti" ? (
        <div className="space-y-1">
          <label className="font-sans text-sm font-semibold text-brand-navy">
            Pilih Waktu
          </label>
          <input
            type="datetime-local"
            {...register(fixedField)}
            className="w-full bg-background border border-border rounded-xl px-4 py-3 font-sans text-sm text-brand-navy focus-visible:outline-none focus-visible:border-brand-ocean focus-visible:ring-2 focus-visible:ring-brand-ocean/25 transition-colors"
          />
          {errors[fixedField] && (
            <p className="text-destructive font-sans text-xs mt-1">{errors[fixedField]?.message}</p>
          )}
        </div>
      ) : (
        <div className="space-y-1">
          <label className="font-sans text-sm font-semibold text-brand-navy">
            Jelaskan waktu {label.toLowerCase()} Anda
          </label>
          <textarea
            {...register(flexField)}
            rows={3}
            className="w-full bg-background border border-border rounded-xl px-4 py-3 font-sans text-sm text-brand-navy focus-visible:outline-none focus-visible:border-brand-ocean focus-visible:ring-2 focus-visible:ring-brand-ocean/25 transition-colors resize-none"
          />
          {errors[flexField] && (
            <p className="text-destructive font-sans text-xs mt-1">{errors[flexField]?.message}</p>
          )}
        </div>
      )}
    </section>
  );
}
