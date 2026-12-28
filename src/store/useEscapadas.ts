import { useEffect } from "react";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Provincia, Vibe } from "@/data/galiciaHotels";
import { ESTADO_INICIAL, escribirUrl, leerUrl, zonasDe, type EstadoUrl } from "@/lib/filters";

type Estado = EstadoUrl & {
  favoritos: string[];
  soloFavoritos: boolean;
  hoveredSlug: string | null;
  vista: "lista" | "mapa";
};

export const useEscapadas = create<Estado>()(
  persist(
    (): Estado => ({ ...ESTADO_INICIAL, favoritos: [], soloFavoritos: false, hoveredSlug: null, vista: "lista" }),
    {
      name: "escapadas-favoritos",
      partialize: ({ favoritos }) => ({ favoritos }),
      // Se rehidrata tras montar para que el HTML del servidor coincida.
      skipHydration: true,
    },
  ),
);

const set = useEscapadas.setState;
const alternar = <T,>(lista: T[], x: T) => (lista.includes(x) ? lista.filter((y) => y !== x) : [...lista, x]);

export const toggleVibe = (v: Vibe) => set((s) => ({ vibes: alternar(s.vibes, v) }));
export const toggleFavorito = (slug: string) => set((s) => ({ favoritos: alternar(s.favoritos, slug) }));
export const setProvincia = (provincia: Provincia | null) =>
  set((s) => ({ provincia, zona: s.zona && zonasDe(provincia).includes(s.zona) ? s.zona : null }));

/** Mantiene URL y estado en sintonía. Abrir una ficha crea una entrada de historial: "atrás" la cierra. */
export function useSincronizarUrl() {
  useEffect(() => {
    const leer = () => set(leerUrl(window.location.search));
    // `persist` no existe si el navegador bloquea el almacenamiento.
    void useEscapadas.persist?.rehydrate();
    leer();
    const parar = useEscapadas.subscribe((s, prev) => {
      const search = escribirUrl(s);
      if (search === escribirUrl(leerUrl(window.location.search))) return;
      const url = window.location.pathname + search;
      if (s.selectedSlug && !prev.selectedSlug) window.history.pushState(null, "", url);
      else window.history.replaceState(null, "", url);
    });
    window.addEventListener("popstate", leer);
    return () => {
      parar();
      window.removeEventListener("popstate", leer);
    };
  }, []);
}
