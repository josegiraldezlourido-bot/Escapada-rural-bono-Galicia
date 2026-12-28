import type { Metadata, Viewport } from "next";
import { Instrument_Serif, Plus_Jakarta_Sans } from "next/font/google";
import { AdsenseScript } from "@/components/AdBanner";
import { CookieBanner } from "@/components/CookieBanner";
import { Providers } from "@/components/Providers";
import { ADSENSE_CLIENT_ID } from "@/data/adsConfig";
import { SITE_NAME } from "@/lib/site";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({ variable: "--font-jakarta", subsets: ["latin"] });
const instrument = Instrument_Serif({ variable: "--font-instrument", subsets: ["latin"], weight: "400" });

export const metadata: Metadata = {
  title: `${SITE_NAME}: 50 alojamientos donde usar tu Bono Turismo`,
  description:
    "Guía independiente para encontrar hoteles, cabañas y casas rurales en Galicia y ver al momento cuánto pagas con tu Bono Turismo.",
  // Verifica el sitio en AdSense: el script espera al consentimiento y no está en el HTML inicial.
  other: ADSENSE_CLIENT_ID ? { "google-adsense-account": ADSENSE_CLIENT_ID } : {},
};

export const viewport: Viewport = { themeColor: "#f8fafc", viewportFit: "cover" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={`${jakarta.variable} ${instrument.variable} antialiased`}>
      <head>
        <link rel="preconnect" href="https://images.unsplash.com" />
      </head>
      <body>
        <CookieBanner />
        <Providers>{children}</Providers>
        <AdsenseScript />
      </body>
    </html>
  );
}
