"use client";

import { Map, MapPinned } from "lucide-react";

export function LokasiSection() {
  return (
    <section id="lokasi" className="py-14 md:py-20 bg-brand-ice/45 border-y border-border/60 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <p className="text-brand-sky font-sans text-xs md:text-sm font-bold tracking-[0.2em] uppercase mb-3">
            Lokasi
          </p>

          <h2 className="font-serif text-3xl md:text-4xl font-bold text-brand-navy leading-snug">
            Tempat Penyelenggaraan
          </h2>
        </div>

        <div className="bg-white border border-border rounded-2xl p-6 md:p-10 shadow-sm">
          <div className="flex flex-col md:flex-row gap-8">
            <div className="flex-1">
              <div className="inline-flex items-center justify-center w-14 h-14 rounded-xl bg-brand-ice text-brand-sky mb-5">
                <MapPinned className="w-7 h-7" />
              </div>

              <h3 className="font-serif text-xl font-semibold text-brand-navy mb-3">
                Pondok Pesantren Darul Muwahhidin
              </h3>

              <p className="text-brand-body font-sans leading-relaxed mb-6">
                X5MF+F5H, Dusun Lepung kedang Desa, RT./Rw/RW.018/009, Manis
                Raya, Kec. Sepauk, Kabupaten Sintang, Kalimantan Barat 78662,
                Indonesia
              </p>

              <div className="flex flex-col sm:flex-row gap-3">
                <a
                  href="https://maps.app.goo.gl/yRQUzy9ZtdR2274PA"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 bg-brand-royal text-white font-sans font-semibold px-5 py-2.5 rounded-xl hover:bg-brand-ocean transition-colors text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-ocean focus-visible:ring-offset-2"
                >
                  <Map size={15} />
                  Buka di Google Maps
                </a>
              </div>
            </div>

            <div className="w-full md:w-80 h-64 md:h-auto rounded-xl overflow-hidden bg-brand-ice flex items-center justify-center border border-border">
              <iframe
                src="https://maps.google.com/maps?q=Pondok+Pesantren+Darul+Muwahhidin+Manis+Raya+Sepauk+Sintang&t=&z=15&ie=UTF8&iwloc=&output=embed"
                width="100%"
                height="100%"
                style={{ border: 0 }}
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                title="Peta Lokasi Dauroh Manis Raya"
                className="rounded-xl"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
