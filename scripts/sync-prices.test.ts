import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { HOTELS } from "../src/data/galiciaHotels.ts";
import { caducado, formatDia } from "../src/lib/precios.ts";
import { elegirPrecio, finDeSemana, parecido, sincronizar, urlBooking } from "./sync-prices.ts";

const AHORA = new Date("2027-01-04T04:17:00Z"); // lunes
const VIEJO = "2026-12-28T00:00:00.000Z";
const h = (slug: string) => HOTELS.find((x) => x.slug === slug)!;
const A = h("casa-raul");
const B = h("hotel-bela-fisterra");
const gps = (x: typeof A) => ({ latitude: x.lat, longitude: x.lng });
const oferta = (source: string, importe: number, extra = {}) => ({ source, rate_per_night: { extracted_lowest: importe }, ...extra });

const fetchReal = globalThis.fetch;
afterEach(() => void (globalThis.fetch = fetchReal));
/** Sustituye SerpApi y guarda los parámetros de cada consulta. */
function simular(responder: (p: URLSearchParams) => { status?: number; body: unknown }) {
  const llamadas: URLSearchParams[] = [];
  globalThis.fetch = async (url) => {
    const p = new URL(String(url)).searchParams;
    llamadas.push(p);
    const { status = 200, body } = responder(p);
    return Response.json(body, { status });
  };
  return llamadas;
}
const vacio = { lastUpdated: VIEJO, hotels: {} };

test("próximo fin de semana: de viernes a domingo y nunca hoy", () => {
  assert.deepEqual(finDeSemana(AHORA, 0), { check_in_date: "2027-01-08", check_out_date: "2027-01-10" });
  assert.equal(finDeSemana(new Date("2027-01-08T04:00:00Z"), 0).check_in_date, "2027-01-15");
  assert.equal(finDeSemana(AHORA, 1).check_in_date, "2027-01-15");
});

test("no confunde alojamientos parecidos o lejanos", () => {
  const chandrexa = h("reitoral-de-chandrexa");
  assert.equal(parecido({ name: "Casa Raúl", gps_coordinates: gps(A) }, A), 1);
  assert.equal(parecido({ name: "Casa Raul", gps_coordinates: { latitude: A.lat + 0.1, longitude: A.lng } }, A), 0);
  assert.ok(parecido({ name: "Reitoral de Parada", gps_coordinates: gps(chandrexa) }, chandrexa) < 2 / 3);
  assert.ok(parecido({ name: "Hotel Norat Marina & Spa", gps_coordinates: gps(h("hotel-spa-norat-o-grove")) }, h("hotel-spa-norat-o-grove")) < 2 / 3);
  for (const x of HOTELS) for (const y of HOTELS) {
    if (x !== y) assert.ok(parecido({ name: y.name, gps_coordinates: gps(y) }, x) < 2 / 3, `${x.name} / ${y.name}`);
  }
});

test("prefiere la web oficial, luego Booking, y descarta a los demás", () => {
  const pcurl = "https://www.booking.com/hotel/es/casa.html?aid=1&label=x";
  const booking = oferta("Booking.com", 80, { link: `https://www.google.com/travel/lodging/clk?pc=1&pcurl=${encodeURIComponent(pcurl)}` });
  const bookingUrl = "https://www.booking.com/hotel/es/casa.html";
  assert.deepEqual(elegirPrecio({ prices: [booking, oferta("Hotel", 90.4, { official: true })] }), { pricePerNight: 90, source: "web_oficial", bookingUrl });
  assert.deepEqual(elegirPrecio({ prices: [oferta("Otra", 50), booking] }), { pricePerNight: 80, source: "booking", bookingUrl });
  assert.equal(elegirPrecio({ prices: [oferta("Otra", 50)] }), undefined);
  assert.equal(elegirPrecio({}), undefined);
  assert.equal(urlBooking("https://www.google.com/x?pcurl=https://booking.com.malo.example/"), undefined);
  assert.equal(urlBooking("javascript:alert(1)"), undefined);
});

