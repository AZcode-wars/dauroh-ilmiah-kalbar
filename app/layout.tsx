import type { Metadata } from "next";
import { Inter, Playfair_Display, JetBrains_Mono } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

// Mengatur font utama aplikasi
const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-playfair",
});
const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-jetbrains-mono",
});

export const metadata: Metadata = {
  title: "Dauroh Ilmiah Kalbar",
  description: "Portal informasi dan pendaftaran Dauroh Ilmiah Kalimantan Barat di Manis Raya, Sintang",
  applicationName: "Dauroh Ilmiah Kalbar",
  appleWebApp: {
    capable: true,
    title: "Dauroh Kalbar",
    statusBarStyle: "default",
  },
  icons: {
    icon: [
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: "/icons/icon-192.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const isStaging = process.env.NEXT_PUBLIC_APP_ENV === "staging";

  return (
    <html lang="id" data-scroll-behavior="smooth">
      <body
        className={`${inter.variable} ${playfair.variable} ${jetbrainsMono.variable} font-sans antialiased`}
      >
        {isStaging && (
          <div
            role="status"
            className="fixed bottom-3 left-3 z-[100] pointer-events-none rounded-full bg-amber-500/95 px-3 py-1 text-xs font-semibold text-amber-950 shadow-md ring-1 ring-amber-700/20 backdrop-blur-sm"
          >
            MODE STAGING — Uji Coba
          </div>
        )}
        {children}
        <Analytics />
        <Toaster />
      </body>
    </html>
  );
}
