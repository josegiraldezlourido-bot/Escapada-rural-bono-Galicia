import { precioEnVivo } from "../lib/precios.ts";
import type { PhotoKey } from "./photos.ts";

/**
 * 50 alojamientos reales que figuran como adheridos en alguna edición del bono turístico de la Xunta.
 * Datos consultados el 28-12-2026. La última campaña localizada (2025) está cerrada: confirma la
 * adhesión vigente antes de publicar.
 *
 * FOTOS: son de archivo (Unsplash), elegidas por tipo de alojamiento; NO muestran el establecimiento.
 * Por eso no hay fachadas: solo paisaje, interiores y, en las cabañas, cabañas genéricas.
 * Para poner las reales, con permiso del alojamiento:
 *   1. Copia el archivo en /public/images, por ejemplo /public/images/semaforo-1.jpg
 *   2. Añádelo en src/data/photos.ts:  semaforo1: ["/images/semaforo-1.jpg", "Fachada del hotel junto al faro"],
 *   3. Usa esa clave en `photos` de su ficha:  photos: ["semaforo1", ...]
 *
 * COORDENADAS, servicios y contacto: ficha de cada uno en turismo.gal y su web oficial.
 * VALORACIÓN: Páxinas Galegas (nota de Google) salvo que la ficha diga otra cosa; las notas sobre 10 están divididas entre 2.
 * PRECIO: `pricePerNight` es la tarifa de referencia; HOTELS la sustituye por la de livePrices.json cuando existe.
 *   "web" es tarifa publicada por el alojamiento; "ref." procede de comparadores o directorios y conviene revisarlo.
 *
 * ADHESIÓN (la clave entre corchetes aparece junto a cada ficha):
 * [A]  2025 https://www.quepasanacosta.gal/articulo/costa-da-morte/estes-son-establecimentos-da-costa-da-morte-adheridos-aos-insuficientes-bonos-turisticos/20250723102224165708.html
 * [C]  2022 https://www.xunta.gal/es/hemeroteca/-/nova/149296/bono-turistico-quedamos-galicia-2022-tiene-adheridos-50-establecimientos-comarca
 * [E]  2022 https://www.laregion.es/comarca-de-ourense/que-alojamientos-ourense-puede-usar-bono-turistico_1_20220320-2283540.html
 * [F]  2021 https://www.elespanol.com/quincemil/vivir/20210311/establecimientos-galicia-adscritos-bonos-turisticos/565195424_0.html (lista previa: "si confirman su adhesión")
 * [G]  2022 https://www.elespanol.com/quincemil/economia/20220321/establecimientos-adheridos-bono-turistico-gallego/658934652_0.html
 * [H]  2022 https://metropolitano.gal/planes/bono-turistico-quedamos-en-galicia/
 * [I]  2025 https://iberikhoteles.com/actualidad/bono-turismo-xunta-de-galicia/
 * [J]  2023 https://cabanitasdelbosque.com/bono-turistico/
 * [L]  2025 https://www.elcorreogallego.es/santiago/2025/09/15/bono-turistico-150-euros-utilizarse-121579870.html (leído en extracto de buscador)
 * [M1] 2025 https://www.xunta.gal/notas-de-prensa/-/nova/015196/delegado-recuerda-que-los-establecimientos-hoteleros-aun-pueden-adherir-bono
 * [M2] 2025 https://www.pontevedraviva.com/es/general/150-establecimientos-provincia-participan-campana-bono-turistico_510602_102.html
 * [M3] 2022 https://www.xunta.gal/es/hemeroteca/-/nova/146200 (Gran Talaso) y /159458 (Casa da Muiñeira)
 * [Q]  2020 https://media.nautaliaviajes.com/catalogos/pdf/folleto-bono-turistico-estancias-galicia.pdf (folleto de agencia)
 * [R]  2022 venagalicia.gal, 22-3-2022 (leído en extracto de buscador)
 * [T]  Lo declara la web del propio alojamiento, sin indicar edición.
 */

export const PROVINCIAS = ["A Coruña", "Lugo", "Ourense", "Pontevedra"] as const;
export type Provincia = (typeof PROVINCIAS)[number];

export const ZONAS = [
  "Rías Baixas",
  "Ribeira Sacra",
  "Costa da Morte",
  "Mariña Lucense",
  "Santiago y entorno",
  "Montaña Ourensana",
] as const;
export type Zona = (typeof ZONAS)[number];

export const VIBES = {
  cabanas: "Cabañas en el bosque",
  spa: "Con Spa / Termal",
  mar: "Frente al mar",
  mascotas: "Admite mascotas",
  parejas: "Ideal parejas",
  desayuno: "Desayuno incluido",
} as const;
export type Vibe = keyof typeof VIBES;

export type Hotel = {
  slug: string;
  name: string;
  municipio: string;
  comarca: string;
  zona: Zona;
  provincia: Provincia;
  lat: number;
  lng: number;
  /** Euros por noche, 2 personas. */
  pricePerNight: number;
  /** Sobre 5. */
  rating: number;
  /** Mínimo de opiniones: la interfaz dice "más de N". */
  reviews: number;
  vibes: Vibe[];
  photos: PhotoKey[];
  destacado: boolean;
  resumen: string;
  pros: [string, string, string];
  consejo: string;
  web: string;
  /** Prefijo + número sin signos ("34600000000"), solo si lo publica su web. Sin él, la ficha oculta el botón. */
  whatsapp?: string;
};

type Lugar = [comarca: string, zona: Zona, provincia: Provincia];

