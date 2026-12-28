"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Heart } from "lucide-react";
import { PromoteHotelModal } from "@/components/PromoteHotelModal";
import { Button } from "@/components/ui/button";
import { ESTADO_INICIAL } from "@/lib/filters";
import { SITE_NAME } from "@/lib/site";
import { useEscapadas } from "@/store/useEscapadas";

export function Header() {
  const total = useEscapadas((s) => s.favoritos.length);
  const enInicio = usePathname() === "/";
  const activo = useEscapadas((s) => s.soloFavoritos);

  return (
    <header className="border-b bg-card">
      <div className="mx-auto flex h-16 max-w-[1600px] items-center gap-2 px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          translate="no"
          onClick={() => useEscapadas.setState({ ...ESTADO_INICIAL, soloFavoritos: false })}
          className="mr-auto rounded-md font-serif text-xl leading-none sm:text-2xl"
        >
          {SITE_NAME}
        </Link>
        <PromoteHotelModal>
          <Button variant="ghost" className="hidden h-10 px-3 md:inline-flex">
            Destaca tu alojamiento
          </Button>
        </PromoteHotelModal>
        {enInicio && (
          <Button
            variant="outline"
            aria-pressed={activo}
            onClick={() => useEscapadas.setState({ soloFavoritos: !activo })}
            className="h-10 rounded-full px-3.5 aria-pressed:border-primary aria-pressed:bg-accent aria-pressed:text-primary"
          >
            <Heart aria-hidden className={activo ? "fill-current" : undefined} />
            <span className="max-sm:sr-only">Favoritos</span>
            <span className="tabular-nums">{total}</span>
          </Button>
        )}
      </div>
    </header>
  );
}
