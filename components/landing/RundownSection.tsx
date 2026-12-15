import { ArrowUpRight } from "lucide-react";
const jadwal = [
  {
    sesi: 1,
    waktu: "Bakda Asar",
    tanggal: "Jumat, 15 Januari 2027",
    judul: "Tausiyah Umum",
    desc: "Tausiyah umum sebelum memasuki tema inti.",
  },
  {
    sesi: 2,
    waktu: "Bakda Isya",
    tanggal: "Jumat, 15 Januari 2027",
    judul: "Kajian Intensif",
    desc: "Kajian intensif mendalami materi tema dauroh.",
  },
  {
    sesi: 3,
    waktu: "Bakda Subuh",
    tanggal: "Sabtu, 16 Januari 2027",
    judul: "Kajian Intensif",
    desc: "Kajian intensif sesi lanjutan dengan pendalaman materi dan tanya jawab.",
  },
  {
    sesi: 4,
    waktu: "Pukul 10.00",
    tanggal: "Sabtu, 16 Januari 2027",
    judul: "Kajian Intensif",
    desc: "Kajian intensif sesi lanjutan dengan pendalaman materi dan tanya jawab.",
  },
  {
    sesi: 5,
    waktu: "Bakda Asar",
    tanggal: "Sabtu, 16 Januari 2027",
    judul: "Kajian Intensif",
    desc: "Kajian intensif sesi sore dengan pendalaman materi dan tanya jawab.",
  },
  {
    sesi: 6,
    waktu: "Bakda Isya",
    tanggal: "Sabtu, 16 Januari 2027",
    judul: "Kajian Intensif",
    desc: "Kajian intensif sesi malam dan dan tanya jawab.",
  },
  {
    sesi: 7,
    waktu: "Bakda Subuh",
    tanggal: "Ahad, 17 Januari 2027",
    judul: "Tanya Jawab",
    desc: "Sesi tanya jawab dan penutupan dauroh.",
  },
];

export function RundownSection() {
  return (
    <section id="rundown" className="py-14 md:py-20 px-4 bg-background">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-14">
          <p className="text-brand-sky font-sans text-xs md:text-sm font-bold tracking-[0.2em] uppercase mb-3">
            Rangkaian Acara
          </p>

          <h2 className="font-serif text-3xl md:text-4xl font-bold text-brand-navy leading-snug">
            Jadwal Dauroh
          </h2>
        </div>

        <div className="relative">
          <div className="absolute left-[23px] top-0 bottom-0 w-px bg-border" />

          <div className="space-y-8">
            <div className="relative pl-14">
              <div className="absolute left-[11px] top-1.5 w-[25px] h-[25px] rounded-full bg-brand-royal border-4 border-background" />

              <div className="bg-white border border-border rounded-2xl p-6 shadow-sm">
                <span className="inline-block bg-brand-ice text-brand-royal border border-brand-ocean/20 font-sans text-xs font-semibold px-3 py-1 rounded-full mb-3">
                  Jumat, 15 Januari 2027
                </span>

                <h3 className="font-serif text-xl font-semibold text-brand-navy mb-2">
                  Khutbah Jumat
                </h3>

                <p className="text-brand-body font-sans leading-relaxed">
                  Khutbah Jumat di Masjid Besar Al Falah Sekadau
                </p>
                <p className="font-sans leading-relaxed mt-3 flex items-center gap-1">
                  <a
                    href="https://maps.app.goo.gl/whCyR6hi78hGXHii6"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-brand-sky font-semibold text-sm hover:text-brand-royal hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-ocean rounded"
                  >
                    Lihat di Google Maps
                    <ArrowUpRight className="w-4 h-4" />
                  </a>
                </p>
              </div>
            </div>
            {jadwal.map((item) => (
              <div key={item.sesi} className="relative pl-14">
                <div className="absolute left-[11px] top-1.5 w-[25px] h-[25px] rounded-full bg-brand-royal border-4 border-background" />

                <div className="bg-white border border-border rounded-2xl p-6 shadow-sm">
                  <div className="flex flex-wrap items-center gap-2 mb-3">
                    <span className="inline-block bg-brand-gold text-brand-navy font-sans text-xs font-extrabold tracking-wider uppercase px-2.5 py-1 rounded-md">
                      Sesi 0{item.sesi}
                    </span>
                    <span className="inline-block bg-brand-ice text-brand-royal border border-brand-ocean/20 font-sans text-xs font-semibold px-3 py-1 rounded-full">
                      {item.tanggal} · {item.waktu}
                    </span>
                  </div>

                  <h3 className="font-serif text-xl font-semibold text-brand-navy mb-2">
                    {item.judul}
                  </h3>

                  <p className="text-brand-body font-sans text-sm md:text-base leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
