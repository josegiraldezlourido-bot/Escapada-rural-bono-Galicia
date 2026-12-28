"use client";

import { useSyncExternalStore } from "react";
import { TriangleAlert } from "lucide-react";
import { HOTELS } from "@/data/galiciaHotels";
import { LIVE, caducado, formatDia, precioEnVivo } from "@/lib/precios";
import { cn } from "@/lib/utils";

const FUENTE = { web_oficial: "Web oficial", booking: "Booking", fallback: "" } as const;
const enVivo = HOTELS.filter((h) => precioEnVivo(h.slug)).length;
const sinAvisos = () => () => {};

/** Se calcula en el navegador: la página es estática y no sabe cuánto hace que se publicó. */
function Caducado({ desde }: { desde: string }) {
  const viejo = useSyncExternalStore(sinAvisos, () => caducado(desde), () => false);
  if (!viejo) return null;
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 font-medium whitespace-nowrap text-amber-900">
      <TriangleAlert aria-hidden className="size-3" /> Más de 48 h sin actualizar
    </span>
  );
}

const estilo = "text-xs leading-relaxed text-muted-foreground tabular-nums";

export function ActualizacionGeneral() {
  const dia = formatDia(LIVE.lastUpdated);
  const resto = HOTELS.length - enVivo;
  return (
    <p className={cn(estilo, "basis-full")}>
      {enVivo
        ? `Actualizado el ${dia} · Fuente: Web oficial / Booking${resto ? ` · ${resto} con tarifa de referencia` : ""}`
        : `Tarifas de referencia del ${dia} · Sin precios en vivo`}
      {" "}
      <Caducado desde={LIVE.lastUpdated} />
    </p>
  );
}

export function ActualizacionHotel({ slug }: { slug: string }) {
  const p = precioEnVivo(slug);
  if (!p) {
    const desde = LIVE.hotels[slug]?.lastUpdated ?? LIVE.lastUpdated;
    return (
      <p className={cn(estilo, "mt-3")}>
        Tarifa de referencia del {formatDia(desde)} · Sin precio en vivo
        {" "}
        <Caducado desde={desde} />
      </p>
    );
  }
  const url = p.source === "booking" ? p.bookingUrl : p.directUrl;
  return (
    <p className={cn(estilo, "mt-3")}>
      Actualizado el {formatDia(p.lastUpdated)} · Fuente:{" "}
      {url ? (
        <a href={url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-foreground">
          {FUENTE[p.source]}
        </a>
      ) : (
        FUENTE[p.source]
      )}
      {p.checkIn && ` · Fin de semana del ${formatDia(p.checkIn)}`}
      {" "}
      <Caducado desde={p.lastUpdated} />
    </p>
  );
}
