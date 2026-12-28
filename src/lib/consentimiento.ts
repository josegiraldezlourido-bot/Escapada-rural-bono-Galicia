import { create } from "zustand";
import { persist } from "zustand/middleware";

type Decision = { decision: "aceptadas" | "rechazadas" | null; fecha: number };
type Estado = Decision & { abierto: boolean };

/** Pasado un año se vuelve a preguntar (la AEPD recomienda no superar los 24 meses). */
const VALIDEZ = 365 * 24 * 3600 * 1000;

/** Lo guardado en el navegador, o nada si ha caducado o no es una decisión válida. */
export function vigente(guardado: unknown, ahora = Date.now()): Partial<Decision> {
  const { decision, fecha } = (guardado ?? {}) as Decision;
  const valida = (decision === "aceptadas" || decision === "rechazadas") && ahora - fecha < VALIDEZ;
  return valida ? { decision, fecha } : {};
}

export const useConsentimiento = create<Estado>()(
  persist((): Estado => ({ decision: null, fecha: 0, abierto: false }), {
    name: "escapadas-cookies",
    partialize: ({ decision, fecha }) => ({ decision, fecha }),
    merge: (guardado, actual) => ({ ...actual, ...vigente(guardado) }),
    // Se rehidrata tras montar para que el HTML del servidor coincida.
    skipHydration: true,
  }),
);

/** Las cookies que AdSense crea en nuestro dominio. Las de doubleclick.net solo puede borrarlas el navegador. */
function borrarCookiesDeGoogle() {
  const partes = location.hostname.split(".");
  for (const nombre of ["__gads", "__gpi", "__gpi_optout", "__eoi"]) {
    document.cookie = `${nombre}=; Max-Age=0; path=/`;
    partes.forEach((_, i) => (document.cookie = `${nombre}=; Max-Age=0; path=/; domain=${partes.slice(i).join(".")}`));
  }
}

export function decidir(decision: "aceptadas" | "rechazadas") {
  const antes = useConsentimiento.getState().decision;
  useConsentimiento.setState({ decision, fecha: Date.now(), abierto: false });
  if (antes === "aceptadas" && decision === "rechazadas") {
    borrarCookiesDeGoogle();
    // El script de Google no se puede descargar una vez en marcha: hay que recargar sin él.
    location.reload();
  }
}
