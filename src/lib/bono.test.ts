import assert from "node:assert/strict";
import { test } from "node:test";
import { HOTELS, PROVINCIAS, ZONAS } from "../data/galiciaHotels.ts";
import { calcularPrecio, mensajeReserva, whatsappUrl } from "./bono.ts";
import { ESTADO_INICIAL, SIN_FILTROS, escribirUrl, filtrar, leerUrl, zonasDe } from "./filters.ts";

test("resta el bono y nunca baja de 0 €", () => {
  assert.deepEqual(calcularPrecio(110, 2, 150), { total: 220, aplicado: 150, final: 70, sobrante: 0 });
  assert.deepEqual(calcularPrecio(60, 1, 250), { total: 60, aplicado: 60, final: 0, sobrante: 190 });
  assert.deepEqual(calcularPrecio(60, 3, 0), { total: 180, aplicado: 0, final: 180, sobrante: 0 });
});

test("mensaje y enlace de WhatsApp", () => {
  assert.equal(
    mensajeReserva("Adega do Canón", 2),
    "Hola, he visto Adega do Canón en vuestro escaparate del Bono Turismo Galicia y me gustaría consultar disponibilidad para 2 noches usando el bono.",
  );
  assert.match(mensajeReserva("X", 1), /para 1 noche usando/);
  const url = new URL(whatsappUrl({ name: "Casa A & B", whatsapp: "34600" }, 3));
  assert.equal(url.pathname, "/34600");
  assert.equal(url.searchParams.get("text"), mensajeReserva("Casa A & B", 3));
});

test("50 fichas coherentes dentro de Galicia", () => {
  assert.equal(HOTELS.length, 50);
  assert.equal(new Set(HOTELS.map((h) => h.slug)).size, 50);
  assert.equal(new Set(HOTELS.map((h) => `${h.lat},${h.lng}`)).size, 50);
  assert.equal(new Set(HOTELS.map((h) => h.web)).size, 50);
  assert.equal(HOTELS.filter((h) => h.destacado).length, 3);
  for (const h of HOTELS) {
    assert.ok(h.lat > 41.8 && h.lat < 43.8 && h.lng > -9.31 && h.lng < -6.73, h.name);
    assert.ok(h.photos.length >= 3 && new Set(h.photos).size === h.photos.length, h.name);
    assert.equal(new Set(h.pros).size, 3, h.name);
    assert.ok(h.web.startsWith("https://") && !h.web.includes("example."), h.name);
    assert.match(h.whatsapp ?? "34600000000", /^34[67]\d{8}$/, h.name);
    assert.ok(h.rating > 0 && h.rating <= 5 && h.pricePerNight > 0, h.name);
  }
  for (const p of PROVINCIAS) assert.ok(filtrar(HOTELS, { ...SIN_FILTROS, provincia: p }).length);
  for (const z of ZONAS) assert.ok(filtrar(HOTELS, { ...SIN_FILTROS, zona: z }).length >= 5);
});

test("filtros: combinan condiciones e ignoran tildes", () => {
  assert.equal(filtrar(HOTELS, { ...SIN_FILTROS, q: "muxia" }).length, 2);
  const r = filtrar(HOTELS, { ...SIN_FILTROS, provincia: "Lugo", vibes: ["spa", "mascotas"] });
  assert.ok(r.length && r.every((h) => h.provincia === "Lugo" && h.vibes.includes("spa") && h.vibes.includes("mascotas")));
  assert.deepEqual(zonasDe("Lugo"), ["Ribeira Sacra", "Mariña Lucense"]);
});

test("la URL conserva el estado y descarta valores inventados", () => {
  assert.equal(escribirUrl(ESTADO_INICIAL), "");
  const s = { ...ESTADO_INICIAL, provincia: "Lugo", zona: "Mariña Lucense", vibes: ["mar"], bono: 0, noches: 3, q: "foz", selectedSlug: HOTELS[0].slug } as const;
  assert.deepEqual(leerUrl(escribirUrl({ ...s, vibes: ["mar"] })), s);
  assert.deepEqual(leerUrl("?bono=999&noches=x&provincia=Madrid&plan=toString,mar&alojamiento=nope"), { ...ESTADO_INICIAL, vibes: ["mar"] });
  assert.equal(leerUrl("?provincia=Lugo&zona=Costa da Morte").zona, null);
});
