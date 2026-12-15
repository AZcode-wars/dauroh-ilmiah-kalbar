import { Utensils, BedDouble, SquareParking, Hamburger } from "lucide-react";
const fasilitas = [
  {
    icon: <Utensils className="w-8 h-8" />,
    title: "Konsumsi Gratis",
    desc: "Hidangan gratis 3x sehari selama acara berlangsung.",
  },
  {
    icon: <BedDouble className="w-8 h-8" />,
    title: "Penginapan Pondok",
    desc: "Fasilitas menginap tersedia untuk peserta.",
  },
  {
    icon: <SquareParking className="w-8 h-8" />,
    title: "Area Parkir",
    desc: "Area parkir untuk motor dan mobil peserta.",
  },
  {
    icon: <Hamburger className="w-8 h-8" />,
    title: "Snack dan Kopi",
    desc: "Tersedia snack dan kopi selama acara berlangsung.",
  },
];

export function FasilitasSection() {
  return (
    <section id="fasilitas" className="py-14 md:py-20 bg-brand-ice/45 border-y border-border/60">
      <div className="max-w-6xl mx-auto px-4">
        <div className="text-center mb-14">
          <p className="text-brand-sky font-sans text-xs md:text-sm font-bold tracking-[0.2em] uppercase mb-3">
            Fasilitas
          </p>

          <h2 className="font-serif text-3xl md:text-4xl font-bold text-brand-navy leading-snug">
            Nyaman &amp; Lengkap
          </h2>

          <p className="text-brand-body font-sans mt-3">
            Prioritas kami adalah kekhusyukan dan kenyamanan Anda.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {fasilitas.map((item) => (
            <div
              key={item.title}
              className="bg-white border border-border rounded-2xl p-7 text-center shadow-sm hover:border-brand-ocean/40 hover:shadow-md transition-all"
            >
              <div className="inline-flex items-center justify-center w-14 h-14 rounded-xl bg-brand-ice text-brand-royal mb-5">
                {item.icon}
              </div>

              <h3 className="font-serif text-xl font-semibold text-brand-navy mb-2">
                {item.title}
              </h3>

              <p className="text-brand-body font-sans text-sm leading-relaxed">
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
