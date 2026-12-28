import Link from "next/link";
import { GestionarCookies } from "@/components/CookieBanner";
import { PromoteHotelModal } from "@/components/PromoteHotelModal";
import { BONO_OFICIAL_URL } from "@/lib/site";

const LEGALES = [
  ["/aviso-legal", "Aviso legal"],
  ["/privacidad", "Privacidad"],
  ["/cookies", "Cookies"],
];
const enlace = "inline-block py-1 underline-offset-4 hover:text-primary hover:underline";

export function Footer() {
  return (
    <footer className="mt-16 border-t bg-card">
      <div className="mx-auto grid max-w-[1600px] gap-6 px-4 py-10 text-sm leading-relaxed text-muted-foreground sm:px-6 md:grid-cols-[1fr_auto] md:gap-16 lg:px-8">
        <div className="max-w-[72ch] space-y-3">
          <p>
            Esta es una guía independiente para facilitar la búsqueda de alojamientos adheridos al Bono Turismo de la
            Xunta de Galicia. No tiene relación con la Xunta ni gestiona bonos o reservas. Confirma siempre con el
            alojamiento que acepta el bono, y consulta las condiciones en{" "}
            <a href={BONO_OFICIAL_URL} target="_blank" rel="noopener noreferrer" className="text-foreground underline underline-offset-4 hover:text-primary">
              bonoturismo.gal
            </a>
            .
          </p>
          <p>
            Los alojamientos han figurado como adheridos en alguna edición del bono. Cada ficha indica
            la fecha y la fuente de su precio. Valoraciones consultadas en diciembre de 2026. Las fotos son ilustrativas y no muestran los establecimientos.
          </p>
        </div>
        <PromoteHotelModal>
          <button className="self-start rounded-md text-left font-medium text-primary underline underline-offset-4 hover:text-bosque">
            ¿Tienes un alojamiento? Destácalo aquí
          </button>
        </PromoteHotelModal>
        <nav aria-label="Información legal" className="md:col-span-2">
          <ul className="flex flex-wrap gap-x-6 gap-y-1 border-t pt-5">
            {LEGALES.map(([href, texto]) => (
              <li key={href}>
                <Link href={href} className={enlace}>
                  {texto}
                </Link>
              </li>
            ))}
            <li>
              <GestionarCookies className={enlace} />
            </li>
          </ul>
        </nav>
      </div>
    </footer>
  );
}
