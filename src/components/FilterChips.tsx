"use client";

import { Coffee, Heart, PawPrint, TreePine, Waves, Droplets, type LucideIcon } from "lucide-react";
import { VIBES, type Vibe } from "@/data/galiciaHotels";
import { cn } from "@/lib/utils";
import { toggleVibe, useEscapadas } from "@/store/useEscapadas";

export const VIBE_ICON: Record<Vibe, LucideIcon> = {
  cabanas: TreePine,
  spa: Droplets,
  mar: Waves,
  mascotas: PawPrint,
  parejas: Heart,
  desayuno: Coffee,
};

export function FilterChips({ className }: { className?: string }) {
  const activos = useEscapadas((s) => s.vibes);

  return (
    <div role="group" aria-label="Tipo de escapada" className={cn("sin-scrollbar flex gap-2 overflow-x-auto py-1", className)}>
      {(Object.keys(VIBES) as Vibe[]).map((v) => {
        const Icono = VIBE_ICON[v];
        return (
          <button
            key={v}
            type="button"
            aria-pressed={activos.includes(v)}
            onClick={() => toggleVibe(v)}
            className="inline-flex h-10 shrink-0 items-center gap-2 rounded-full border bg-card px-3.5 text-sm font-medium transition-colors hover:border-input hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/40 focus-visible:outline-none aria-pressed:border-primary aria-pressed:bg-accent aria-pressed:text-primary"
          >
            <Icono aria-hidden className="size-4" />
            {VIBES[v]}
          </button>
        );
      })}
    </div>
  );
}
