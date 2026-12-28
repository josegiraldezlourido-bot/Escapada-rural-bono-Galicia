/**
 * Espacios publicitarios. Cada uno funciona en uno de estos modos:
 *   adsense   bloque de Google; `slotId` es el número del bloque en AdSense → Anuncios → Por bloque de anuncios
 *   custom    anuncio propio, vendido directamente a un anunciante
 *   fallback  sin anuncio: no ocupa espacio
 */
export type Anuncio =
  | { mode: "adsense"; slotId: string; format: "auto"; responsive: boolean }
  | { mode: "custom"; titulo: string; texto: string; cta: string; url: string }
  | { mode: "fallback" };

export const ADS = {
  /** Entre el listado y el pie de página. */
  bajoListado: { mode: "adsense", slotId: "", format: "auto", responsive: true },
} satisfies Record<string, Anuncio>;

/** Identificador de editor (ca-pub- y números), o undefined si falta o está mal escrito. */
export const clienteAdsense = (valor?: string) => valor?.trim().match(/^ca-pub-\d+$/)?.[0];
export const ADSENSE_CLIENT_ID = clienteAdsense(process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID);

/** Un bloque de AdSense sin cuenta o sin número de bloque pasa a fallback. */
export const resolverAnuncio = (anuncio: Anuncio, clientId = ADSENSE_CLIENT_ID): Anuncio =>
  anuncio.mode === "adsense" && !(clientId && /^\d+$/.test(anuncio.slotId)) ? { mode: "fallback" } : anuncio;
