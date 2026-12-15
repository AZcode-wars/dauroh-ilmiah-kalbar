import { HeroSection } from "@/components/landing/HeroSection";
import { CountdownSection } from "@/components/landing/CountdownSection";
import { AboutSection } from "@/components/landing/AboutSection";
import { FasilitasSection } from "@/components/landing/FasilitasSection";
import { RundownSection } from "@/components/landing/RundownSection";
import { LokasiSection } from "@/components/landing/LokasiSection";
import { CTASection } from "@/components/landing/CTASection";
import { ScrollReveal } from "@/components/ScrollReveal";
import { getSettings } from "@/lib/settings";
import { getAboutImages } from "@/lib/about-images";
// import { LibraryBig } from "lucide-react";
import Image from "next/image";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [settings, aboutImages] = await Promise.all([
    getSettings(),
    getAboutImages(),
  ]);

  return (
    <main>
      <HeroSection
        contactWa={settings.contact_person_wa}
        eventDateLabel={settings.event_date_label}
        eventLocationLabel={settings.event_location_label}
        eventTheme={settings.event_theme}
        eventSpeaker={settings.event_speaker}
      />

      <ScrollReveal>
        <CountdownSection
          targetDate={settings.event_start_at}
          dateLabel={settings.event_date_label}
        />
      </ScrollReveal>

      <ScrollReveal>
        <AboutSection images={aboutImages} />
      </ScrollReveal>

      <ScrollReveal>
        <FasilitasSection />
      </ScrollReveal>

      <ScrollReveal>
        <RundownSection />
      </ScrollReveal>

      <ScrollReveal>
        <LokasiSection />
      </ScrollReveal>

      <ScrollReveal>
        <CTASection contactWa={settings.contact_person_wa} />
      </ScrollReveal>

      <footer className="py-10 bg-brand-navy text-center border-t border-white/10">
        <div className="flex items-center justify-center gap-2 text-white/90 text-sm mb-3">
          {/* <LibraryBig size={15} /> */}
          <Image
            src="/logo_dauroh.svg"
            alt="Logo Dauroh Manis Raya"
            width={15}
            height={15}
            priority
            className="shrink-0 items-center"
          />
          <span className="font-serif text-white font-semibold tracking-wide">
            Dauroh Ilmiah Kalbar
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-6 text-xs text-slate-300 mb-4">
          <a href="#fasilitas" className="hover:text-brand-gold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold rounded">
            Fasilitas
          </a>
          <a href="#rundown" className="hover:text-brand-gold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold rounded">
            Jadwal
          </a>
          <a href="#lokasi" className="hover:text-brand-gold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold rounded">
            Lokasi
          </a>
          <a href="#cta" className="hover:text-brand-gold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold rounded">
            Hubungi Kami
          </a>
        </div>

        <p className="text-slate-400 font-sans text-xs">
          &copy; 2026 Azura Dev. All Rights Reserved.
        </p>
      </footer>
    </main>
  );
}
