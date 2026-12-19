import { HeroSection } from "@/components/landing/HeroSection";
import { CountdownSection } from "@/components/landing/CountdownSection";
import { AboutSection } from "@/components/landing/AboutSection";
import { FasilitasSection } from "@/components/landing/FasilitasSection";
import { RundownSection } from "@/components/landing/RundownSection";
import { LokasiSection } from "@/components/landing/LokasiSection";
import { InformasiSection } from "@/components/landing/InformasiSection";
import { AlurSection } from "@/components/landing/AlurSection";
import { FaqSection } from "@/components/landing/FaqSection";
import { CTASection } from "@/components/landing/CTASection";
import { getSettings } from "@/lib/settings";
import { getAboutImages } from "@/lib/about-images";
import { getEventInfo } from "@/lib/event-info";
import Image from "next/image";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [settings, aboutImages, eventInfo] = await Promise.all([
    getSettings(),
    getAboutImages(),
    getEventInfo(),
  ]);

  return (
    <main className="min-h-screen bg-background text-foreground">
      <HeroSection
        contactWa={settings.contact_person_wa}
        eventDateLabel={settings.event_date_label}
        eventLocationLabel={settings.event_location_label}
        eventTheme={settings.event_theme}
        eventSpeaker={settings.event_speaker}
        images={aboutImages}
      />

      <CountdownSection
        targetDate={settings.event_start_at}
        dateLabel={settings.event_date_label}
      />

      <AboutSection />

      <FasilitasSection />

      <RundownSection />

      <LokasiSection />

      <InformasiSection
        rules={eventInfo.rules}
        notes={eventInfo.notes}
        broadcast={eventInfo.broadcast}
        contactWa={settings.contact_person_wa}
      />

      <AlurSection />

      <FaqSection />

      <CTASection contactWa={settings.contact_person_wa} />

      <footer className="bg-brand-navy text-white/90 border-t border-white/10 py-10 px-4">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2.5 text-sm">
            <Image
              src="/logo_dauroh.svg"
              alt="Logo Dauroh Manis Raya"
              width={18}
              height={18}
              priority
              className="shrink-0"
            />
            <span className="font-serif font-medium text-white">
              Dauroh Kalbar
            </span>
          </div>

          <nav className="flex flex-wrap items-center justify-center gap-6 text-xs text-white/70">
            <a
              href="#fasilitas"
              className="hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white rounded"
            >
              Fasilitas
            </a>
            <a
              href="#rundown"
              className="hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white rounded"
            >
              Jadwal
            </a>
            <a
              href="#lokasi"
              className="hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white rounded"
            >
              Lokasi
            </a>
            <a
              href="#informasi"
              className="hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white rounded"
            >
              Informasi
            </a>
            <a
              href="#cta"
              className="hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white rounded"
            >
              Hubungi Panitia
            </a>
          </nav>

          <p className="text-white/50 font-sans text-xs">
            &copy; 2026 Azura Dev
          </p>
        </div>
      </footer>
    </main>
  );
}
