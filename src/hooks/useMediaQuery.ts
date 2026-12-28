import { useSyncExternalStore } from "react";

/** En el servidor devuelve false: la primera pintura es la versión móvil. */
export const useMediaQuery = (query: string) =>
  useSyncExternalStore(
    (avisar) => {
      const mq = window.matchMedia(query);
      mq.addEventListener("change", avisar);
      return () => mq.removeEventListener("change", avisar);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
