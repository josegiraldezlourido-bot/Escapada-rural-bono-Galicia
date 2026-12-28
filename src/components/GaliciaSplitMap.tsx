"use client";

import "maplibre-gl/dist/maplibre-gl.css";
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { setWorkerUrl } from "maplibre-gl";
import MapGL, { AttributionControl, Marker, NavigationControl, type LngLatBoundsLike, type MapRef } from "react-map-gl/maplibre";
import { MapaSkeleton } from "@/components/MapaSkeleton";
import type { Hotel } from "@/data/galiciaHotels";
import { calcularPrecio, formatEuro } from "@/lib/bono";
import { cn } from "@/lib/utils";
import { useEscapadas } from "@/store/useEscapadas";

// El empaquetador no localiza solo el worker de MapLibre 6.
setWorkerUrl(new URL("maplibre-gl/dist/maplibre-gl-worker.mjs", import.meta.url).href);

const GALICIA: LngLatBoundsLike = [[-9.4, 41.8], [-6.7, 43.8]];
const LIMITES: LngLatBoundsLike = [[-11.5, 40.6], [-4.8, 45]];
const PIN_ANCHO = 62;
const PIN_ALTO = 32;

/** Los pines que taparían a otro ya colocado se reducen a un punto; al acercarse recuperan el precio. */
function pinesReducidos(map: MapRef, hotels: Hotel[]) {
  const puestos: { x: number; y: number }[] = [];
  const reducidos = new Set<string>();
  for (const h of hotels) {
    const p = map.project([h.lng, h.lat]);
    if (puestos.some((q) => Math.abs(q.x - p.x) < PIN_ANCHO && Math.abs(q.y - p.y) < PIN_ALTO)) reducidos.add(h.slug);
    else puestos.push(p);
  }
  return reducidos;
}

function Pin({ hotel, reducido }: { hotel: Hotel; reducido: boolean }) {
  const resaltado = useEscapadas((s) => s.hoveredSlug === hotel.slug);
  const bono = useEscapadas((s) => s.bono);
  const noches = useEscapadas((s) => s.noches);
  const precio = formatEuro(calcularPrecio(hotel.pricePerNight, noches, bono).final);
  const punto = reducido && !resaltado;

  return (
    <Marker longitude={hotel.lng} latitude={hotel.lat} style={{ zIndex: resaltado ? 3 : punto ? 1 : 2 }}>
      <button
        type="button"
        aria-label={`${hotel.name}, ${hotel.municipio}: ${precio}`}
        onPointerEnter={(e) => e.pointerType === "mouse" && useEscapadas.setState({ hoveredSlug: hotel.slug })}
        onPointerLeave={(e) => e.pointerType === "mouse" && useEscapadas.setState({ hoveredSlug: null })}
        onClick={() => useEscapadas.setState({ selectedSlug: hotel.slug })}
        className={cn("group/pin relative grid place-items-center rounded-full focus-visible:outline-none", punto && "size-6")}
      >
        <span
          className={cn(
            "block rounded-full border transition-[background-color,color,transform] duration-200 group-focus-visible/pin:ring-3 group-focus-visible/pin:ring-ring/60",
            punto
              ? "size-3 border-2 border-white bg-atlantico shadow-[0_1px_3px_rgb(15_23_42/0.4)]"
              : "px-2.5 py-1 text-[13px] leading-5 font-bold whitespace-nowrap tabular-nums shadow-[0_2px_6px_rgb(15_23_42/0.2)]",
            !punto && (resaltado ? "scale-110 border-atlantico bg-atlantico text-white" : "border-border bg-card text-foreground"),
          )}
        >
          {!punto && precio}
        </span>
        <AnimatePresence>
          {resaltado && (
            <motion.span
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="pointer-events-none absolute bottom-full left-1/2 mb-2.5 rounded-lg bg-foreground px-3 py-1.5 text-xs font-medium whitespace-nowrap text-background"
              style={{ x: "-50%" }}
            >
              {hotel.name}
            </motion.span>
          )}
        </AnimatePresence>
      </button>
    </Marker>
  );
}

export default function GaliciaSplitMap({ hotels }: { hotels: Hotel[] }) {
  const mapa = useRef<MapRef>(null);
  const [listo, setListo] = useState(false);
  const [error, setError] = useState(false);
  const [reducidos, setReducidos] = useState<Set<string>>(new Set());
  const sinMovimiento = useReducedMotion();

  const recolocar = useCallback(() => {
    if (mapa.current) setReducidos(pinesReducidos(mapa.current, hotels));
  }, [hotels]);

  // Al cambiar los filtros, encuadra los resultados.
  useEffect(() => {
    if (!listo || !mapa.current) return;
    const lngs = hotels.map((h) => h.lng);
    const lats = hotels.map((h) => h.lat);
    const encuadre: LngLatBoundsLike = hotels.length
      ? [[Math.min(...lngs), Math.min(...lats)], [Math.max(...lngs), Math.max(...lats)]]
      : GALICIA;
    mapa.current.fitBounds(encuadre, { padding: 56, maxZoom: 11, duration: sinMovimiento ? 0 : 700 });
  }, [hotels, listo, sinMovimiento]);

  if (error) {
    return (
      <div className="grid size-full place-items-center bg-accent p-8 text-center text-sm text-muted-foreground">
        No se ha podido cargar el mapa. La lista de alojamientos funciona igual; recarga la página para volver a intentarlo.
      </div>
    );
  }

  return (
    <div className="relative size-full">
      <MapGL
        ref={mapa}
        mapStyle="/map-style.json"
        initialViewState={{ bounds: GALICIA }}
        maxBounds={LIMITES}
        attributionControl={false}
        dragRotate={false}
        touchPitch={false}
        onLoad={() => setListo(true)}
        onMoveEnd={recolocar}
        // Un fallo suelto de tesela no invalida un mapa que ya se ve.
        onError={() => !listo && setError(true)}
      >
        <NavigationControl showCompass={false} position="top-right" />
        <AttributionControl compact={false} />
        {listo && hotels.map((h) => <Pin key={h.slug} hotel={h} reducido={reducidos.has(h.slug)} />)}
      </MapGL>
      {!listo && (
        <div className="absolute inset-0">
          <MapaSkeleton />
        </div>
      )}
    </div>
  );
}