test("sin clave no llama a la API ni toca los precios que ya había", async () => {
  const llamadas = simular(() => ({ body: {} }));
  const vivo = { pricePerNight: 77, source: "booking", lastUpdated: VIEJO, directUrl: A.web } as const;
  const { resultado, avisos } = await sincronizar([A, B], { lastUpdated: VIEJO, hotels: { [A.slug]: vivo } }, undefined, AHORA);
  assert.equal(llamadas.length, 0);
  assert.deepEqual(resultado.hotels[A.slug], vivo);
  assert.equal(resultado.hotels[B.slug].source, "fallback");
  assert.equal(resultado.lastUpdated, VIEJO);
  assert.match(avisos[0], /SERPAPI_KEY/);
});

test("busca, guarda el identificador y prueba el fin de semana siguiente si no hay precio", async () => {
  const llamadas = simular((p) => ({
    body: p.has("q")
      ? { properties: [{ name: "Otro", gps_coordinates: gps(A), property_token: "no" }, { name: "Casa Raúl", gps_coordinates: gps(A), property_token: "tok" }] }
      : { name: "Casa Raúl", gps_coordinates: gps(A), prices: p.get("check_in_date") === "2027-01-15" ? [oferta("Casa Raúl", 70, { official: true })] : [] },
  }));
  const uno = await sincronizar([A], vacio, "clave", AHORA);
  assert.deepEqual(uno.resultado.hotels[A.slug], {
    pricePerNight: 70, source: "web_oficial", checkIn: "2027-01-15", lastUpdated: AHORA.toISOString(), directUrl: A.web, propertyToken: "tok",
  });
  assert.equal(uno.resultado.lastUpdated, AHORA.toISOString());
  assert.deepEqual(llamadas.map((p) => p.get("property_token")), [null, "tok", "tok"]);
  llamadas.length = 0;
  await sincronizar([A], uno.resultado, "clave", AHORA);
  assert.ok(llamadas.every((p) => p.get("property_token") === "tok"));
});

test("al agotarse el saldo para, conserva lo anterior y empieza por el más antiguo", async () => {
  const previo = (d: string) => ({ pricePerNight: 60, source: "booking", lastUpdated: d, directUrl: "", propertyToken: "t" }) as const;
  const llamadas = simular(() => ({ status: 429, body: { error: "Your account has run out of searches." } }));
  const anterior = { lastUpdated: VIEJO, hotels: { [A.slug]: previo("2027-01-03T00:00:00.000Z"), [B.slug]: previo("2027-01-01T00:00:00.000Z") } };
  const { resultado, actualizados, avisos } = await sincronizar([A, B], anterior, "clave-secreta", AHORA);
  assert.equal(llamadas.length, 1);
  assert.equal(actualizados, 0);
  assert.equal(resultado.lastUpdated, VIEJO);
  assert.equal(resultado.hotels[A.slug].pricePerNight, 60);
  assert.ok(avisos[0].startsWith(B.name) && !avisos.join().includes("clave-secreta"));
});

test("un fallo suelto no impide actualizar el resto", async () => {
  simular((p) => (p.get("q")?.startsWith(A.name) ? { status: 503, body: {} } : { body: { name: B.name, gps_coordinates: gps(B), property_token: "b", prices: [oferta("Booking.com", 99)] } }));
  const { resultado, actualizados } = await sincronizar([A, B], vacio, "clave", AHORA);
  assert.equal(actualizados, 1);
  assert.equal(resultado.hotels[A.slug].source, "fallback");
  assert.equal(resultado.hotels[B.slug].pricePerNight, 99);
});

test("caduca a las 48 horas y muestra DD/MM", () => {
  assert.equal(formatDia("2027-01-01"), "01/01");
  assert.equal(caducado(VIEJO, Date.parse("2026-12-29T23:59:00Z")), false);
  assert.equal(caducado(VIEJO, Date.parse("2026-12-30T00:01:00Z")), true);
});
