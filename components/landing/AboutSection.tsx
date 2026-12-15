import { AboutImageGallery } from "@/components/landing/AboutImageGallery";
import type { AboutImage } from "@/types/about-image";

type AboutSectionProps = {
  images: AboutImage[];
};

export function AboutSection({ images }: AboutSectionProps) {
  return (
    <section className="py-14 md:py-20 px-4 bg-background">
      <p className="text-brand-sky font-sans text-xs md:text-sm font-bold tracking-[0.2em] uppercase mb-3 text-center">
        Tentang Dauroh
      </p>

      <h2 className="font-serif text-3xl md:text-4xl font-bold text-brand-navy leading-snug mb-8 text-center">
        Dauroh Ilmiah <span className="text-brand-royal">Kalimantan Barat</span>
      </h2>
      <div className="max-w-5xl mx-auto">
        <div className="bg-white border border-border rounded-2xl grid md:grid-cols-2 gap-8 p-6 md:p-10 shadow-sm items-center">
          <div className="space-y-5">
            <h3 className="font-serif text-2xl md:text-3xl font-bold text-brand-navy leading-snug">
              Istiqomah di Tengah Arus{" "}
              <span className="text-brand-royal">Fitnah Zaman</span>
            </h3>
            <p className="text-brand-body font-sans text-base md:text-lg leading-relaxed">
              Dauroh ilmiah bersama para asatidzah kibar sebagai bekal
              mengokohkan iman, menepis arus penyimpangan, dan meniti jalan
              lurus sesuai syariat Islam.
            </p>
            <blockquote className="border-l-4 border-brand-royal bg-brand-ice/60 rounded-r-xl px-4 py-3 text-brand-navy font-sans text-sm md:text-base leading-relaxed italic">
              Rasulullah ﷺ bersabda: &quot;Bersegeralah kalian mengerjakan amal
              saleh sebelum datangnya fitnah-fitnah yang dahsyat, laksana
              gelapnya malam yang pekat. Seseorang pada pagi hari masih dalam
              keadaan beriman, namun pada sore harinya menjadi kafir. Atau pada
              sore hari masih beriman, namun keesokan paginya telah menjadi
              kafir. Ia menukar agamanya dengan secuil kesenangan dunia.&quot;
              [HR. At-Tirmidzi]
            </blockquote>
          </div>
          <AboutImageGallery images={images} />
        </div>
      </div>
    </section>
  );
}
