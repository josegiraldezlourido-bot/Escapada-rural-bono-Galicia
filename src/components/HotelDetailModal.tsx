"use client";

import { useState } from "react";
import { Check, Copy, ExternalLink, Lightbulb, MessageCircle } from "lucide-react";
import { Dialog } from "radix-ui";
import { BonoCalculatorBar, ComoSeCalcula } from "@/components/BonoCalculatorBar";
import { ActualizacionHotel } from "@/components/ActualizacionPrecios";
import { VIBE_ICON } from "@/components/FilterChips";
import { BotonFavorito, Valoracion } from "@/components/HotelCard";
import { HotelPhotos } from "@/components/HotelPhotos";
import { ResponsiveDialog } from "@/components/ResponsiveDialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { HOTELS, VIBES, type Hotel } from "@/data/galiciaHotels";
import { calcularPrecio, formatEuro, mensajeReserva, nochesTexto, whatsappUrl } from "@/lib/bono";
import { useEscapadas } from "@/store/useEscapadas";

function CopiarMensaje({ mensaje }: { mensaje: string }) {
  const [estado, setEstado] = useState<"listo" | "copiado" | "error">("listo");

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(mensaje);
      setEstado("copiado");
    } catch {
      setEstado("error");
    }
    setTimeout(() => setEstado("listo"), 2500);
  };

  return (
    <div className="rounded-xl bg-muted p-3 text-[13px] leading-relaxed">
      <p className="text-muted-foreground select-text">{mensaje}</p>
      <button
        type="button"
        onClick={copiar}
        className="mt-1.5 inline-flex min-h-8 items-center gap-1.5 rounded-md font-semibold text-primary hover:text-bosque"
      >
        {estado === "copiado" ? <Check aria-hidden className="size-3.5" /> : <Copy aria-hidden className="size-3.5" />}
        <span aria-live="polite">
          {{ listo: "Copiar mensaje", copiado: "Mensaje copiado", error: "No se pudo copiar: selecciona el texto" }[estado]}
        </span>
      </button>
    </div>
  );
}

function Desglose({ hotel }: { hotel: Hotel }) {
  const bono = useEscapadas((s) => s.bono);
  const noches = useEscapadas((s) => s.noches);
  const { total, aplicado, final, sobrante } = calcularPrecio(hotel.pricePerNight, noches, bono);

  return (
    <section aria-label="Cálculo con tu bono">
      <BonoCalculatorBar compacto />
      <dl className="mt-4 space-y-2 text-sm tabular-nums">
        <div className="flex justify-between gap-4">
          <dt className="text-muted-foreground">{formatEuro(hotel.pricePerNight)} por {nochesTexto(noches)}, 2 personas</dt>
          <dd className="font-medium">{formatEuro(total)}</dd>
        </div>
        {bono > 0 && (
          <div className="flex justify-between gap-4 text-atlantico">
            <dt>Bono Turismo aplicado</dt>
            <dd className="font-medium">−{formatEuro(aplicado)}</dd>
          </div>
        )}
      </dl>
      <div aria-hidden className="perforado my-4 text-input" />
      <p aria-live="polite" className="flex items-baseline justify-between gap-3">
        <span className="text-sm font-medium">{bono ? "Te cuesta solo" : "Precio total"}</span>
        <span className="text-right">
          <span className="text-4xl font-bold tracking-tight text-atlantico tabular-nums">{formatEuro(final)}</span>
          {bono > 0 && <span className="block text-[13px] text-muted-foreground">de tu bolsillo</span>}
        </span>
      </p>
      <ActualizacionHotel slug={hotel.slug} />
      {bono > 0 && (
        <p className="mt-3 text-[13px] leading-relaxed text-muted-foreground">
          {sobrante > 0 && <>Te quedan {formatEuro(sobrante)} de saldo en el bono. </>}
          Es lo que pagas en el alojamiento; no incluye tu aportación al descargar el bono. <ComoSeCalcula />
        </p>
      )}
    </section>
  );
}

