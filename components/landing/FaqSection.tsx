"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";

// TODO: Edit pertanyaan dan jawaban FAQ sesuai kebutuhan panitia
const faqItems = [
  {
    q: "Apakah peserta yang tidak menginap di ma'had tetap perlu mendaftar?",
    a: "Ya, peserta dari luar Kabupaten Sintang yang tidak menginap tetap diharapkan mengisi formulir pendaftaran agar panitia dapat mendata kebutuhan konsumsi dan ketersediaan area parkir.",
  },
  {
    q: "Bagaimana ketentuan membawa keluarga atau rombongan?",
    a: "Aktifkan pilihan membawa rombongan pada formulir pendaftaran, lalu isi jumlah peserta ikhwan, akhwat, dan anak-anak sesuai kondisi rombongan Anda.",
  },
  {
    q: "Apakah ada kolom khusus untuk mendaftarkan anak-anak?",
    a: "Ya. Jika anak anda berusia dibawah 12 tahun, silakan isi di kolom input anak. Jika anak anda sudah diatas 12 tahun, silakan masukkan ke kolom input ikhwan dewasa.",
  },
  {
    q: "Apakah boleh datang menyusul pada hari kedua?",
    a: "Boleh. Silakan pilih opsi waktu keberangkatan Fleksibel pada formulir pendaftaran dan tuliskan perkiraan waktu kedatangan Anda.",
  },
  {
    q: "Bagaimana cara mengubah atau membatalkan data pendaftaran?",
    a: "Hubungi panitia melalui tautan WhatsApp yang tersedia di halaman utama atau halaman pendaftaran dengan menyertakan nama lengkap dan nomor WhatsApp yang didaftarkan.",
  },
];

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section
      id="faq"
      className="scroll-mt-16 py-10 md:py-20 px-4 md:px-6 bg-background border-t border-border"
    >
      <div className="max-w-6xl mx-auto grid lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        <div className="lg:col-span-4 space-y-3">
          <p className="text-sm font-medium text-brand-royal">
            FAQ (Frequently Asked Questions)
          </p>
          <h2 className="font-serif text-3xl md:text-4xl font-medium text-foreground leading-[1.15]">
            Pertanyaan yang Sering Diajukan
          </h2>
          <p className="text-brand-body font-sans text-sm md:text-base leading-relaxed">
            Informasi umum seputar pendaftaran, penginapan, dan kedatangan
            peserta
          </p>
        </div>

        <div className="lg:col-span-8 bg-card border border-border rounded-2xl divide-y divide-border overflow-hidden">
          {faqItems.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div key={item.q}>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  className="w-full px-5 md:px-6 py-4 md:py-5 flex items-center justify-between gap-4 text-left hover:bg-muted/50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-royal"
                >
                  <span className="font-sans text-sm md:text-base font-medium text-foreground">
                    {item.q}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-muted-foreground shrink-0 transition-transform duration-200 ${
                      isOpen ? "rotate-180" : ""
                    }`}
                    strokeWidth={1.5}
                  />
                </button>
                {isOpen && (
                  <div className="px-5 md:px-6 pb-5 pt-0 text-brand-body font-sans text-sm leading-relaxed">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
