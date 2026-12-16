"use client";

import { MapPin, ArrowUpRight } from "lucide-react";

export function LokasiSection() {
  return (
    <section id="lokasi" className="scroll-mt-16 py-10 md:py-20 bg-card border-t border-border px-4 md:px-6">
      <div className="max-w-6xl mx-auto">
        <div className="bg-background border border-border rounded-2xl overflow-hidden grid md:grid-cols-12">
          <div className="md:col-span-5 p-6 md:p-8 flex flex-col justify-between gap-6">
            <div className="space-y-3">
              <p className="text-sm font-medium text-brand-royal">Lokasi</p>
              <h2 className="font-serif text-2xl md:text-3xl font-medium text-foreground leading-[1.15]">
                Pondok Pesantren Darul Muwahhidin
              </h2>
              <div className="flex items-start gap-2.5 pt-2 text-brand-body font-sans text-sm leading-relaxed">
                <MapPin className="w-4 h-4 text-muted-foreground shrink-0 mt-1" strokeWidth={1.5} />
                <p>
                  X5MF+F5H, Dusun Lepung Kedang, RT 018/RW 009, Manis Raya, Kec.
                  Sepauk, Kabupaten Sintang, Kalimantan Barat 78662
                </p>
              </div>
            </div>

            <div>
              <a
                href="https://maps.app.goo.gl/yRQUzy9ZtdR2274PA"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 h-10 px-4 rounded-[10px] bg-brand-royal text-primary-foreground font-sans font-medium text-sm hover:bg-brand-ocean transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-royal focus-visible:ring-offset-2"
              >
                Buka di Google Maps
                <ArrowUpRight className="w-4 h-4" strokeWidth={1.5} />
              </a>
            </div>
          </div>

          <div className="md:col-span-7 min-h-[280px] md:min-h-[340px] bg-muted border-t md:border-t-0 md:border-l border-border">
            <iframe
              src="https://maps.google.com/maps?q=Pondok+Pesantren+Darul+Muwahhidin+Manis+Raya+Sepauk+Sintang&t=&z=15&ie=UTF8&iwloc=&output=embed"
              width="100%"
              height="100%"
              style={{ border: 0 }}
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              title="Peta Lokasi Dauroh Manis Raya"
              className="w-full h-full min-h-[280px]"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
