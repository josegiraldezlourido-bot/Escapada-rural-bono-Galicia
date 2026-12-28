import type { Metadata } from "next";
import Link from "next/link";
import { GestionarCookies } from "@/components/CookieBanner";
import { PaginaLegal, Titular } from "@/components/PaginaLegal";
import { legalConfig } from "@/data/legalConfig";

export const metadata: Metadata = {
  title: `Política de privacidad | ${legalConfig.siteName}`,
  description: "Qué datos tratamos, para qué, durante cuánto tiempo y cómo ejercer tus derechos.",
};

const externo = { target: "_blank", rel: "noopener noreferrer" };

export default function Privacidad() {
  return (
    <PaginaLegal titulo="Política de privacidad">
      <p className="mt-8">
        Puedes usar esta web sin registrarte ni darnos tus datos. Tus favoritos se guardan solo en tu navegador. Esta política
        sigue el Reglamento (UE) 2016/679 (RGPD) y la Ley Orgánica 3/2018 (LOPDGDD).
      </p>

      <h2>Responsable del tratamiento</h2>
      <Titular />

      <h2>Para qué usamos tus datos y con qué base legal</h2>
      <ul>
        <li>
          <strong>Responder a tus mensajes.</strong> Si nos escribes, o si quieres destacar tu alojamiento, usamos tu nombre, tu
          correo y lo que nos cuentes para contestarte. El formulario no envía nada a un servidor: prepara un correo que envías
          tú. Base legal: nuestro interés legítimo en responderte o, si pides una propuesta, las gestiones previas a un
          contrato (art. 6.1.f y 6.1.b RGPD).
        </li>
        <li>
          <strong>Mostrar y medir publicidad.</strong> Solo si aceptas las cookies, Google AdSense trata tu dirección IP,
          identificadores de cookies y datos de navegación. Base legal: tu consentimiento (art. 6.1.a RGPD y art. 22.2 LSSI-CE).
        </li>
        <li>
          <strong>Mantener la web segura.</strong> El servidor puede registrar tu IP, la fecha y la página pedida. Base legal:
          nuestro interés legítimo en evitar fallos y abusos (art. 6.1.f RGPD).
        </li>
        <li>
          <strong>Publicar las fichas.</strong> Mostramos datos de contacto profesionales que los propios alojamientos hacen
          públicos. Base legal: nuestro interés legítimo en informar (art. 6.1.f RGPD y art. 19 LOPDGDD).
        </li>
      </ul>
      <p>
        Ahora no usamos herramientas de analítica de visitas. Si añadimos alguna que necesite cookies, te pediremos permiso
        antes. No tomamos decisiones automatizadas sobre ti.
      </p>

      <h2>Publicidad de Google</h2>
      <p>
        Si das tu permiso, proveedores externos, incluido Google, usan cookies para mostrar anuncios basados en tus visitas a
        esta web o a otras. Las cookies de publicidad permiten a Google y a sus socios mostrarte anuncios según esas visitas.
      </p>
      <p>
        Puedes desactivar la publicidad personalizada en la{" "}
        <a href="https://www.google.com/settings/ads" {...externo}>
          configuración de anuncios de Google
        </a>{" "}
        y, para otros proveedores, en{" "}
        <a href="https://www.aboutads.info" {...externo}>
          aboutads.info
        </a>
        . Google explica{" "}
        <a href="https://policies.google.com/technologies/partner-sites?hl=es" {...externo}>
          cómo usa los datos de los sitios que utilizan sus servicios
        </a>
        .
      </p>

      <h2>Quién más recibe datos</h2>
      <p>No vendemos tus datos. Para funcionar, la web se apoya en estos servicios:</p>
      <ul>
        <li>El proveedor que aloja la web y el que gestiona nuestro correo, por cuenta nuestra.</li>
        <li>Unsplash (fotografías) y OpenFreeMap (mapa), que reciben tu IP cuando tu navegador les pide las imágenes.</li>
        <li>Google, solo si aceptas las cookies de publicidad.</li>
      </ul>
      <p>
        Si abres la web de un alojamiento o le escribes por WhatsApp, se aplican sus propias políticas. Algunos proveedores
        pueden tratar datos fuera del Espacio Económico Europeo, con las garantías del RGPD: decisiones de adecuación, como el
        Marco de Privacidad de Datos UE-EE. UU., o cláusulas contractuales tipo.
      </p>

      <h2>Cuánto tiempo los conservamos</h2>
      <p>
        Los mensajes, el tiempo necesario para atenderlos y, después, bloqueados durante los plazos legales de responsabilidad.
        Los registros del servidor, el plazo limitado que aplique el proveedor. La duración de cada cookie está en la{" "}
        <Link href="/cookies">política de cookies</Link>.
      </p>

      <h2>Tus derechos</h2>
      <p>
        Puedes pedir el acceso a tus datos, su rectificación o supresión, la limitación del tratamiento y la portabilidad, y
        oponerte a su uso. Escribe a <a href={`mailto:${legalConfig.email}`}>{legalConfig.email}</a> indicando qué derecho
        quieres ejercer. Es gratis y respondemos en el plazo de un mes. Solo te pediremos que acredites tu identidad si hay
        dudas razonables.
      </p>
      <p>
        Puedes retirar tu consentimiento cuando quieras desde{" "}
        <GestionarCookies className="text-primary underline underline-offset-4 hover:text-bosque" />, sin que afecte a lo
        anterior.
      </p>
      <p>
        Si crees que no hemos tratado bien tus datos, puedes reclamar ante la{" "}
        <a href="https://www.aepd.es" {...externo}>
          Agencia Española de Protección de Datos (aepd.es)
        </a>
        .
      </p>
    </PaginaLegal>
  );
}
