import { ArrowUpRight } from "lucide-react";

const jadwal = [
  {
    sesi: 1,
    waktu: "Bakda Asar",
    tanggal: "Jumat, 15 Januari 2027",
    judul: "Tausiyah Umum",
    desc: "Pengantar sebelum memasuki pembahasan tema inti dauroh",
  },
  {
    sesi: 2,
    waktu: "Bakda Isya",
    tanggal: "Jumat, 15 Januari 2027",
    judul: "Kajian Intensif I",
    desc: "Pembahasan awal materi utama tema dauroh",
  },
  {
    sesi: 3,
    waktu: "Bakda Subuh",
    tanggal: "Sabtu, 16 Januari 2027",
    judul: "Kajian Intensif II",
    desc: "Pertemuan kedua materi utama dauroh",
  },
  {
    sesi: 4,
    waktu: "Pukul 10.00",
    tanggal: "Sabtu, 16 Januari 2027",
    judul: "Kajian Intensif III",
    desc: "Pertemuan ketiga materi utama dauroh",
  },
  {
    sesi: 5,
    waktu: "Bakda Asar",
    tanggal: "Sabtu, 16 Januari 2027",
    judul: "Kajian Intensif IV",
    desc: "Pertemuan keempat materi utama dauroh",
  },
  {
    sesi: 6,
    waktu: "Bakda Isya",
    tanggal: "Sabtu, 16 Januari 2027",
    judul: "Kajian Intensif V",
    desc: "Pertemuan kelima materi utama dauroh",
  },
  {
    sesi: 7,
    waktu: "Bakda Subuh",
    tanggal: "Ahad, 17 Januari 2027",
    judul: "Tanya Jawab & Penutupan",
    desc: "Sesi tanya jawab terbuka dan penutupan dauroh",
  },
];

export function RundownSection() {
  return (
    <section
      id="rundown"
      className="scroll-mt-16 py-10 md:py-20 px-4 md:px-6 bg-background"
    >
      <div className="max-w-6xl mx-auto grid lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        <div className="lg:col-span-4 space-y-6">
          <div className="space-y-3">
            <p className="text-sm font-medium text-brand-royal">
              Rangkaian acara
            </p>
            <h2 className="font-serif text-3xl md:text-4xl font-medium text-foreground leading-[1.15]">
              Jadwal Dauroh
            </h2>
            <p className="text-brand-body font-sans text-sm md:text-base leading-relaxed">
              Tujuh sesi kajian selama tiga hari pelaksanaan di Manis Raya
            </p>
          </div>

          <div className="bg-card border border-border border-l-2 border-l-brand-royal rounded-xl p-5 space-y-2">
            <p className="font-mono text-xs text-muted-foreground tabular-nums">
              Jumat, 15 Januari 2027
            </p>
            <h3 className="font-sans text-base font-medium text-foreground">
              Khutbah Jumat
            </h3>
            <p className="text-brand-body font-sans text-sm leading-relaxed">
              Masjid Besar Al Falah Sekadau
            </p>
            <a
              href="https://maps.app.goo.gl/whCyR6hi78hGXHii6"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 pt-1 text-brand-royal font-medium text-sm hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-royal rounded"
            >
              Lihat di Google Maps
              <ArrowUpRight className="w-4 h-4" strokeWidth={1.5} />
            </a>
          </div>
        </div>

        <div className="lg:col-span-8 bg-card border border-border rounded-2xl divide-y divide-border overflow-hidden">
          {jadwal.map((item) => (
            <div
              key={item.sesi}
              className="p-5 md:px-6 md:py-5 flex flex-col sm:flex-row sm:items-baseline gap-2 sm:gap-6"
            >
              <div className="flex items-baseline gap-3 sm:w-56 shrink-0">
                <span className="font-mono text-xs font-medium text-brand-royal tabular-nums">
                  {String(item.sesi).padStart(2, "0")}
                </span>
                <span className="font-mono text-xs text-muted-foreground">
                  {item.tanggal} · {item.waktu}
                </span>
              </div>

              <div className="flex-1 min-w-0">
                <h3 className="font-sans text-base font-medium text-foreground">
                  {item.judul}
                </h3>
                <p className="text-brand-body font-sans text-sm mt-0.5 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
