import type { Metadata } from "next";
import Link from "next/link";
import { GestionarCookies } from "@/components/CookieBanner";
import { PaginaLegal } from "@/components/PaginaLegal";
import { legalConfig } from "@/data/legalConfig";

export const metadata: Metadata = {
  title: `Política de cookies | ${legalConfig.siteName}`,
  description: "Qué cookies usa esta web, para qué sirven, cuánto duran y cómo aceptarlas, rechazarlas o borrarlas.",
};

/** Duraciones de Google: https://business.safety.google/adscookies/ */
const COOKIES = [
  ["escapadas-favoritos", "Propia", "Técnica: recuerda tus alojamientos favoritos", "Hasta que la borres"],
  ["escapadas-cookies", "Propia", "Técnica: recuerda si aceptas o rechazas las cookies", "12 meses"],
  ["__gads, __gpi", "Google AdSense", "Publicidad: muestra y mide anuncios", "13 meses"],
  ["__eoi", "Google AdSense", "Publicidad: seguridad y prevención del fraude", "6 meses"],
  ["IDE, id", "Google (doubleclick.net)", "Publicidad: muestra anuncios y recuerda si los quieres personalizados", "13 meses"],
  ["DSID", "Google (doubleclick.net)", "Publicidad: relaciona tu actividad entre dispositivos", "2 semanas"],
];

const NAVEGADORES = [
  ["Chrome", "https://support.google.com/chrome/answer/95647?hl=es"],
  ["Firefox", "https://support.mozilla.org/kb/clear-cookies-and-site-data-firefox"],
  ["Safari", "https://support.apple.com/es-es/105082"],
  ["Edge", "https://support.microsoft.com/es-es/edge/"],
];

const externo = { target: "_blank", rel: "noopener noreferrer" };

export default function Cookies() {
  return (
    <PaginaLegal titulo="Política de cookies">
      <p className="mt-8">
        Una cookie es un pequeño archivo que una web guarda en tu navegador. Aquí llamamos cookies también a tecnologías
        parecidas, como el almacenamiento local, que es lo que usamos nosotros.
      </p>

      <h2>Qué usamos</h2>
      <ul>
        <li>
          <strong>Técnicas (siempre activas).</strong> Guardan tus favoritos y tu decisión sobre las cookies. No salen de tu
          navegador y no necesitan permiso.
        </li>
        <li>
          <strong>De publicidad (solo si aceptas).</strong> Las pone Google AdSense para mostrar anuncios, limitar cuántas veces
          los ves y medir su resultado. Si las rechazas, no cargamos nada de AdSense.
        </li>
      </ul>
      <div
        role="region"
        aria-label="Tabla de cookies"
        tabIndex={0}
        className="my-6 overflow-x-auto rounded-2xl border bg-card"
      >
        <table className="w-full min-w-[36rem] text-left text-sm">
          <thead>
            <tr className="border-b">
              {["Nombre", "De quién", "Para qué", "Duración"].map((t) => (
                <th key={t} scope="col" className="px-4 py-3 font-medium">
                  {t}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y text-muted-foreground">
            {COOKIES.map(([nombre, ...resto]) => (
              <tr key={nombre} className="align-top">
                <th scope="row" className="px-4 py-3 font-medium text-foreground">
                  {nombre}
                </th>
                {resto.map((dato) => (
                  <td key={dato} className="px-4 py-3">
                    {dato}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p>
        Google puede cambiar sus cookies o usar otras según el anuncio. Publica la{" "}
        <a href="https://business.safety.google/adscookies/" {...externo}>
          lista completa
        </a>{" "}
        y explica{" "}
        <a href="https://policies.google.com/technologies/partner-sites?hl=es" {...externo}>
          cómo usa los datos
        </a>
        .
      </p>

      <h2>Cambiar de opinión</h2>
      <p>
        Abre{" "}
        <GestionarCookies className="text-primary underline underline-offset-4 hover:text-bosque" /> aquí o al pie de cualquier
        página y elige de nuevo. Al rechazarlas dejamos de cargar AdSense y borramos las cookies que Google creó en nuestro
        dominio. Las de doubleclick.net solo puedes borrarlas desde el navegador. Volvemos a preguntarte cada 12 meses.
      </p>

      <h2>Desactivarlas en el navegador</h2>
      <p>También puedes bloquear o borrar cookies en tu navegador. Si borras las técnicas, perderás tus favoritos.</p>
      <ul>
        {NAVEGADORES.map(([nombre, url]) => (
          <li key={nombre}>
            <a href={url} {...externo}>
              Ayuda de {nombre}
            </a>
          </li>
        ))}
      </ul>
      <p>
        El responsable y tus derechos están en la <Link href="/privacidad">política de privacidad</Link>.
      </p>
    </PaginaLegal>
  );
}