const LUGARES = {
  Fisterra: ["Fisterra", "Costa da Morte", "A Coruña"],
  Muxía: ["Fisterra", "Costa da Morte", "A Coruña"],
  Cee: ["Fisterra", "Costa da Morte", "A Coruña"],
  Dumbría: ["Fisterra", "Costa da Morte", "A Coruña"],
  Laxe: ["Bergantiños", "Costa da Morte", "A Coruña"],
  "Malpica de Bergantiños": ["Bergantiños", "Costa da Morte", "A Coruña"],
  Carnota: ["Muros", "Costa da Morte", "A Coruña"],

  "Santiago de Compostela": ["Santiago", "Santiago y entorno", "A Coruña"],
  Brión: ["Santiago", "Santiago y entorno", "A Coruña"],
  Teo: ["Santiago", "Santiago y entorno", "A Coruña"],
  Boqueixón: ["Santiago", "Santiago y entorno", "A Coruña"],
  Arzúa: ["Arzúa", "Santiago y entorno", "A Coruña"],

  Sanxenxo: ["O Salnés", "Rías Baixas", "Pontevedra"],
  "O Grove": ["O Salnés", "Rías Baixas", "Pontevedra"],
  Cambados: ["O Salnés", "Rías Baixas", "Pontevedra"],
  Baiona: ["Val Miñor", "Rías Baixas", "Pontevedra"],
  Vigo: ["Vigo", "Rías Baixas", "Pontevedra"],
  Cuntis: ["Caldas", "Rías Baixas", "Pontevedra"],
  "A Lama": ["Pontevedra", "Rías Baixas", "Pontevedra"],
  Tui: ["O Baixo Miño", "Rías Baixas", "Pontevedra"],
  Outes: ["Noia", "Rías Baixas", "A Coruña"],

  Pantón: ["Terra de Lemos", "Ribeira Sacra", "Lugo"],
  "O Saviñao": ["Terra de Lemos", "Ribeira Sacra", "Lugo"],
  Chantada: ["Chantada", "Ribeira Sacra", "Lugo"],
  "A Teixeira": ["Terra de Caldelas", "Ribeira Sacra", "Ourense"],
  "Parada de Sil": ["Terra de Caldelas", "Ribeira Sacra", "Ourense"],
  "Castro Caldelas": ["Terra de Caldelas", "Ribeira Sacra", "Ourense"],
  "Nogueira de Ramuín": ["Ourense", "Ribeira Sacra", "Ourense"],

  "San Xoán de Río": ["Terra de Trives", "Montaña Ourensana", "Ourense"],
  "A Veiga": ["Valdeorras", "Montaña Ourensana", "Ourense"],
  "O Barco de Valdeorras": ["Valdeorras", "Montaña Ourensana", "Ourense"],
  Lobios: ["A Baixa Limia", "Montaña Ourensana", "Ourense"],
  Monterrei: ["Verín", "Montaña Ourensana", "Ourense"],

  Ribadeo: ["A Mariña Oriental", "Mariña Lucense", "Lugo"],
  Foz: ["A Mariña Central", "Mariña Lucense", "Lugo"],
  Cervo: ["A Mariña Occidental", "Mariña Lucense", "Lugo"],
  Viveiro: ["A Mariña Occidental", "Mariña Lucense", "Lugo"],
} satisfies Record<string, Lugar>;

type Ficha = Omit<Hotel, "slug" | "municipio" | "comarca" | "zona" | "provincia" | "destacado"> & {
  municipio: keyof typeof LUGARES;
  destacado?: boolean;
};

const slugify = (s: string) =>
  s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

function crear({ destacado = false, ...ficha }: Ficha): Hotel {
  const [comarca, zona, provincia] = LUGARES[ficha.municipio];
  const slug = slugify(ficha.name);
  const pricePerNight = precioEnVivo(slug)?.pricePerNight ?? ficha.pricePerNight;
  return { ...ficha, slug, pricePerNight, comarca, zona, provincia, destacado };
}

