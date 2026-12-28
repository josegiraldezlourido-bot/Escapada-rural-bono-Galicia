import { AdBanner } from "@/components/AdBanner";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { HotelExplorer } from "@/components/HotelExplorer";

export default function Home() {
  return (
    <>
      <a
        href="#resultados"
        className="sr-only z-50 rounded-lg bg-primary px-4 py-2 text-primary-foreground focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Saltar a los alojamientos
      </a>
      <Header />
      <main>
        <section className="mx-auto flex max-w-[1600px] flex-col gap-4 px-4 pt-8 pb-5 sm:px-6 lg:px-8 lg:pt-10 xl:flex-row xl:items-end xl:justify-between xl:gap-12">
          <h1 className="max-w-[16ch] font-serif text-[2.75rem] leading-[0.98] tracking-[-0.02em] sm:text-6xl lg:max-w-none lg:text-7xl xl:shrink-0">
            Dónde gastar tu Bono Turismo en Galicia
          </h1>
          <p className="max-w-[52ch] text-base leading-relaxed text-pretty text-muted-foreground xl:max-w-[42ch] xl:pb-1">
            Cincuenta hoteles, cabañas y casas rurales. Elige el saldo de tu bono y las noches, y verás lo que
            pagas en cada uno.
          </p>
        </section>
        <HotelExplorer />
        <AdBanner espacio="bajoListado" />
      </main>
      <Footer />
    </>
  );
}
