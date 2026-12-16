import { Utensils, BedDouble, SquareParking, Coffee } from "lucide-react";

const fasilitas = [
  {
    icon: Utensils,
    title: "Konsumsi Gratis",
    desc: "Hidangan makan 3 kali sehari selama acara berlangsung",
  },
  {
    icon: BedDouble,
    title: "Penginapan Pondok",
    desc: "Fasilitas menginap tersedia bagi peserta dari luar daerah",
  },
  {
    icon: SquareParking,
    title: "Area Parkir",
    desc: "Lahan parkir untuk kendaraan roda dua dan roda empat",
  },
  {
    icon: Coffee,
    title: "Snack dan Kopi",
    desc: "Kudapan dan minuman hangat tersedia di sela sesi kajian",
  },
];

export function FasilitasSection() {
  return (
    <section id="fasilitas" className="scroll-mt-16 py-10 md:py-20 px-4 md:px-6 bg-card border-y border-border">
      <div className="max-w-6xl mx-auto">
        <div className="grid md:grid-cols-12 gap-8 md:gap-12 items-start">
          <div className="md:col-span-4 space-y-3">
            <p className="text-sm font-medium text-brand-royal">Fasilitas</p>
            <h2 className="font-serif text-3xl md:text-4xl font-medium text-foreground leading-[1.15]">
              Nyaman untuk Menuntut Ilmu
            </h2>
            <p className="text-brand-body font-sans text-sm md:text-base leading-relaxed">
              Kebutuhan dasar peserta disiapkan panitia agar kajian diikuti dengan tenang
            </p>
          </div>

          <div className="md:col-span-8 grid sm:grid-cols-2 gap-4">
            {fasilitas.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="bg-background border border-border rounded-xl p-5 flex items-start gap-4"
                >
                  <div className="w-6 h-6 flex items-center justify-center text-muted-foreground shrink-0 mt-0.5">
                    <Icon className="w-[18px] h-[18px]" strokeWidth={1.5} />
                  </div>
                  <div>
                    <h3 className="font-sans text-base font-medium text-foreground mb-1">
                      {item.title}
                    </h3>
                    <p className="text-brand-body font-sans text-sm leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
