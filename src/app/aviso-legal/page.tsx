import type { Metadata } from "next";
import Link from "next/link";
import { PaginaLegal, Titular } from "@/components/PaginaLegal";
import { datosPendientes, legalConfig } from "@/data/legalConfig";
import { BONO_OFICIAL_URL } from "@/lib/site";

if (datosPendientes.length) console.warn(`Aviso legal incompleto. Rellena en src/data/legalConfig.ts: ${datosPendientes.join(", ")}`);

export const metadata: Metadata = {
  title: `Aviso legal | ${legalConfig.siteName}`,
  description: `Titular, condiciones de uso y responsabilidad de ${legalConfig.siteName}.`,
};

export default function AvisoLegal() {
  return (
    <PaginaLegal titulo="Aviso legal">
      <h2>Quién está detrás de esta web</h2>
      <p>
        En cumplimiento del artículo 10 de la Ley 34/2002, de servicios de la sociedad de la información y de comercio
        electrónico (LSSI-CE), estos son los datos del titular de {legalConfig.siteName}:
      </p>
      <Titular />

      <h2>Qué es esta web</h2>
      <p>
        {legalConfig.siteName} es un directorio independiente e informativo de alojamientos que han figurado como adheridos al
        Bono Turismo de la Xunta de Galicia. Ayuda a compararlos y a calcular cuánto se paga con el bono.
      </p>
      <p>
        No es una web oficial. No tiene afiliación, patrocinio ni relación con la Xunta de Galicia, y no gestiona bonos,
        reservas ni pagos. La información oficial está en{" "}
        <a href={BONO_OFICIAL_URL} target="_blank" rel="noopener noreferrer">
          bonoturismo.gal
        </a>
        .
      </p>

      <h2>Precios, disponibilidad y adhesión al bono</h2>
      <p>
        Los precios proceden de fuentes externas o son tarifas de referencia. Cada ficha indica su fecha y, cuando existe, su
        fuente. Pueden haber cambiado, igual que la disponibilidad, los servicios o la adhesión del alojamiento al bono. El
        resultado de la calculadora es una estimación y no constituye una oferta.
      </p>
      <p>
        Antes de reservar, confirma con el alojamiento el precio final y que acepta el bono. La reserva es un contrato entre tú
        y el alojamiento, en el que esta web no interviene.
      </p>

      <h2>Responsabilidad</h2>
      <p>
        Procuramos que la información sea correcta y corregimos los errores que nos comunicas. En la medida en que la ley lo
        permite, el titular no responde de los daños que se deriven de datos de terceros desactualizados, de interrupciones del
        servicio ni del contenido de las webs enlazadas, que no controla. Nada de lo anterior limita los derechos que la ley
        reconoce a los consumidores.
      </p>

      <h2>Propiedad intelectual</h2>
      <p>
        El diseño, los textos y el código de esta web pertenecen a su titular o se usan con licencia. No pueden reproducirse con
        fines comerciales sin permiso. Los nombres y marcas de los alojamientos y del Bono Turismo son de sus propietarios y
        se citan solo para identificarlos.
      </p>
      <p>
        Las fotografías son ilustrativas, proceden de Unsplash y no muestran los alojamientos. El mapa usa OpenFreeMap,
        OpenMapTiles y datos de los colaboradores de OpenStreetMap.
      </p>

      <h2>Publicidad</h2>
      <p>
        La web puede mostrar anuncios, identificados siempre con la palabra «Publicidad». El anunciante es el responsable de su
        contenido.
      </p>

      <h2>Si gestionas un alojamiento</h2>
      <p>
        Puedes pedir que corrijamos o retiremos tu ficha escribiendo a{" "}
        <a href={`mailto:${legalConfig.email}`}>{legalConfig.email}</a>.
      </p>

      <h2>Ley aplicable</h2>
      <p>
        Se aplica la legislación española. Si eres consumidor, puedes acudir a los juzgados de tu domicilio. El tratamiento de
        datos se explica en la <Link href="/privacidad">política de privacidad</Link> y el uso de cookies, en la{" "}
        <Link href="/cookies">política de cookies</Link>.
      </p>
    </PaginaLegal>
  );
}
