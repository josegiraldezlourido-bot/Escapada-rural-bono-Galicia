/**
 * Actualiza src/data/livePrices.json con precios de Google Hotels (SerpApi).
 * Un alojamiento sin precio nuevo conserva el último obtenido, con su fecha.
 */
import { existsSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { HOTELS, type Hotel } from "../src/data/galiciaHotels.ts";
import { LIVE, type LivePrice, type LivePrices } from "../src/lib/precios.ts";

const DESTINO = resolve("src/data/livePrices.json");
/** Día en que se consultaron las tarifas de referencia de galiciaHotels.ts. */
const FECHA_REFERENCIA = "2026-12-28T00:00:00.000Z";
const FINES_DE_SEMANA = 2;
const KM_MAX = 2;

type HotelBase = Pick<Hotel, "slug" | "name" | "municipio" | "lat" | "lng" | "web" | "pricePerNight">;
type Tarifa = { extracted_after_taxes_fees?: number; extracted_lowest?: number };
type Propiedad = {
  name?: string;
  property_token?: string;
  gps_coordinates?: { latitude: number; longitude: number };
  prices?: { source?: string; link?: string; official?: boolean; rate_per_night?: Tarifa }[];
};
type Respuesta = Propiedad & { error?: string; properties?: Propiedad[] };

/** Clave no válida o sin saldo: no tiene sentido seguir con el resto. */
class SinAcceso extends Error {}

const dia = (d: Date) => d.toISOString().slice(0, 10);

/** Viernes a domingo; `n` = 0 es el próximo viernes, sin contar hoy. */
export function finDeSemana(ahora: Date, n: number) {
  const entrada = new Date(ahora);
  entrada.setUTCDate(entrada.getUTCDate() + (((5 - entrada.getUTCDay() + 6) % 7) + 1) + n * 7);
  const salida = new Date(entrada);
  salida.setUTCDate(salida.getUTCDate() + 2);
  return { check_in_date: dia(entrada), check_out_date: dia(salida) };
}

const COMUNES = new Set("hotel casa rural spa balneario de del da das do dos la las el los o a y e".split(" "));
const palabras = (s: string) =>
  s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().split(/[^a-z0-9]+/).filter((p) => p && !COMUNES.has(p));

/** Parecido del nombre (0 a 1), o 0 si está lejos: evita publicar el precio de otro alojamiento. */
export function parecido(p: Propiedad, h: HotelBase) {
  const g = p.gps_coordinates;
  if (!p.name || !g) return 0;
  const km = Math.hypot(g.latitude - h.lat, (g.longitude - h.lng) * Math.cos((h.lat * Math.PI) / 180)) * 111.2;
  if (!(km <= KM_MAX)) return 0;
  const suyas = new Set(palabras(p.name));
  const mias = palabras(h.name);
  return mias.filter((w) => suyas.has(w)).length / mias.length;
}
const esElMismo = (p: Propiedad, h: HotelBase) => parecido(p, h) >= 2 / 3;

/** Google envuelve los enlaces en una redirección con seguimiento: se queda solo la página de Booking. */
export function urlBooking(link = "") {
  try {
    const url = new URL(link);
    const destino = new URL(url.searchParams.get("pcurl") ?? link);
    if (destino.protocol === "https:" && /(^|\.)booking\.com$/.test(destino.hostname)) return destino.origin + destino.pathname;
  } catch {}
}

/** Primero la web oficial; si no publica precio, Booking. Otros vendedores no cuentan. */
export function elegirPrecio(p: Propiedad): Pick<LivePrice, "pricePerNight" | "source" | "bookingUrl"> | undefined {
  const ofertas = (p.prices ?? [])
    .map((o) => ({ ...o, importe: Math.round(o.rate_per_night?.extracted_after_taxes_fees ?? o.rate_per_night?.extracted_lowest ?? 0) }))
    .filter((o) => o.importe > 0)
    .sort((a, b) => a.importe - b.importe);
  const booking = ofertas.find((o) => /^booking\.com$/i.test(o.source ?? ""));
  const oferta = ofertas.find((o) => o.official) ?? booking;
  if (!oferta) return;
  const bookingUrl = urlBooking(booking?.link);
  return { pricePerNight: oferta.importe, source: oferta.official ? "web_oficial" : "booking", ...(bookingUrl && { bookingUrl }) };
}

async function serpapi(params: Record<string, string>, apiKey: string): Promise<Respuesta> {
  const query = new URLSearchParams({ engine: "google_hotels", adults: "2", currency: "EUR", gl: "es", hl: "es", ...params, api_key: apiKey });
  const r = await fetch(`https://serpapi.com/search.json?${query}`, { signal: AbortSignal.timeout(60_000) });
  const datos: Respuesta = await r.json().catch(() => ({}));
  if ([401, 403, 429].includes(r.status)) throw new SinAcceso(`SerpApi ${r.status}: ${datos.error ?? "sin detalle"}`);
  if (!r.ok) throw new Error(`SerpApi ${r.status}: ${datos.error ?? "sin detalle"}`);
  return datos;
}

/** Devuelve el identificador válido (si lo hay) y el precio (si lo hay). */
async function consultar(h: HotelBase, token: string | undefined, ahora: Date, apiKey: string) {
  if (!token) {
    const r = await serpapi({ q: `${h.name}, ${h.municipio}`, ...finDeSemana(ahora, 0) }, apiKey);
    // Si la búsqueda acierta de lleno, la propiedad puede venir en la raíz en vez de en `properties`.
    const mejor = [r, ...(r.properties ?? [])].sort((a, b) => parecido(b, h) - parecido(a, h))[0];
    if (!esElMismo(mejor, h) || !mejor.property_token) return {};
    token = mejor.property_token;
  }
  for (let n = 0; n < FINES_DE_SEMANA; n++) {
    const fechas = finDeSemana(ahora, n);
    const detalle = await serpapi({ property_token: token, ...fechas }, apiKey);
    if (!esElMismo(detalle, h)) return {};
    const precio = elegirPrecio(detalle);
    if (precio) return { token, precio: { ...precio, checkIn: fechas.check_in_date } };
  }
  return { token };
}

export async function sincronizar(hotels: HotelBase[], anterior: LivePrices, apiKey: string | undefined, ahora: Date) {
  const nuevos: Record<string, LivePrice> = {};
  for (const h of hotels) {
    const previo = anterior.hotels[h.slug];
    nuevos[h.slug] =
      previo && previo.source !== "fallback"
        ? { ...previo, directUrl: h.web }
        : {
            pricePerNight: h.pricePerNight,
            source: "fallback",
            lastUpdated: FECHA_REFERENCIA,
            directUrl: h.web,
            ...(previo?.propertyToken && { propertyToken: previo.propertyToken }),
          };
  }
  const resultado: LivePrices = { lastUpdated: anterior.lastUpdated ?? FECHA_REFERENCIA, hotels: nuevos };
  const avisos: string[] = [];
  let actualizados = 0;
  if (!apiKey) return { resultado, actualizados, avisos: ["SERPAPI_KEY no está definida: se conservan los precios que ya había."] };

  // Los más antiguos primero: si se agota el saldo de la API, mañana les toca a los que faltaron.
  const cola = [...hotels].sort((a, b) => nuevos[a.slug].lastUpdated.localeCompare(nuevos[b.slug].lastUpdated));
  for (const h of cola) {
    try {
      const { token, precio } = await consultar(h, nuevos[h.slug].propertyToken, ahora, apiKey);
      if (precio) {
        nuevos[h.slug] = { ...precio, lastUpdated: ahora.toISOString(), directUrl: h.web, propertyToken: token };
        actualizados++;
      } else {
        nuevos[h.slug].propertyToken = token;
        avisos.push(`${h.name}: ${token ? "sin precio de la web oficial ni de Booking para esas fechas" : "no se ha encontrado en Google Hotels"}`);
      }
    } catch (e) {
      avisos.push(`${h.name}: ${(e as Error).message}`);
      if (e instanceof SinAcceso) break;
    }
  }
  if (actualizados) resultado.lastUpdated = ahora.toISOString();
  return { resultado, actualizados, avisos };
}

async function main() {
  if (existsSync(".env.local")) process.loadEnvFile(".env.local");
  const apiKey = process.env.SERPAPI_KEY?.trim();
  const { resultado, actualizados, avisos } = await sincronizar(HOTELS, LIVE, apiKey, new Date());
  writeFileSync(DESTINO, JSON.stringify(resultado, null, 2) + "\n");
  for (const a of avisos) console.warn(process.env.GITHUB_ACTIONS ? `::warning::${a}` : `[sync-prices] ${a}`);
  console.log(`[sync-prices] ${actualizados} de ${HOTELS.length} precios actualizados.`);
  // Con clave y sin un solo precio, algo va mal: el fallo hace que GitHub avise por correo.
  if (apiKey && !actualizados) process.exitCode = 1;
}

if (process.argv[1]?.endsWith("sync-prices.ts")) void main();
