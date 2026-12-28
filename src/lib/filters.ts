import { HOTELS, PROVINCIAS, VIBES, ZONAS, type Hotel, type Provincia, type Vibe, type Zona } from "../data/galiciaHotels.ts";
import { BONOS, NOCHES, type Bono, type Noches } from "./bono.ts";

export type Filtros = {
  q: string;
  provincia: Provincia | null;
  zona: Zona | null;
  vibes: Vibe[];
};

/** Estado que viaja en la URL, para poder compartir una búsqueda o una ficha. */
export type EstadoUrl = Filtros & { bono: Bono; noches: Noches; selectedSlug: string | null };

export const SIN_FILTROS: Filtros = { q: "", provincia: null, zona: null, vibes: [] };
export const ESTADO_INICIAL: EstadoUrl = { ...SIN_FILTROS, bono: 150, noches: 2, selectedSlug: null };

const normalizar = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();

export function filtrar(hotels: Hotel[], { q, provincia, zona, vibes }: Filtros) {
  const texto = normalizar(q);
  return hotels.filter(
    (h) =>
      (!provincia || h.provincia === provincia) &&
      (!zona || h.zona === zona) &&
      vibes.every((v) => h.vibes.includes(v)) &&
      normalizar(`${h.name} ${h.municipio} ${h.comarca} ${h.zona} ${h.provincia}`).includes(texto),
  );
}

/** Zonas con alojamientos en la provincia elegida: evita combinaciones sin resultados. */
export const zonasDe = (provincia: Provincia | null) =>
  ZONAS.filter((z) => HOTELS.some((h) => h.zona === z && (!provincia || h.provincia === provincia)));

export function leerUrl(search: string): EstadoUrl {
  const p = new URLSearchParams(search);
  const slug = p.get("alojamiento");
  const provincia = PROVINCIAS.find((x) => x === p.get("provincia")) ?? null;
  return {
    q: p.get("q") ?? "",
    provincia,
    zona: zonasDe(provincia).find((x) => x === p.get("zona")) ?? null,
    vibes: (p.get("plan") ?? "").split(",").filter((v): v is Vibe => Object.hasOwn(VIBES, v)),
    bono: BONOS.find((x) => String(x) === p.get("bono")) ?? ESTADO_INICIAL.bono,
    noches: NOCHES.find((x) => String(x) === p.get("noches")) ?? ESTADO_INICIAL.noches,
    selectedSlug: HOTELS.some((h) => h.slug === slug) ? slug : null,
  };
}

export function escribirUrl(s: EstadoUrl) {
  const p = new URLSearchParams();
  if (s.q) p.set("q", s.q);
  if (s.provincia) p.set("provincia", s.provincia);
  if (s.zona) p.set("zona", s.zona);
  if (s.vibes.length) p.set("plan", s.vibes.join(","));
  if (s.bono !== ESTADO_INICIAL.bono) p.set("bono", String(s.bono));
  if (s.noches !== ESTADO_INICIAL.noches) p.set("noches", String(s.noches));
  if (s.selectedSlug) p.set("alojamiento", s.selectedSlug);
  return p.size ? `?${p}` : "";
}