const FICHAS: Ficha[] = [
  /* ---------- Costa da Morte ---------- */
  // Bono: [A] · Precio: web, 99-230 € según habitación
  {
    name: "Hotel O Semáforo de Fisterra",
    municipio: "Fisterra",
    destacado: true,
    lat: 42.883057,
    lng: -9.271888,
    pricePerNight: 170,
    rating: 4.7,
    reviews: 100,
    vibes: ["mar", "parejas"],
    photos: ["marAbierto", "habVistas", "rompiente", "terrazaRia"],
    resumen: "Cinco habitaciones en el antiguo semáforo marítimo del cabo Fisterra, un edificio de 1853 a 138 metros sobre el mar y junto al faro.",
    pros: [
      "Duermes en el cabo, junto al faro",
      "Solo cinco habitaciones",
      "Restaurante en el propio edificio",
    ],
    consejo: "Con cinco habitaciones se llena pronto: pregunta por la fecha antes de pedir el bono.",
    web: "https://www.hotelsemaforodefisterra.com/",
    whatsapp: "34607778240",
  },
  // Bono: [A] · Precio: ref. Kayak
  {
    name: "Hotel Bela Fisterra",
    municipio: "Fisterra",
    lat: 42.9227913,
    lng: -9.26310855,
    pricePerNight: 85,
    rating: 4.5,
    reviews: 100,
    vibes: ["mar"],
    photos: ["playa", "habClara", "orilla", "habAzul"],
    resumen: "Hotel literario de tres estrellas en la playa de A Langosteira, a la entrada de Fisterra y sobre el Camino.",
    pros: [
      "En la misma playa de A Langosteira",
      "Bicicletas gratuitas para los huéspedes",
      "Junto al Camino a Fisterra",
    ],
    consejo: "Compara el precio en su web antes de decidir: suele publicar descuentos por reserva directa.",
    web: "https://www.belafisterra.com/",
    whatsapp: "34662515253",
  },
  // Bono: [A] · Precio: web, desde 220 € · Nota: Sensación Rural
  {
    name: "Cabañas de Mallas",
    municipio: "Fisterra",
    lat: 42.93135035,
    lng: -9.25528801,
    pricePerNight: 220,
    rating: 5,
    reviews: 130,
    vibes: ["cabanas", "parejas"],
    photos: ["piscinaAtardecer", "habMadera", "orilla"],
    resumen: "Cabañas independientes en una finca de Mallas, cada una con su piscina-jacuzzi climatizada, a un kilómetro de A Langosteira.",
    pros: [
      "Piscina-jacuzzi climatizada en cada cabaña",
      "Cocina completa y cama king size",
      "A un kilómetro de la playa de A Langosteira",
    ],
    consejo: "El desayuno es opcional: pídelo al reservar si no quieres cocinar.",
    web: "https://cabanasdemallas.com/",
  },
  // Bono: [A] · Precio: ref. · Nota: myboutiquehotel (9,2/10)
  {
    name: "Parador Costa da Morte",
    municipio: "Muxía",
    lat: 43.0868949,
    lng: -9.22890739,
    pricePerNight: 150,
    rating: 4.6,
    reviews: 1100,
    vibes: ["mar", "spa", "parejas"],
    photos: ["habVistas", "piscinaInterior", "arenal"],
    resumen: "Parador contemporáneo escalonado en la ladera sobre la playa de Lourido, con piscina, spa y vistas al mar abierto.",
    pros: [
      "Vistas a la playa de Lourido",
      "Spa con sauna y jacuzzi",
      "Biblioteca dedicada a la literatura gallega",
    ],
    consejo: "El circuito del spa se reserva y se paga aparte. Mira su calendario: suele cerrar parte del invierno.",
    web: "https://paradores.es/es/parador-costa-da-morte",
  },
  // Bono: [A] · Precio: ref., 63-70 € por persona
  {
    name: "Casa Castiñeira",
    municipio: "Muxía",
    lat: 43.014694,
    lng: -9.195389,
    pricePerNight: 125,
    rating: 5,
    reviews: 100,
    vibes: ["parejas"],
    photos: ["desayunoMesa", "habCalida", "piscinaValle"],
    resumen: "Casa de labranza del siglo XIX restaurada en una aldea de Muxía, con piscina, jardín y desayuno casero.",
    pros: [
      "Desayuno casero muy comentado",
      "Piscina y jardín",
      "Una habitación superior con bañera de hidromasaje",
    ],
    consejo: "La habitación con hidromasaje y la cabaña independiente son únicas: indica cuál quieres al escribir.",
    web: "https://casacastineira.es/",
    whatsapp: "34647562742",
  },
  // Bono: [A] · Precio: ref. casasrurales.net y Kayak
  {
    name: "Casa Raúl",
    municipio: "Cee",
    lat: 42.997307,
    lng: -9.246305,
    pricePerNight: 65,
    rating: 4.9,
    reviews: 100,
    vibes: [],
    photos: ["orilla", "habClasica", "espuma", "pan"],
    resumen: "Casa familiar de Lires que acoge viajeros desde 1968, con huerta propia y la playa y el río a pocos pasos.",
    pros: [
      "Tres generaciones de la misma familia",
      "Playa y río a pocos pasos",
      "Desayuno casero",
    ],
    consejo: "Está entre Fisterra y Muxía: buena base para caminar ese tramo en dos etapas cortas.",
    web: "https://casaraul.es/",
  },
  // Bono: [A] · Precio: ref.
  {
    name: "Cabanas Narea",
    municipio: "Laxe",
    lat: 43.21632383,
    lng: -9.0016678,
    pricePerNight: 110,
    rating: 4.9,
    reviews: 100,
    vibes: ["cabanas", "mar", "mascotas", "parejas"],
    photos: ["cabanaTerraza", "arenal", "salonRefugio", "perroPlaya"],
    resumen: "Cabañas de madera entre árboles y dunas a pie de la playa de Laxe, con chimenea, terraza y jardín privado.",
    pros: [
      "A pie de la playa de Laxe",
      "Chimenea y jardín privado en cada cabaña",
      "El pueblo queda a un paseo",
    ],
    consejo: "Si viajas con mascota, dilo al reservar: se admite con suplemento.",
    web: "https://cabanasnarea.com/",
  },
  // Bono: [A] · Precio: ref. · Nota: Sensación Rural
  {
    name: "Cabanas de Vendaval",
    municipio: "Malpica de Bergantiños",
    lat: 43.31128333,
    lng: -8.86538744,
    pricePerNight: 100,
    rating: 4.9,
    reviews: 150,
    vibes: ["cabanas", "mascotas"],
    photos: ["cabanaClaro", "piscinaValle", "perros", "rompiente"],
    resumen: "Pequeño conjunto de cabañas en Barizo, entre campos de labor y mar, con piscina y bañera de hidromasaje.",
    pros: [
      "Piscina y parque infantil",
      "Admite animales de compañía",
      "La playa de Barizo queda cerca",
    ],
    consejo: "El desayuno se sirve bajo pedido previo: encárgalo con antelación.",
    web: "https://cabanasdevendaval.com/",
  },
  // Bono: [A][C] · Precio: ref. Yumping y casasrurales.net · Nota: casasrurales.net (9,7/10)
  {
    name: "Nidos de Carnota",
    municipio: "Carnota",
    lat: 42.85402899,
    lng: -9.07173311,
    pricePerNight: 190,
    rating: 4.8,
    reviews: 50,
    vibes: ["cabanas", "mar", "parejas", "desayuno"],
    photos: ["cabanaEsfera", "banera", "playa", "habNatural"],
    resumen: "Suites en forma de cabaña en Louredo, con bañera circular, chimenea y terraza con vistas a la playa de Carnota.",
    pros: [
      "Terraza y solárium privados",
      "Bañera circular y chimenea",
      "Junto a una zona de observación de aves",
    ],
    consejo: "Lleva prismáticos: la laguna de Carnota es una de las mejores zonas de Galicia para ver aves.",
    web: "https://www.nidosdecarnota.com/",
  },
  // Bono: [A][C] · Precio: ref.
  {
    name: "Hotel Faro de Lariño",
    municipio: "Carnota",
    lat: 42.77235214,
    lng: -9.12474779,
    pricePerNight: 150,
    rating: 4.6,
    reviews: 100,
    vibes: ["mar", "parejas", "mascotas", "desayuno"],
    photos: ["rompiente", "marAbierto", "habElegante", "orilla"],
    resumen: "Hotel íntimo en el edificio del faro de Lariño, en primera línea frente al Atlántico y con el desayuno incluido.",
    pros: [
      "Habitaciones en primera línea de mar",
      "Bañera de hidromasaje",
      "Admite perros",
    ],
    consejo: "Pregunta por la orientación de la habitación: ninguna es igual a otra.",
    web: "https://xn--hotelfarolario-2nb.com/",
    whatsapp: "34607778240",
  },
  // Bono: [A] · Precio: ref., 33-45 € por persona
  {
    name: "Casa de Santa Uxía",
    municipio: "Dumbría",
    lat: 42.92136,
    lng: -9.104333,
    pricePerNight: 80,
    rating: 4.7,
    reviews: 100,
    vibes: [],
    photos: ["bosque", "habSerena", "desayunoFruta"],
    resumen: "Casa de 1920 en Ézaro, a orillas del Xallas y frente al embalse, restaurada con piedra, madera y barro.",
    pros: [
      "Siete habitaciones frente al agua",
      "Desayuno con fruta, bizcochos y mermeladas caseras",
      "Embarcadero para kayak y pesca",
    ],
    consejo: "Cerca cae la fervenza do Ézaro, que desemboca directamente en el mar: ve a última hora de la tarde.",
    web: "https://casadesantauxia.es/",
  },

  /* ---------- Santiago y entorno ---------- */
  // Bono: [L] · Precio: ref. Momondo
  {
    name: "A Quinta da Auga",
    municipio: "Santiago de Compostela",
    lat: 42.869972,
    lng: -8.582499,
    pricePerNight: 190,
    rating: 4.9,
    reviews: 100,
    vibes: ["spa", "mascotas", "parejas", "desayuno"],
    photos: ["alameda", "spaPatio", "habElegante"],
    resumen: "Hotel y spa Relais & Châteaux en una antigua fábrica de papel del siglo XVIII, a las afueras de Santiago.",
    pros: [
      "Edificio histórico junto al río",
      "Spa con sauna",
      "Restaurante Filigrana en la casa",
    ],
    consejo: "El desayuno figura incluido en su ficha oficial; confirma si el spa entra en la tarifa que elijas.",
    web: "https://www.aquintadaauga.com/",
  },
  // Bono: [L] · Precio: ref. Momondo · Nota: Kayak (9,1/10)
  {
    name: "Oca Puerta del Camino",
    municipio: "Santiago de Compostela",
    lat: 42.884193,
    lng: -8.513083,
    pricePerNight: 90,
    rating: 4.6,
    reviews: 2500,
    vibes: ["mascotas"],
    photos: ["habButaca", "vestibulo", "habSol", "piscinaNoche"],
    resumen: "Hotel de cuatro estrellas en la zona de negocios de Santiago, a 2,6 km de la catedral, con gimnasio y piscina de temporada.",
    pros: [
      "Habitaciones con aire acondicionado y minibar",
      "Piscina exterior en temporada",
      "Admite perros",
    ],
    consejo: "Los perros llevan suplemento. Para el casco histórico, mejor autobús o un paseo que mover el coche.",
    web: "https://www.ocahotels.com/hoteles/hotel-oca-puerta-del-camino",
  },
  // Bono: [F] · Precio: ref. · Nota: concerthotels
  {
    name: "Parador Hostal dos Reis Católicos",
    municipio: "Santiago de Compostela",
    lat: 42.88111,
    lng: -8.545833,
    pricePerNight: 215,
    rating: 4.6,
    reviews: 1300,
    vibes: ["parejas", "desayuno"],
    photos: ["vestibulo", "habClasica", "cena"],
    resumen: "Parador de cinco estrellas en el antiguo hospital de peregrinos, en la misma praza do Obradoiro.",
    pros: [
      "En la praza do Obradoiro, junto a la catedral",
      "Edificio histórico con patios",
      "Desayuno incluido según su ficha oficial",
    ],
    consejo: "Sal a la plaza a primera hora: antes de que lleguen los grupos es otra.",
    web: "https://paradores.es/es/parador-de-santiago-de-compostela",
  },
  // Bono: [F] · Precio: ref.
  {
    name: "Hotel Balneario de Compostela",
    municipio: "Brión",
    lat: 42.854936,
    lng: -8.663154,
    pricePerNight: 70,
    rating: 4.2,
    reviews: 100,
    vibes: ["spa", "desayuno"],
    photos: ["piscinaInterior", "habBlanca", "spaToallas", "bosqueMusgo"],
    resumen: "Hotel balneario de 2004 en el valle da Maía, con circuito termal, piscina climatizada y gimnasio.",
    pros: [
      "Circuito termal en el mismo edificio",
      "Desayuno incluido según su ficha oficial",
      "A un paso de Santiago en coche",
    ],
    consejo: "Mira sus paquetes con circuito termal: el precio de solo alojamiento no siempre lo incluye.",
    web: "https://www.hbcompostela.com/",
  },
  // Bono: [H] · Precio: ref. Yumping, desde 112 €
  {
    name: "Moradas no Ulla",
    municipio: "Teo",
    lat: 42.74997308,
    lng: -8.56462131,
    pricePerNight: 112,
    rating: 4.9,
    reviews: 100,
    vibes: ["cabanas", "parejas"],
    photos: ["villaMadera", "terrazaMadera", "habMadera", "uvas"],
    resumen: "Tres cabañas de diseño sencillo en Reis, cerca del río Ulla y del puente colgante de Xirimbao.",
    pros: [
      "Solo tres cabañas",
      "Terraza particular y aire acondicionado",
      "Cerca del puente colgante de Xirimbao",
    ],
    consejo: "Acércate al puente de Xirimbao y al paseo junto al Ulla.",
    web: "https://www.moradasnoulla.com/",
  },
  // Bono: [F] · Precio: web y ref.
  {
    name: "Pazo de Brandeso",
    municipio: "Arzúa",
    lat: 42.886665,
    lng: -8.18083283,
    pricePerNight: 120,
    rating: 4.7,
    reviews: 100,
    vibes: ["desayuno"],
    photos: ["desayunoBlanco", "piscinaValle", "habCalida"],
    resumen: "Pazo fundado en 1620, vivienda familiar durante casi cuatro siglos, hoy casa rural con piscina a 35 km de Santiago.",
    pros: [
      "Desayuno buffet incluido en la estancia",
      "Piscina y jardín",
      "Cancelación sin coste hasta 7 días antes en reservas pequeñas",
    ],
    consejo: "Las reservas habituales no piden anticipo, así que puedes asegurar la fecha mientras tramitas el bono.",
    web: "https://www.pazodebrandeso.es/",
  },
  // Bono: [F] · Precio: ref., 54-57 € por persona
  {
    name: "Pazo Santa María",
    municipio: "Arzúa",
    lat: 42.938805,
    lng: -8.157778,
    pricePerNight: 110,
    rating: 4.8,
    reviews: 100,
    vibes: ["mascotas", "desayuno"],
    photos: ["desayunoFruta", "habButaca", "comedorMar", "montes"],
    resumen: "Pazo con jardines, granja y huerto ecológico entre el Camino Francés y el del Norte, con restaurante propio.",
    pros: [
      "Desayuno regional incluido",
      "Restaurante con producto de su huerta",
      "Aceptan mascotas",
    ],
    consejo: "Cierra unas semanas en invierno, sobre Navidad y enero: comprueba el calendario.",
    web: "https://pazosantamaria.com/",
  },
  // Bono: [H] · Precio: ref. Pitchup
  {
    name: "Enoturismo María Manuela",
    municipio: "Boqueixón",
    lat: 42.80196216,
    lng: -8.37824464,
    pricePerNight: 150,
    rating: 4.7,
    reviews: 100,
    vibes: ["cabanas", "parejas"],
    photos: ["cabanaAtardecer", "vinedo", "salonBuhardilla", "bodega"],
    resumen: "Nueve cabañas en altura entre bosque caducifolio y viñedo de Rías Baixas, con jacuzzi y chimenea.",
    pros: [
      "Jacuzzi y chimenea en la cabaña",
      "Bodega propia al lado",
      "Una de las cabañas es accesible",
    ],
    consejo: "Las visitas con cata son en días concretos y grupos reducidos: resérvala junto con la cabaña.",
    web: "https://mariamanuelaenoturismo.com/",
    whatsapp: "34658643628",
  },

  /* ---------- Rías Baixas ---------- */
  // Bono: [F][G] · Precio: ref. · Nota: Kayak (8,9/10)
  {
    name: "Augusta Eco Wellness Resort",
    municipio: "Sanxenxo",
    lat: 42.40525,
    lng: -8.806111,
    pricePerNight: 110,
    rating: 4.5,
    reviews: 1600,
    vibes: ["spa", "mascotas", "desayuno"],
    photos: ["piscinaNoche", "spaToallas", "habPlantas", "terrazaRia"],
    resumen: "Resort dedicado al agua y al bienestar, a 600 metros de la playa de Silgar y a 250 del centro de Sanxenxo.",
    pros: [
      "Spa y piscinas en más de 17.000 m²",
      "Desayuno incluido según su ficha oficial",
      "Admite perros",
    ],
    consejo: "Las tarifas de julio y agosto son bastante más altas que las del resto del año.",
    web: "https://www.augustasanxenxo.com/ecowellnessresort/",
    whatsapp: "34607344509",
  },
  // Bono: [M3][Q] · Precio: ref. Momondo · Nota: Kayak (9,0/10)
  {
    name: "Gran Talaso Hotel Sanxenxo",
    municipio: "Sanxenxo",
    lat: 42.399457,
    lng: -8.816692,
    pricePerNight: 100,
    rating: 4.5,
    reviews: 2600,
    vibes: ["spa", "mar"],
    photos: ["arenal", "piscinaAtardecer", "habVistas", "playa"],
    resumen: "Hotel de talasoterapia asomado a la playa de Silgar, con piscina de agua de mar, saunas y baño turco.",
    pros: [
      "Sobre la playa de Silgar",
      "Piscina de agua de mar",
      "Restaurante con vistas",
    ],
    consejo: "Suele cerrar de mediados de octubre a principios de enero: confirma que abre en tus fechas.",
    web: "https://www.hotelsanxenxo.com/",
  },
  // Bono: [F] · Precio: web, desde 47 € · Nota: Kayak (8,2/10)
  {
    name: "Hotel Spa Norat O Grove",
    municipio: "O Grove",
    lat: 42.494694,
    lng: -8.861667,
    pricePerNight: 65,
    rating: 4.1,
    reviews: 2000,
    vibes: ["spa"],
    photos: ["terrazaMadera", "habSol", "spaToallas", "comedorMar"],
    resumen: "Hotel céntrico de tres estrellas en O Grove, a unos 100 metros del mar, con spa y terraza chill out en la cuarta planta.",
    pros: [
      "Centro spa en el hotel",
      "Terraza con vistas panorámicas",
      "El puerto se recorre a pie",
    ],
    consejo: "No admite mascotas en las habitaciones. Pregunta por los planes con spa incluido.",
    web: "https://www.hotelesnorat.com/hotel-spa-norat-o-grove/",
  },
  // Bono: [F][G] · Precio: ref. · Web: solo se ha visto publicada la versión /en/
  {
    name: "Parador de Cambados",
    municipio: "Cambados",
    lat: 42.516308,
    lng: -8.814361,
    pricePerNight: 110,
    rating: 4.5,
    reviews: 100,
    vibes: ["parejas"],
    photos: ["vino", "habClasica", "uvas"],
    resumen: "El antiguo pazo de Bazán, con patio interior, jardín y piscina, en la capital del albariño.",
    pros: [
      "Patio con fuente de piedra",
      "Piscina y jardín",
      "Bodegas de albariño a pocos minutos",
    ],
    consejo: "Acércate a la praza de Fefiñáns al caer la tarde, cuando la piedra coge color.",
    web: "https://paradores.es/en/parador-de-cambados",
  },
  // Bono: [M3] · Precio: web, 27 € por persona en temporada baja
  {
    name: "Casa da Muiñeira",
    municipio: "Cambados",
    lat: 42.531498,
    lng: -8.770305,
    pricePerNight: 54,
    rating: 5,
    reviews: 100,
    vibes: ["mascotas", "desayuno"],
    photos: ["uvas", "habClara", "vinedo", "desayunoMesa"],
    resumen: "Casa rural de cinco habitaciones en Oubiña, con finca y huerta, a poca distancia de Cambados.",
    pros: [
      "Mascotas bienvenidas sin coste adicional",
      "Desayuno continental incluido",
      "Cocina a disposición de los huéspedes",
    ],
    consejo: "Avisa si llevas mascota. Una de las cinco habitaciones tiene hidromasaje y sauna.",
    web: "https://casadamuineira.com/es/",
    whatsapp: "34686022411",
  },
  // Bono: [F][G] · Precio: ref. Momondo · Web: solo se ha visto publicada la versión /en/
  {
    name: "Parador de Baiona",
    municipio: "Baiona",
    lat: 42.12539,
    lng: -8.850056,
    pricePerNight: 180,
    rating: 4.7,
    reviews: 100,
    vibes: ["mar", "parejas", "desayuno"],
    photos: ["terrazaRia", "marAbierto", "habOscura"],
    resumen: "Parador dentro de la fortaleza de Monterreal, en una península con vistas al Atlántico y a las islas Cíes.",
    pros: [
      "Dentro de una muralla sobre el mar",
      "Vistas a las islas Cíes",
      "Desayuno incluido según su ficha oficial",
    ],
    consejo: "Recorre la muralla completa antes de cenar: es el mejor paseo de Baiona y lo tienes en la puerta.",
    web: "https://paradores.es/en/parador-de-baiona",
  },
  // Bono: [G][H] · Precio: web, desde 120 € · Nota: Kayak (9,2/10)
  {
    name: "Pazo Los Escudos",
    municipio: "Vigo",
    lat: 42.222416,
    lng: -8.763111,
    pricePerNight: 130,
    rating: 4.6,
    reviews: 1600,
    vibes: ["mar", "spa", "parejas"],
    photos: ["habElegante", "piscinaNoche", "orilla"],
    resumen: "Hotel de cinco estrellas en un pazo con jardines junto a la playa do Carril, en Alcabre, con spa y vistas a la ría.",
    pros: [
      "Junto a la playa do Carril",
      "Spa y piscina climatizada",
      "Aparcamiento propio",
    ],
    consejo: "Pide habitación con vistas a la ría si la diferencia de precio es pequeña.",
    web: "https://www.pazolosescudos.com/",
  },
  // Bono: [M1] · Precio: ref., 61 € por persona
  {
    name: "Hotel Castro do Balneario",
    municipio: "Cuntis",
    lat: 42.63461,
    lng: -8.564,
    pricePerNight: 120,
    rating: 4.6,
    reviews: 100,
    vibes: ["spa"],
    photos: ["spaPatio", "piscinaInterior", "habSerena", "niebla"],
    resumen: "Hotel de cuatro estrellas de Termas de Cuntis, conectado con uno de los grandes balnearios de Galicia.",
    pros: [
      "Circuito lúdico-termal Acquaform",
      "Piscina climatizada y sauna",
      "Plan que funciona aunque llueva",
    ],
    consejo: "Pregunta al reservar qué tarifas incluyen el circuito Acquaform y a qué hora.",
    web: "https://termasdecuntis.com/",
  },
  // Bono: [M2] · Precio: web, 180-230 €
  {
    name: "Villa Boutique 1880",
    municipio: "A Lama",
    destacado: true,
    lat: 42.37440288,
    lng: -8.42506694,
    pricePerNight: 200,
    rating: 5,
    reviews: 100,
    vibes: ["spa", "parejas", "desayuno"],
    photos: ["bosqueDenso", "spaPatio", "salonGaleria"],
    resumen: "Casa indiana de 1880 junto al río Oitavén, en Gaxate, convertida en hotel de ocho habitaciones solo para adultos.",
    pros: [
      "Spa exterior sobre el río",
      "Desayuno a la carta incluido",
      "Solo ocho habitaciones",
    ],
    consejo: "Es solo para adultos. Está a la orilla del Oitavén: guarda una mañana para caminar por el río.",
    web: "https://hotelboutique1880.com/",
    whatsapp: "34689737592",
  },
  // Bono: [H] · Precio: web, 100-140 € en temporada media
  {
    name: "Aloia Nature",
    municipio: "Tui",
    lat: 42.070423,
    lng: -8.673031,
    pricePerNight: 120,
    rating: 4.5,
    reviews: 100,
    vibes: ["cabanas", "mascotas", "parejas"],
    photos: ["cabanaTriangular", "pasarela", "terrazaMonte", "habMusgo"],
    resumen: "Tres cabañas elevadas con jacuzzi y varios apartamentos de madera en pleno Monte Aloia.",
    pros: [
      "Cabañas elevadas con jacuzzi",
      "Rutas por el Monte Aloia desde la puerta",
      "Apartamentos para familias de hasta cinco",
    ],
    consejo: "Mascota (9 € por noche) y desayuno (10 € por persona) se pagan aparte: súmalos al calcular.",
    web: "https://www.aloianaturealojamientos.es/",
    whatsapp: "34612554109",
  },
  // Bono: [C][J] · Precio: ref. Yumping · Coordenadas y nota: Cabanas do Barranco
  {
    name: "Cabañitas del Bosque",
    municipio: "Outes",
    lat: 42.8631453,
    lng: -8.9071333,
    pricePerNight: 130,
    rating: 4.7,
    reviews: 100,
    vibes: ["cabanas", "parejas"],
    photos: ["cabanaLuces", "bosqueMusgo", "banera", "pasarela"],
    resumen: "Cabañas en los árboles repartidas por los montes de Outes, sobre la ría de Muros e Noia, con jacuzzi, cocina y chimenea.",
    pros: [
      "Cabañas elevadas entre árboles",
      "Jacuzzi y chimenea",
      "Varios conjuntos distintos para elegir",
    ],
    consejo: "Cada conjunto (Barranco, Broña, Mourelos…) está en un sitio diferente: mira en el mapa cuál reservas.",
    web: "https://cabanitasdelbosque.com/",
    whatsapp: "34627184678",
  },

  /* ---------- Ribeira Sacra ---------- */
  // Bono: [I] · Precio: ref.
  {
    name: "Iberik Augas Santas Balneario & Golf",
    municipio: "Pantón",
    destacado: true,
    lat: 42.512638,
    lng: -7.603806,
    pricePerNight: 120,
    rating: 4.5,
    reviews: 100,
    vibes: ["spa", "desayuno"],
    photos: ["piscinaValle", "piscinaInterior", "habNatural"],
    resumen: "Hotel balneario de 118 habitaciones junto a las antiguas termas de Augas Santas, con campo de golf.",
    pros: [
      "Aguas termales en el hotel",
      "Desayuno incluido según su ficha oficial",
      "Campo de golf al lado",
    ],
    consejo: "Combínalo con una tarde de miradores: el cañón del Sil y el Miño quedan a poca distancia en coche.",
    web: "https://iberikhoteles.com/hoteles/iberik-augas-santas-balneario-golf/",
  },
  // Bono: [I] · Precio: ref., desde 38 € por persona · Nota: Sensación Rural · Web: su dominio no responde, se enlaza la ficha oficial
  {
    name: "Casa Vilamor",
    municipio: "O Saviñao",
    lat: 42.61639,
    lng: -7.672416,
    pricePerNight: 76,
    rating: 4.8,
    reviews: 290,
    vibes: ["mascotas"],
    photos: ["salonVigas", "piscinaValle", "vinedo"],
    resumen: "Casa rural de siete habitaciones en O Saviñao, con jardín y piscina, cerca del Miño.",
    pros: [
      "Solo siete habitaciones",
      "Piscina y jardín",
      "Instalaciones para niños",
    ],
    consejo: "Admite animales previa consulta: pregúntalo antes de reservar.",
    web: "https://www.turismo.gal/recurso/-/detalle/2051/casa-vilamor?langId=es_ES",
  },
  // Bono: [F] · Precio: web, 85-105 € en temporada baja
  {
    name: "Cabo do Mundo Casa Rural",
    municipio: "Chantada",
    lat: 42.563057,
    lng: -7.716686,
    pricePerNight: 100,
    rating: 4.5,
    reviews: 100,
    vibes: ["mascotas", "desayuno", "parejas"],
    photos: ["vinedo", "terrazaMonte", "habCalida", "perros"],
    resumen: "Casa rural en Soto, una aldea colgada sobre el Miño junto al meandro de Cabo do Mundo.",
    pros: [
      "Vistas al Miño y a las viñas",
      "Desayuno buffet incluido",
      "Admite mascotas",
    ],
    consejo: "Tienen un kayak de alquiler: resérvalo por medio día y baja al río.",
    web: "https://cabodomundocasarural.com/",
    whatsapp: "34689877855",
  },
  // Bono: [E] · Precio: ref.
  {
    name: "Casa Grande de Cristosende",
    municipio: "A Teixeira",
    lat: 42.386665,
    lng: -7.488333,
    pricePerNight: 75,
    rating: 4.7,
    reviews: 100,
    vibes: ["mascotas"],
    photos: ["salonChimenea", "vino", "montes"],
    resumen: "Casa noble del siglo XVII con portada blasonada y patio de piedra, asomada al cañón del Sil, con restaurante.",
    pros: [
      "Vistas al cañón del Sil desde el balcón",
      "Restaurante en la casa",
      "Admite perros",
    ],
    consejo: "La habitación superior con balcón mira al cañón: es la que merece la pena pedir.",
    web: "https://www.casagrandecristosende.es/",
  },
  // Bono: [E] · Precio: ref. Kayak
  {
    name: "Hotel Apartamento Miradores do Sil",
    municipio: "A Teixeira",
    lat: 42.38545371,
    lng: -7.48882413,
    pricePerNight: 150,
    rating: 4.9,
    reviews: 100,
    vibes: ["parejas", "desayuno"],
    photos: ["terrazaMonte", "habVistas", "piscinaAtardecer"],
    resumen: "Hotel apartamento en Cristosende con balcones privados sobre el cañón del Sil y piscina exterior.",
    pros: [
      "Balcón privado en cada alojamiento",
      "Desayuno incluido según su ficha oficial",
      "Piscina exterior y zona infantil",
    ],
    consejo: "Llega con luz para ver el cañón desde el balcón el primer día.",
    web: "https://www.miradoresdosil.com/",
  },
  // Bono: [E] · Precio: ref., 53-70 €
  {
    name: "Reitoral de Chandrexa",
    municipio: "Parada de Sil",
    lat: 42.377167,
    lng: -7.547139,
    pricePerNight: 60,
    rating: 4.6,
    reviews: 100,
    vibes: ["mascotas"],
    photos: ["pan", "habSerena", "uvas"],
    resumen: "Casa rectoral de más de 200 años donde viven sus dueños y alquilan tres habitaciones, con huerta ecológica.",
    pros: [
      "Solo tres habitaciones",
      "Pan, vino y huerta de la casa",
      "Cerca de monasterios y miradores del Sil",
    ],
    consejo: "Es una casa habitada: llama antes, pregunta por la mesa y consulta si llevas animales.",
    web: "https://www.chandrexa.com/",
  },
  // Bono: [E] · Precio: ref.
  {
    name: "Hotel Casa de Caldelas",
    municipio: "Castro Caldelas",
    lat: 42.375263,
    lng: -7.41547,
    pricePerNight: 60,
    rating: 4.5,
    reviews: 100,
    vibes: [],
    photos: ["habOscura", "habButaca", "alameda", "salonGaleria"],
    resumen: "Casa hidalga del siglo XVIII en la plaza de Castro Caldelas, al pie de la calle que sube al castillo.",
    pros: [
      "En la plaza del pueblo",
      "Ocho habitaciones dobles",
      "El castillo está a un paseo",
    ],
    consejo: "Las habitaciones exteriores dan a la plaza: bonitas, aunque con más ambiente en fiestas.",
    web: "https://hotelcasadecaldelas.com/",
  },
  // Bono: [E] · Precio: ref., varía mucho según habitación
  {
    name: "O Remanso dos Patos",
    municipio: "Nogueira de Ramuín",
    lat: 42.436665,
    lng: -7.748889,
    pricePerNight: 85,
    rating: 4.5,
    reviews: 100,
    vibes: ["mascotas", "desayuno", "parejas"],
    photos: ["banera", "bosque", "desayunoFruta"],
    resumen: "Hotel rural familiar en Penalba, en un edificio de granito junto al Miño, con piscina y suites con jacuzzi.",
    pros: [
      "Suites con jacuzzi o hidromasaje",
      "Desayuno incluido según su ficha oficial",
      "Perros bienvenidos",
    ],
    consejo: "La suite con jacuzzi cuesta más que la doble del cálculo: pide su precio antes de reservar.",
    web: "https://oremansodospatos.com/",
    whatsapp: "34646679068",
  },
  // Bono: [E] · Precio: ref. Kayak
  {
    name: "Reitoral de Parada",
    municipio: "Parada de Sil",
    lat: 42.38295556,
    lng: -7.568975,
    pricePerNight: 95,
    rating: 4.6,
    reviews: 100,
    vibes: ["mascotas", "parejas"],
    photos: ["cena", "habMusgo", "salonVigas"],
    resumen: "Antigua casa rectoral reformada en Parada de Sil, con siete habitaciones y restaurante propio.",
    pros: [
      "Restaurante en la casa",
      "Siete habitaciones con baño privado",
      "Buena base para el cañón del Sil",
    ],
    consejo: "Si viajas con mascota, avisa antes de llegar: lo piden expresamente.",
    web: "https://reitoraldeparada.com/",
    whatsapp: "34650691651",
  },

  /* ---------- Montaña Ourensana ---------- */
  // Bono: [E] · Precio: ref., 65-90 €
  {
    name: "Casa do Comediante",
    municipio: "San Xoán de Río",
    lat: 42.34661,
    lng: -7.315944,
    pricePerNight: 75,
    rating: 4.9,
    reviews: 100,
    vibes: ["mascotas"],
    photos: ["salonRefugio", "montes", "perros"],
    resumen: "Apartamentos turísticos en Cerdeira, una aldea de San Xoán de Río, con jardín y terraza.",
    pros: [
      "Terraza particular y jardín",
      "Admite perros",
      "Lavadora y frigorífico para estancias largas",
    ],
    consejo: "Pregunta al reservar dónde hacer la compra: es una aldea pequeña y cocinas tú.",
    web: "https://www.casadocomediante.es/",
  },
  // Bono: [E] · Precio: web, doble 58 €
  {
    name: "O Trisquel",
    municipio: "A Veiga",
    lat: 42.266277,
    lng: -6.895333,
    pricePerNight: 58,
    rating: 4.9,
    reviews: 100,
    vibes: [],
    photos: ["sierra", "habMadera", "salonChimenea"],
    resumen: "Casa de piedra del XIX a 1.220 metros, en Vilanova de Trevinca, punto de partida hacia la cima de Galicia.",
    pros: [
      "Rutas a Pena Trevinca desde la aldea",
      "Tres habitaciones",
      "Desayuno y cena disponibles en la casa",
    ],
    consejo: "Desayuno (4,50 €) y cena (23 €) van aparte. En invierno, mira el estado de la carretera antes de salir.",
    web: "https://www.otrisquel.com/",
  },
  // Bono: [E] · Precio: ref. Rumbo
  {
    name: "Hotel Monumento Pazo do Castro",
    municipio: "O Barco de Valdeorras",
    lat: 42.428776,
    lng: -6.990444,
    pricePerNight: 97,
    rating: 4.5,
    reviews: 100,
    vibes: ["spa", "parejas"],
    photos: ["bodega", "habOscura", "spaToallas"],
    resumen: "Palacio del siglo XVII en una ladera sobre el valle del Sil, con spa, piscina y restaurante.",
    pros: [
      "Palacio declarado patrimonio histórico",
      "Spa, sauna y piscina",
      "Tierra de vinos de Valdeorras",
    ],
    consejo: "Celebra bodas: si buscas silencio, pregunta si hay evento ese fin de semana.",
    web: "https://pazodocastro.com/",
  },
  // Bono: [E][F] · Precio: web, desde 129 €
  {
    name: "Lobios Caldaria Hotel Balneario",
    municipio: "Lobios",
    lat: 41.861449,
    lng: -8.106564,
    pricePerNight: 129,
    rating: 4.1,
    reviews: 100,
    vibes: ["spa", "desayuno"],
    photos: ["niebla", "piscinaNoche", "habBlanca", "spaPatio"],
    resumen: "Hotel balneario de 85 habitaciones en Río Caldo, en pleno Xurés, con manantiales que brotan a 77 ºC.",
    pros: [
      "Acceso a la piscina termal",
      "Desayuno incluido según su ficha oficial",
      "Junto al parque natural do Xurés",
    ],
    consejo: "Lleva calzado de monte: las rutas del Xurés empiezan a pocos minutos.",
    web: "https://caldaria.es/lobios-caldaria-hotel-balneario",
  },
  // Bono: [E] · Precio: ref., 57 € por persona
  {
    name: "Casa da Feira",
    municipio: "Lobios",
    lat: 41.909443,
    lng: -8.073888,
    pricePerNight: 100,
    rating: 5,
    reviews: 80,
    vibes: [],
    photos: ["montes", "piscinaValle", "desayunoTortitas", "sierra"],
    resumen: "Casa grande de 1874 en Araúxo, en la Baixa Limia, con siete habitaciones, piscina y restaurante.",
    pros: [
      "Desayuno con zumos, fruta y quesos de la zona",
      "Piscina y jardín",
      "Restaurante en un edificio anexo",
    ],
    consejo: "No admite mascotas. Pregunta qué día cocinan si quieres cenar en la casa.",
    web: "https://www.casadafeira.com/",
    whatsapp: "34697689635",
  },
  // Bono: [E][G] · Precio: ref.
  {
    name: "Parador de Verín",
    municipio: "Monterrei",
    lat: 41.943806,
    lng: -7.446861,
    pricePerNight: 85,
    rating: 4.5,
    reviews: 100,
    vibes: ["mascotas"],
    photos: ["habSol", "vino", "terrazaMonte"],
    resumen: "Parador con aire de pazo frente a la fortaleza de Monterrei, con jardines, piscina y vistas a los viñedos.",
    pros: [
      "Vistas al castillo de Monterrei",
      "Jardín y piscina",
      "Admite perros",
    ],
    consejo: "Prueba un godello de Monterrei y sube andando a la fortaleza.",
    web: "https://paradores.es/es/parador-de-verin",
  },

  /* ---------- Mariña Lucense ---------- */
  // Bono: [G] · Precio: ref. Momondo · Nota: Kayak (8,5/10)
  {
    name: "Parador de Ribadeo",
    municipio: "Ribadeo",
    lat: 43.533276,
    lng: -7.039889,
    pricePerNight: 110,
    rating: 4.2,
    reviews: 1100,
    vibes: [],
    photos: ["comedorMar", "terrazaRia", "habAzul", "orilla"],
    resumen: "Parador en Ribadeo asomado a la ría del Eo, con Asturias en la otra orilla.",
    pros: [
      "Vistas a la ría del Eo",
      "El casco indiano de Ribadeo a pie",
      "Restaurante propio",
    ],
    consejo: "Para la playa de As Catedrais mira la tabla de mareas: solo se recorre con marea baja.",
    web: "https://paradores.es/es/parador-de-ribadeo",
  },
  // Bono: [F] · Precio: estimado, sin tarifa pública fiable · Nota: Airbnb (4,75)
  {
    name: "Faro Isla Pancha",
    municipio: "Ribadeo",
    lat: 43.556136,
    lng: -7.041584,
    pricePerNight: 130,
    rating: 4.7,
    reviews: 60,
    vibes: ["mar", "parejas"],
    photos: ["espuma", "rompiente", "salonPlantas", "marAbierto"],
    resumen: "Dos apartamentos en el antiguo faro de 1857, sobre un islote a la entrada de la ría de Ribadeo.",
    pros: [
      "Duermes en un faro del siglo XIX",
      "Solo dos apartamentos, para hasta cuatro personas",
      "Zona ajardinada propia",
    ],
    consejo: "No admite mascotas. Pide el precio directamente: varía mucho según fechas y noches.",
    web: "https://faroislapancha.es/",
  },
  // Bono: [R] · Precio: estimado, sin tarifa localizada · Web: no tiene propia localizada, se enlaza la ficha oficial
  {
    name: "O Almacén",
    municipio: "Cervo",
    lat: 43.669445,
    lng: -7.407611,
    pricePerNight: 70,
    rating: 4.3,
    reviews: 100,
    vibes: [],
    photos: ["bosqueMusgo", "habNatural", "cena", "bosqueDenso"],
    resumen: "Casa rural de siete habitaciones con restaurante en Cervo, al lado de la fábrica de cerámica de Sargadelos.",
    pros: [
      "Restaurante en la casa",
      "Siete habitaciones dobles",
      "Junto al conjunto histórico de Sargadelos",
    ],
    consejo: "Llama para confirmar el precio antes de contar con el bono.",
    web: "https://www.turismo.gal/recurso/-/detalle/2016/o-almacen?langId=es_ES",
  },
  // Bono: [T] · Precio: ref., 40-41 € por persona
  {
    name: "Os Tres Teixos",
    municipio: "Foz",
    lat: 43.55614,
    lng: -7.373499,
    pricePerNight: 80,
    rating: 4.9,
    reviews: 100,
    vibes: ["spa", "parejas"],
    photos: ["habPlantas", "spaPatio", "desayunoMesa"],
    resumen: "Casa rural de nueve habitaciones en Santo Acisclo, en el interior de Foz, con jardín y spa panorámico al aire libre.",
    pros: [
      "Spa panorámico en el jardín",
      "Desayuno casero",
      "Se anuncia como adherida al bono de la Xunta",
    ],
    consejo: "Reserva en su web: regalan el desayuno, que de otro modo se paga aparte.",
    web: "https://www.ostresteixos.es/",
    whatsapp: "34690156081",
  },
  // Bono: [Q] · Precio: ref. Kayak
  {
    name: "Hotel Thalasso Cantábrico Las Sirenas",
    municipio: "Viveiro",
    lat: 43.677586,
    lng: -7.6144643,
    pricePerNight: 75,
    rating: 4.3,
    reviews: 100,
    vibes: ["spa", "mascotas"],
    photos: ["spaToallas", "piscinaInterior", "arenal", "habClara"],
    resumen: "Hotel de cuatro estrellas en Covas, en la ría de Viveiro, con centro de talasoterapia de agua de mar.",
    pros: [
      "Talasoterapia con agua de mar",
      "Piscina climatizada, tenis y minigolf",
      "Playa de Covas a 600-800 metros",
    ],
    consejo: "Las mascotas (hasta 20 kg) solo se admiten en los apartamentos y con aviso previo.",
    web: "https://www.resortlassirenas.com/",
    whatsapp: "34664410505",
  },
];

/** Primero las destacadas; después, por valoración y número de opiniones. */
export const HOTELS: Hotel[] = FICHAS.map(crear).sort(
  (a, b) => Number(b.destacado) - Number(a.destacado) || b.rating - a.rating || b.reviews - a.reviews,
);
