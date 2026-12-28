import livePrices from "../data/livePrices.json" with { type: "json" };

export type LivePrice = {
  pricePerNight: number;
  source: "web_oficial" | "booking" | "fallback";
  lastUpdated: string;
  directUrl: string;
  bookingUrl?: string;
  /** Primer día del fin de semana consultado (AAAA-MM-DD). */
  checkIn?: string;
  /** Identificador de Google Hotels: ahorra una consulta en cada sincronización. */
  propertyToken?: string;
};
export type LivePrices = { lastUpdated: string; hotels: Record<string, LivePrice> };

export const LIVE = livePrices as LivePrices;

/** El precio sincronizado, o undefined si el alojamiento sigue con su tarifa de referencia. */
export const precioEnVivo = (slug: string) => {
  const p = LIVE.hotels[slug];
  return p && p.source !== "fallback" ? p : undefined;
};

export const caducado = (iso: string, ahora = Date.now()) => ahora - Date.parse(iso) > 48 * 3600 * 1000;

// "es-ES" escribe 1/1 aunque se pidan dos cifras; "en-GB" da 01/01.
const diaMes = new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "2-digit", timeZone: "Europe/Madrid" });
export const formatDia = (iso: string) => diaMes.format(new Date(iso));
