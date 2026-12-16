"use client";

import type {
  UseFormRegister,
  UseFormWatch,
  UseFormSetValue,
  FieldErrors,
} from "react-hook-form";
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
    <section className="bg-card border border-border rounded-2xl p-6 flex flex-col gap-4">
      <h2 className="text-sm font-sans font-medium text-brand-royal">
        {label}
      </h2>

      {/* Segmented control */}
      <div className="flex bg-muted rounded-xl p-1">
        <button
          type="button"
          onClick={() => setValue(typeField, "fleksibel")}
          className={`flex-1 py-2 rounded-lg font-sans text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-royal ${
            currentType === "fleksibel"
              ? "bg-brand-royal text-primary-foreground"
              : "text-brand-body hover:text-foreground"
          }`}
        >
          Fleksibel
        </button>
        <button
          type="button"
          onClick={() => setValue(typeField, "jam_pasti")}
          className={`flex-1 py-2 rounded-lg font-sans text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-royal ${
            currentType === "jam_pasti"
              ? "bg-brand-royal text-primary-foreground"
              : "text-brand-body hover:text-foreground"
          }`}
        >
          Jam Pasti
        </button>
      </div>

      {/* Input sesuai tipe yang dipilih */}
      {currentType === "jam_pasti" ? (
        <div className="space-y-1.5">
          <label className="font-sans text-sm font-medium text-foreground">
            Pilih Waktu
          </label>
          <input
            type="datetime-local"
            {...register(fixedField)}
            className="w-full bg-background border border-border rounded-xl px-4 py-3 font-sans text-base sm:text-sm text-foreground focus-visible:outline-none focus-visible:border-brand-royal focus-visible:ring-2 focus-visible:ring-brand-royal/25 transition-colors"
          />
          {errors[fixedField] && (
            <p className="text-destructive font-sans text-xs mt-1">
              {errors[fixedField]?.message}
            </p>
          )}
        </div>
      ) : (
        <div className="space-y-1.5">
          <label className="font-sans text-sm font-medium text-foreground">
            Jelaskan waktu {label.toLowerCase()} Anda
          </label>
          <textarea
            {...register(flexField)}
            rows={3}
            className="w-full bg-background border border-border rounded-xl px-4 py-3 font-sans text-base sm:text-sm text-foreground focus-visible:outline-none focus-visible:border-brand-royal focus-visible:ring-2 focus-visible:ring-brand-royal/25 transition-colors resize-none"
          />
          {errors[flexField] && (
            <p className="text-destructive font-sans text-xs mt-1">
              {errors[flexField]?.message}
            </p>
          )}
        </div>
      )}
    </section>
  );
}
