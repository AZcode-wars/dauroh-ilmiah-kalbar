import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { RegisterLoadingLink } from "@/components/register/RegisterLoadingLink";
import { ArrowRight, MessageCircle } from "lucide-react";

interface CTASectionProps {
  contactWa: string;
}

export function CTASection({ contactWa }: CTASectionProps) {
  const waUrl = buildWhatsAppUrl(
    contactWa,
    "Assalamu'alaikum, saya ingin bertanya tentang Dauroh Ilmiah Kalbar yang diadakan di Sintang, Manis Raya...",
  );

  return (
    <section
      id="cta"
      className="scroll-mt-16 py-10 md:py-20 px-4 md:px-6 bg-background border-t border-border"
    >
      <div className="max-w-6xl mx-auto flex flex-col md:flex-row md:items-center md:justify-between gap-8">
        <div className="max-w-xl space-y-3">
          <h2 className="font-serif text-3xl md:text-4xl font-medium text-foreground leading-[1.15]">
            Siap mengikuti Dauroh Kalbar?
          </h2>
          <p className="text-brand-body font-sans text-base leading-relaxed">
            Daftarkan diri, keluarga, atau rombongan Anda sebelum batas waktu
            pendaftaran ditutup
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 shrink-0">
          <RegisterLoadingLink
            href="/register"
            className="inline-flex items-center justify-center gap-2 h-12 px-6 rounded-[10px] bg-brand-royal text-primary-foreground font-sans font-medium text-sm hover:bg-brand-ocean transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-royal focus-visible:ring-offset-2"
          >
            Daftar Sekarang
            <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
          </RegisterLoadingLink>

          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 h-12 px-6 rounded-[10px] border border-border bg-card text-foreground font-sans font-medium text-sm hover:bg-muted transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-royal focus-visible:ring-offset-2"
          >
            <MessageCircle
              className="w-4 h-4 text-muted-foreground"
              strokeWidth={1.5}
            />
            Tanya Panitia
          </a>
        </div>
      </div>
    </section>
  );
}
