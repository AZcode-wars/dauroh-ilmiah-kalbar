import Link from "next/link";
import { ArrowRight } from "lucide-react";

const langkah = [
  {
    nomor: "01",
    judul: "Isi formulir pendaftaran",
    desc: "Lengkapi data diri, jumlah rombongan jika ada, serta perkiraan waktu keberangkatan dan kepulangan",
  },
  {
    nomor: "02",
    judul: "Konfirmasi ke panitia",
    desc: "Setelah formulir terkirim, hubungi panitia melalui nomor WhatsApp yang tertera di halaman konfirmasi registrasi berhasil untuk verifikasi data peserta",
  },
  {
    nomor: "03",
    judul: "Check-in di lokasi",
    desc: "Setibanya di Pondok Pesantren Darul Muwahhidin, lapor ke meja panitia untuk konfirmasi kehadiran peserta",
  },
];

export function AlurSection() {
  return (
    <section
      id="alur"
      className="scroll-mt-16 py-10 md:py-20 px-4 md:px-6 bg-background border-t border-border"
    >
      <div className="max-w-6xl mx-auto space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div className="space-y-2">
            <p className="text-sm font-medium text-brand-royal">
              Alur pendaftaran
            </p>
            <h2 className="font-serif text-3xl md:text-4xl font-medium text-foreground leading-[1.15]">
              Tiga Langkah Mengikuti Dauroh
            </h2>
          </div>

          <Link
            href="/register"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-royal hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-royal rounded self-start sm:self-auto"
          >
            Buka formulir pendaftaran
            <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
          </Link>
        </div>

        <div className="bg-card border border-border rounded-2xl grid md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-border overflow-hidden">
          {langkah.map((item) => (
            <div key={item.nomor} className="p-6 space-y-2.5">
              <span className="font-mono text-xs font-medium text-brand-royal tabular-nums block">
                {item.nomor}
              </span>
              <h3 className="font-sans text-base font-medium text-foreground">
                {item.judul}
              </h3>
              <p className="font-sans text-sm text-brand-body leading-relaxed">
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
