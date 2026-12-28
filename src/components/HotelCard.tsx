"use client";

import { memo } from "react";
import { motion } from "framer-motion";
import { Heart, Star } from "lucide-react";
import { HotelPhotos } from "@/components/HotelPhotos";
import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import type { Hotel } from "@/data/galiciaHotels";
import { calcularPrecio, formatEuro, formatRating, nochesTexto } from "@/lib/bono";
import { cn } from "@/lib/utils";
import { toggleFavorito, useEscapadas } from "@/store/useEscapadas";

const suave = { duration: 0.35, ease: [0.22, 1, 0.36, 1] } as const;

export function Valoracion({ hotel, className }: { hotel: Hotel; className?: string }) {
  return (
    <span className={cn("inline-flex shrink-0 items-center gap-1 text-sm font-semibold tabular-nums", className)}>
      <Star aria-hidden className="size-3.5 fill-current" />
      <span className="sr-only">Valoración </span>
      {formatRating(hotel.rating)}
    </span>
  );
}

export function BotonFavorito({ hotel, className }: { hotel: Hotel; className?: string }) {
  const favorito = useEscapadas((s) => s.favoritos.includes(hotel.slug));
  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.85 }}
      aria-pressed={favorito}
      aria-label={`Guardar ${hotel.name} en favoritos`}
      onClick={(e) => {
        e.stopPropagation();
        toggleFavorito(hotel.slug);
      }}
      className={cn(
        "grid size-10 place-items-center rounded-full bg-card text-foreground shadow-[0_1px_4px_rgb(15_23_42/0.2)] focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none",
        className,
      )}
    >
      <Heart aria-hidden className={cn("size-4.5 transition-colors", favorito && "fill-atlantico text-atlantico")} />
    </motion.button>
  );
}

function Precio({ hotel }: { hotel: Hotel }) {
  const bono = useEscapadas((s) => s.bono);
  const noches = useEscapadas((s) => s.noches);
  const { total, final } = calcularPrecio(hotel.pricePerNight, noches, bono);

  return (
    <div className="flex items-end justify-between gap-2">
      <p className="min-w-0 leading-tight">
        <span className="block text-[13px] text-muted-foreground">{bono ? "Te cuesta solo" : "Precio total"}</span>
        <motion.span
          key={final}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={suave}
          className="inline-block text-[1.75rem] font-bold tracking-tight text-atlantico tabular-nums"
        >
          {formatEuro(final)}
        </motion.span>
        {bono > 0 && <span className="ml-1.5 text-[13px] whitespace-nowrap text-muted-foreground">de tu bolsillo</span>}
      </p>
      <p className="pb-1 text-right text-[13px] leading-tight whitespace-nowrap text-muted-foreground tabular-nums">
        {bono > 0 && (
          <>
            <span className="sr-only">Precio sin bono: </span>
            <s className="block">{formatEuro(total)}</s>
          </>
        )}
        {nochesTexto(noches)}
      </p>
    </div>
  );
}

export const HotelCard = memo(function HotelCard({ hotel, preload }: { hotel: Hotel; preload?: boolean }) {
  // Lo activa tanto el ratón sobre la tarjeta como sobre su pin en el mapa.
  const resaltado = useEscapadas((s) => s.hoveredSlug === hotel.slug);
  const abrir = () => useEscapadas.setState({ selectedSlug: hotel.slug });

  return (
    <motion.article
      initial={false}
      animate={resaltado ? "activa" : "reposo"}
      variants={{
        reposo: { y: 0, boxShadow: "0 0px 0px 0px rgb(15 23 42 / 0)" },
        activa: { y: -3, boxShadow: "0 16px 32px -16px rgb(15 23 42 / 0.28)" },
      }}
      transition={suave}
      onPointerEnter={(e) => e.pointerType === "mouse" && useEscapadas.setState({ hoveredSlug: hotel.slug })}
      onPointerLeave={(e) => e.pointerType === "mouse" && useEscapadas.setState({ hoveredSlug: null })}
      onClick={abrir}
      className={cn(
        "flex h-full cursor-pointer flex-col overflow-hidden rounded-2xl border bg-card transition-[border-color]",
        resaltado && "border-atlantico",
      )}
    >
      <div className="relative overflow-hidden">
        <motion.div variants={{ reposo: { scale: 1 }, activa: { scale: 1.04 } }} transition={{ ...suave, duration: 0.6 }}>
          <HotelPhotos fotos={hotel.photos} preload={preload} sizes="(min-width: 1536px) 300px, (min-width: 1024px) 29vw, (min-width: 640px) 50vw, 100vw" />
        </motion.div>
        {hotel.destacado && (
          <Tooltip>
            <TooltipTrigger asChild>
              <Badge asChild className="absolute top-3 left-3 h-7 border-0 bg-card px-3 text-foreground">
                <button type="button" onClick={(e) => e.stopPropagation()}>Selección destacada</button>
              </Badge>
            </TooltipTrigger>
            <TooltipContent>Aparece primero en la lista. No cambia su precio ni su valoración.</TooltipContent>
          </Tooltip>
        )}
        <BotonFavorito hotel={hotel} className="absolute top-2.5 right-2.5" />
      </div>
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-3">
          <h3 className="min-w-0 font-serif text-[1.375rem] leading-[1.15]">
            <a
              href={`?alojamiento=${hotel.slug}`}
              onClick={(e) => {
                e.stopPropagation();
                if (e.metaKey || e.ctrlKey || e.shiftKey) return;
                e.preventDefault();
                abrir();
              }}
              className="rounded-sm"
            >
              {hotel.name}
            </a>
          </h3>
          <Valoracion hotel={hotel} className="pt-0.5" />
        </div>
        <p className="mt-1 mb-3 truncate text-sm text-muted-foreground">
          {hotel.municipio}, {hotel.comarca}
        </p>
        <div aria-hidden className="perforado mt-auto mb-3 text-input" />
        <Precio hotel={hotel} />
      </div>
    </motion.article>
  );
});
