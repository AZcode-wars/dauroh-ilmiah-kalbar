export function AboutSection() {
  return (
    <section className="py-10 md:py-20 px-4 md:px-6 bg-background">
      <div className="max-w-6xl mx-auto grid md:grid-cols-12 gap-8 md:gap-12 items-start">
        <div className="md:col-span-5 space-y-4">
          <p className="text-sm font-medium text-brand-royal">
            Tentang dauroh
          </p>
          <h2 className="font-serif text-3xl md:text-4xl font-medium text-foreground leading-[1.15]">
            Bekal Ilmu di Tengah Arus Fitnah Zaman
          </h2>
          <p className="text-brand-body font-sans text-base leading-relaxed">
            Dauroh ilmiah bersama para asatidzah kibar sebagai bekal mengokohkan
            iman, menepis arus penyimpangan, dan meniti jalan lurus sesuai
            syariat Islam.
          </p>
        </div>

        <div className="md:col-span-7">
          <blockquote className="bg-card border border-border border-l-2 border-l-brand-royal rounded-xl p-6 md:p-8 text-foreground font-sans text-base leading-relaxed">
            <p>
              Rasulullah ﷺ bersabda: &ldquo;Bersegeralah kalian mengerjakan amal
              saleh sebelum datangnya fitnah-fitnah yang dahsyat, laksana
              gelapnya malam yang pekat. Seseorang pada pagi hari masih dalam
              keadaan beriman, namun pada sore harinya menjadi kafir. Atau pada
              sore hari masih beriman, namun keesokan paginya telah menjadi
              kafir. Ia menukar agamanya dengan secuil kesenangan dunia.&rdquo;
            </p>
            <footer className="mt-3 text-sm text-muted-foreground font-mono">
              HR. At-Tirmidzi
            </footer>
          </blockquote>
        </div>
      </div>
    </section>
  );
}
