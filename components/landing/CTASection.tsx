import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { RegisterLoadingLink } from "@/components/register/RegisterLoadingLink";

interface CTASectionProps {
  contactWa: string;
}

export function CTASection({ contactWa }: CTASectionProps) {
  const waUrl = buildWhatsAppUrl(
    contactWa,
    "Assalamu'alaikum, saya ingin bertanya tentang Dauroh Ilmiah Kalbar yang diadakan di Sintang, Manis Raya...",
  );

  return (
    <section id="cta" className="py-14 md:py-20 px-4 bg-background">
      <div className="max-w-3xl mx-auto text-center">
        <div className="bg-hero-gradient rounded-3xl p-8 md:p-14 shadow-lg border border-white/10">
          <h2 className="font-serif text-3xl md:text-4xl font-bold text-white leading-snug mb-5">
            Siap mengikuti{" "}
            <span className="text-brand-gold">Dauroh Ilmiah Kalbar</span>?
          </h2>

          <p className="text-slate-200 font-sans text-base md:text-lg leading-relaxed mb-8 max-w-xl mx-auto">
            Jangan tunda lagi. Daftarkan diri, keluarga, dan rombongan Anda
            sekarang juga untuk mendapatkan pengalaman belajar bersama asatidzah
            kibar.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <RegisterLoadingLink
              href="/register"
              className="inline-flex items-center justify-center gap-2 bg-brand-gold text-brand-navy font-sans font-bold px-8 py-3.5 rounded-xl hover:bg-brand-amber transition-colors text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              Daftar Sekarang
            </RegisterLoadingLink>

            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 border-2 border-white/40 text-white font-sans font-semibold px-8 py-3.5 rounded-xl hover:bg-white/10 transition-colors text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold"
            >
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                />
              </svg>
              Tanya Panitia
            </a>
          </div>

          <p className="text-slate-300 font-sans text-sm mt-6">
            * Pendaftaran akan ditutup otomatis jika sudah melebihi batas waktu
            yang ditentukan.
          </p>
        </div>
      </div>
    </section>
  );
}