function Detalle({ hotel }: { hotel: Hotel }) {
  const noches = useEscapadas((s) => s.noches);

  return (
    <div className="grid min-h-0 overflow-y-auto overscroll-contain md:grid-cols-[1.15fr_1fr] md:grid-rows-[auto_1fr]">
      <div className="min-w-0">
        <div className="relative">
          <HotelPhotos fotos={hotel.photos} todas sizes="(min-width: 768px) 540px, 100vw" />
          <BotonFavorito hotel={hotel} className="absolute top-3 left-3" />
        </div>
        <div className="px-5 pt-5 md:px-8 md:pt-6">
          <Dialog.Title className="font-serif text-3xl leading-[1.05] md:text-4xl">{hotel.name}</Dialog.Title>
          <p className="mt-2 text-sm text-muted-foreground">
            {hotel.municipio}, {hotel.comarca} ({hotel.provincia})
          </p>
          <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
            <Valoracion hotel={hotel} className="text-foreground" /> en más de {hotel.reviews} opiniones
          </p>
          <Dialog.Description className="mt-4 leading-relaxed text-pretty">{hotel.resumen}</Dialog.Description>
          <ul className="mt-4 flex flex-wrap gap-2">
            {hotel.vibes.map((v) => {
              const Icono = VIBE_ICON[v];
              return (
                <li key={v}>
                  <Badge variant="outline" className="h-7 px-2.5">
                    <Icono aria-hidden /> {VIBES[v]}
                  </Badge>
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      <div className="min-w-0 px-5 pt-6 md:sticky md:top-0 md:col-start-2 md:row-span-2 md:row-start-1 md:self-start md:px-8 md:pt-17 md:pb-8">
        <Desglose hotel={hotel} />

        <div className="mt-5 grid gap-2">
          <Button asChild className="h-12 rounded-xl text-base font-semibold hover:bg-bosque">
            <a href={hotel.web} target="_blank" rel="noopener noreferrer">
              {hotel.web.includes("turismo.gal") ? "Ver en Turismo de Galicia" : "Reservar en web del hotel"} <ExternalLink aria-hidden />
              <span className="sr-only">(se abre en otra pestaña)</span>
            </a>
          </Button>
          {hotel.whatsapp && (
            <Button asChild variant="outline" className="h-12 rounded-xl text-base font-semibold">
              <a href={whatsappUrl(hotel, noches)} target="_blank" rel="noopener noreferrer">
                <MessageCircle aria-hidden /> Contactar por WhatsApp
              </a>
            </Button>
          )}
          <CopiarMensaje mensaje={mensajeReserva(hotel.name, noches)} />
        </div>
      </div>

      <div className="min-w-0 px-5 py-7 md:col-start-1 md:row-start-2 md:px-8">
        <h3 className="font-semibold">Lo mejor</h3>
        <ul className="mt-2.5 space-y-2 text-sm leading-relaxed">
          {hotel.pros.map((p) => (
            <li key={p} className="flex gap-2.5">
              <Check aria-hidden className="mt-0.5 size-4 shrink-0 text-atlantico" /> {p}
            </li>
          ))}
        </ul>
        <h3 className="mt-5 font-semibold">Un consejo</h3>
        <p className="mt-2 flex gap-2.5 text-sm leading-relaxed">
          <Lightbulb aria-hidden className="mt-0.5 size-4 shrink-0 text-atlantico" /> {hotel.consejo}
        </p>
        <p className="mt-6 text-[13px] leading-relaxed text-muted-foreground">
          Las fotos son ilustrativas y no muestran este alojamiento. Ha figurado como adherido en alguna
          edición del bono: confirma que lo acepta antes de reservar.
        </p>
      </div>
    </div>
  );
}

export function HotelDetailModal() {
  const slug = useEscapadas((s) => s.selectedSlug);
  const hotel = HOTELS.find((h) => h.slug === slug);

  return (
    <ResponsiveDialog
      open={!!hotel}
      onOpenChange={(open) => !open && useEscapadas.setState({ selectedSlug: null })}
      className="max-w-5xl"
    >
      {hotel && <Detalle key={hotel.slug} hotel={hotel} />}
    </ResponsiveDialog>
  );
}
