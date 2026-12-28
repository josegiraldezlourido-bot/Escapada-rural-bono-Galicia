"use client";

import { useEffect, useMemo, useRef } from "react";
import dynamic from "next/dynamic";
import { AnimatePresence, motion } from "framer-motion";
import { List, Map as MapIcon } from "lucide-react";
import { useShallow } from "zustand/react/shallow";
import { ActualizacionGeneral } from "@/components/ActualizacionPrecios";
import { BonoCalculatorBar, ComoSeCalcula } from "@/components/BonoCalculatorBar";
import { FilterChips } from "@/components/FilterChips";
import { HotelCard } from "@/components/HotelCard";
import { HotelDetailModal } from "@/components/HotelDetailModal";
import { MapaSkeleton } from "@/components/MapaSkeleton";
import { SearchFilters } from "@/components/SearchFilters";
import { Button } from "@/components/ui/button";
import { HOTELS } from "@/data/galiciaHotels";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { nochesTexto } from "@/lib/bono";
import { SIN_FILTROS, filtrar } from "@/lib/filters";
import { cn } from "@/lib/utils";
import { useEscapadas, useSincronizarUrl } from "@/store/useEscapadas";

const GaliciaSplitMap = dynamic(() => import("@/components/GaliciaSplitMap"), { ssr: false, loading: MapaSkeleton });

const quitarFiltros = () => useEscapadas.setState({ ...SIN_FILTROS, soloFavoritos: false });

export function HotelExplorer() {
  useSincronizarUrl();
  const seccion = useRef<HTMLElement>(null);
  const escritorio = useMediaQuery("(min-width: 1024px)");
  const { q, provincia, zona, vibes, soloFavoritos, favoritos, noches, bono, vista } = useEscapadas(
    useShallow(({ q, provincia, zona, vibes, soloFavoritos, favoritos, noches, bono, vista }) => ({
      q, provincia, zona, vibes, soloFavoritos, favoritos, noches, bono, vista,
    })),
  );

  const hotels = useMemo(
    () => filtrar(soloFavoritos ? HOTELS.filter((h) => favoritos.includes(h.slug)) : HOTELS, { q, provincia, zona, vibes }),
    [q, provincia, zona, vibes, soloFavoritos, favoritos],
  );
  const hayFiltros = soloFavoritos || !!(q || provincia || zona || vibes.length);
  const enMapa = !escritorio && vista === "mapa";

  // Al filtrar habiendo bajado, o al abrir el mapa en móvil, lleva la vista al principio del buscador.
  useEffect(() => {
    const y = seccion.current!.getBoundingClientRect().top + window.scrollY;
    if (window.scrollY > y || vista === "mapa") window.scrollTo({ top: y });
  }, [q, provincia, zona, vibes, soloFavoritos, vista]);

  return (
    <section ref={seccion} aria-label="Buscador de alojamientos" className="mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-8">
      {/* Por debajo de xl solo se queda fija la calculadora; en xl, toda la barra. */}
      <div className="contents xl:sticky xl:top-0 xl:z-30 xl:-mx-8 xl:flex xl:items-center xl:gap-3 xl:bg-background xl:px-8 xl:py-3">
        <div className="sticky top-0 z-30 -mx-4 bg-background px-4 py-3 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8 xl:static xl:m-0 xl:p-0">
          <BonoCalculatorBar />
        </div>
        <SearchFilters className="xl:flex-1" />
      </div>

      <FilterChips className="-mx-4 mt-2 px-4 sm:-mx-6 sm:px-6 lg:mx-0 lg:px-0 xl:mt-1" />

      <div id="resultados" tabIndex={-1} className="grid scroll-mt-28 gap-6 pt-5 outline-none lg:grid-cols-[minmax(0,1fr)_minmax(0,42%)]">
        <div className={cn(enMapa && "hidden")}>
          <div className="mb-4 flex flex-wrap items-baseline gap-x-3 gap-y-1 text-sm">
            <h2 aria-live="polite" className="text-base font-semibold tabular-nums">
              {hotels.length === 1 ? "1 alojamiento" : `${hotels.length} alojamientos`}
            </h2>
            <p className="text-muted-foreground">
              {nochesTexto(noches)} para 2 personas{bono > 0 && ", con tu bono descontado"}. <ComoSeCalcula />
            </p>
            {hayFiltros && (
              <button type="button" onClick={quitarFiltros} className="ml-auto rounded-md font-medium text-primary underline underline-offset-4 hover:text-bosque">
                Quitar filtros
              </button>
            )}
            <ActualizacionGeneral />
          </div>

          {hotels.length > 0 ? (
            <ul className="relative grid gap-5 sm:grid-cols-2 2xl:grid-cols-3">
              <AnimatePresence initial={false} mode="popLayout">
                {hotels.map((h, i) => (
                  <motion.li
                    key={h.slug}
                    layout="position"
                    initial={{ opacity: 0, scale: 0.97 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.97, transition: { duration: 0.15 } }}
                    transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <HotelCard hotel={h} preload={i < 2} />
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
          ) : (
            <div className="rounded-2xl border bg-card px-6 py-14 text-center">
              <p className="font-serif text-2xl">
                {soloFavoritos && !favoritos.length ? "Aún no has guardado favoritos" : "Ningún alojamiento cumple todos los filtros"}
              </p>
              <p className="mx-auto mt-2 max-w-[44ch] text-sm text-muted-foreground">
                {soloFavoritos && !favoritos.length
                  ? "Pulsa el corazón de una ficha para tenerla aquí a mano."
                  : "Prueba con otra zona o quita alguno de los planes que has marcado."}
              </p>
              <Button variant="outline" onClick={quitarFiltros} className="mt-5 h-11 rounded-xl px-5">
                Ver los {HOTELS.length} alojamientos
              </Button>
            </div>
          )}
        </div>

        {/* El mapa solo se descarga cuando se va a ver. */}
        <div
          role="region"
          aria-label="Mapa de alojamientos"
          className={cn(
            "h-[calc(100dvh-22.5rem)] min-h-80 overflow-hidden rounded-2xl border lg:sticky lg:top-28 lg:h-[calc(100dvh-8rem)]",
            !enMapa && "max-lg:hidden",
          )}
        >
          {escritorio || enMapa ? <GaliciaSplitMap hotels={hotels} /> : <MapaSkeleton />}
        </div>
      </div>

      {/* Fijo solo dentro del buscador: así nunca tapa el anuncio ni el pie. */}
      <Button
        onClick={() => useEscapadas.setState({ vista: enMapa ? "lista" : "mapa" })}
        className="sticky bottom-[calc(1.25rem+env(safe-area-inset-bottom))] z-40 mx-auto mt-5 flex h-12 w-fit rounded-full bg-foreground px-5 text-base font-semibold shadow-[0_8px_24px_-6px_rgb(15_23_42/0.5)] active:translate-y-0! lg:hidden"
      >
        {enMapa ? <List aria-hidden /> : <MapIcon aria-hidden />}
        {enMapa ? "Ver lista" : "Ver mapa"}
      </Button>

      <HotelDetailModal />
    </section>
  );
}
