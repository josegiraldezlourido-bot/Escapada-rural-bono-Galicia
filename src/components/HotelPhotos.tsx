"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { photo, type PhotoKey } from "@/data/photos";
import { cn } from "@/lib/utils";

function Foto({ clave, sizes, preload }: { clave: PhotoKey; sizes: string; preload?: boolean }) {
  const [cargada, setCargada] = useState(false);
  const { src, alt } = photo(clave);
  return (
    <>
      {!cargada && <Skeleton className="absolute inset-0 rounded-none bg-border" />}
      <Image src={src} alt={alt} fill sizes={sizes} preload={preload} onLoad={() => setCargada(true)} className="object-cover" />
    </>
  );
}

type Props = {
  fotos: PhotoKey[];
  sizes: string;
  preload?: boolean;
  /** Carga todas las fotos al montar en lugar de esperar a la primera interacción. */
  todas?: boolean;
  className?: string;
};

/** Carrusel con scroll nativo: se desliza con el dedo, con las flechas o con el teclado. */
export function HotelPhotos({ fotos, sizes, preload, todas = false, className }: Props) {
  const pista = useRef<HTMLDivElement>(null);
  const [actual, setActual] = useState(0);
  const [activo, setActivo] = useState(todas);

  const mover = (e: React.MouseEvent, paso: number) => {
    e.stopPropagation();
    const el = pista.current!;
    el.scrollTo({ left: (actual + paso) * el.clientWidth });
  };

  const flecha =
    "absolute top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-full bg-card text-foreground opacity-0 shadow-[0_2px_8px_rgb(15_23_42/0.25)] transition-opacity group-hover/fotos:opacity-100 focus-visible:opacity-100 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none pointer-coarse:hidden";

  return (
    <div
      className={cn("group/fotos relative aspect-4/3 overflow-hidden", className)}
      onPointerEnter={() => setActivo(true)}
      onFocus={() => setActivo(true)}
    >
      <div
        ref={pista}
        // En las tarjetas se navega con las flechas; en la ficha la galería también recibe el foco.
        {...(todas && { tabIndex: 0, role: "group", "aria-label": "Fotos del alojamiento" })}
        onScroll={(e) => setActual(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
        className="sin-scrollbar flex size-full snap-x snap-mandatory overflow-x-auto overscroll-x-contain motion-safe:scroll-smooth focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-white"
      >
        {fotos.map((clave, i) => (
          <div key={clave} className="relative size-full shrink-0 snap-center">
            {(i === 0 || activo) && <Foto clave={clave} sizes={sizes} preload={preload && i === 0} />}
          </div>
        ))}
      </div>
      {actual > 0 && (
        <button type="button" aria-label="Foto anterior" onClick={(e) => mover(e, -1)} className={cn(flecha, "left-3")}>
          <ChevronLeft aria-hidden className="size-4" />
        </button>
      )}
      {actual < fotos.length - 1 && (
        <button type="button" aria-label="Foto siguiente" onClick={(e) => mover(e, 1)} className={cn(flecha, "right-3")}>
          <ChevronRight aria-hidden className="size-4" />
        </button>
      )}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center gap-1.5">
        {fotos.map((clave, i) => (
          <span key={clave} className={cn("size-1.5 rounded-full bg-white shadow-[0_1px_2px_rgb(15_23_42/0.5)] transition-opacity", i !== actual && "opacity-55")} />
        ))}
      </div>
    </div>
  );
}
