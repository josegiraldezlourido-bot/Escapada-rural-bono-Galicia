"use client";

import { useEffect, useRef } from "react";
import Script from "next/script";
import { ADS, ADSENSE_CLIENT_ID, type Anuncio, resolverAnuncio } from "@/data/adsConfig";
import { useConsentimiento } from "@/lib/consentimiento";

declare global {
  interface Window {
    adsbygoogle?: object[];
  }
}

const marco = "mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-8";
const etiqueta = "mb-2 text-xs text-muted-foreground";

function BloqueAdsense({ slotId, format, responsive }: Extract<Anuncio, { mode: "adsense" }>) {
  const pedido = useRef(false);
  useEffect(() => {
    // En desarrollo React ejecuta el efecto dos veces, y AdSense falla si se pide dos veces el mismo bloque.
    if (pedido.current) return;
    pedido.current = true;
    try {
      (window.adsbygoogle ??= []).push({});
    } catch (e) {
      console.warn("AdSense no ha podido cargar el bloque", e);
    }
  }, []);

  // Sin anuncio (bloqueador, cuenta sin aprobar o sin demanda) no quedan ni la etiqueta ni el margen.
  return (
    <aside aria-label="Publicidad" className={`group ${marco} has-data-[ad-status=filled]:mt-12 has-data-[ad-status=unfilled]:hidden`}>
      <p className={`${etiqueta} hidden group-has-data-[ad-status=filled]:block`}>Publicidad</p>
      <ins
        className="adsbygoogle"
        style={{ display: "block" }}
        data-ad-client={ADSENSE_CLIENT_ID}
        data-ad-slot={slotId}
        data-ad-format={format}
        data-full-width-responsive={responsive}
      />
    </aside>
  );
}

const useCookiesAceptadas = () => useConsentimiento((s) => s.decision === "aceptadas");

/** AdSense no se carga hasta que se aceptan las cookies. */
export function AdsenseScript() {
  const aceptadas = useCookiesAceptadas();
  if (!ADSENSE_CLIENT_ID || !aceptadas) return null;
  return (
    <Script
      src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT_ID}`}
      strategy="afterInteractive"
      crossOrigin="anonymous"
    />
  );
}

export function AdBanner({ espacio }: { espacio: keyof typeof ADS }) {
  const aceptadas = useCookiesAceptadas();
  const anuncio = resolverAnuncio(ADS[espacio]);
  if (anuncio.mode === "fallback") return null;
  if (anuncio.mode === "adsense") return aceptadas ? <BloqueAdsense {...anuncio} /> : null;
  return (
    <aside aria-label="Publicidad" className={`${marco} mt-12`}>
      <p className={etiqueta}>Publicidad</p>
      <a
        href={anuncio.url}
        target="_blank"
        rel="sponsored noopener noreferrer"
        className="flex flex-wrap items-center justify-between gap-x-8 gap-y-3 rounded-2xl border bg-card px-6 py-5 hover:border-primary"
      >
        <span>
          <span className="block font-serif text-2xl">{anuncio.titulo}</span>
          <span className="text-sm text-muted-foreground">{anuncio.texto}</span>
        </span>
        <span className="font-medium text-primary underline underline-offset-4">{anuncio.cta}</span>
      </a>
    </aside>
  );
}
