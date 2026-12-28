"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { decidir, useConsentimiento } from "@/lib/consentimiento";

const abrir = () => useConsentimiento.setState({ abierto: true });

export function CookieBanner() {
  const { decision, abierto } = useConsentimiento();

  useEffect(() => {
    void (async () => {
      // `persist` no existe si el navegador bloquea el almacenamiento.
      await useConsentimiento.persist?.rehydrate();
      if (!useConsentimiento.getState().decision) abrir();
    })();
  }, []);

  if (!abierto) return null;
  return (
    <section
      aria-label="Aviso de cookies"
      tabIndex={-1}
      // Solo recibe el foco cuando se reabre a propósito, no al entrar en la web.
      ref={(el) => {
        if (decision) el?.focus();
      }}
      className="fixed inset-x-4 bottom-[calc(1rem+env(safe-area-inset-bottom))] z-45 rounded-2xl border bg-card p-5 shadow-[0_12px_40px_-12px_rgb(15_23_42/0.35)] outline-none animate-in fade-in slide-in-from-bottom-4 motion-reduce:animate-none sm:right-auto sm:left-6 sm:max-w-md"
    >
      <h2 className="font-serif text-2xl leading-tight">Tú decides las cookies</h2>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
        Guardamos en tu navegador lo necesario para que la web funcione, como tus favoritos. Con tu permiso, Google usará
        además cookies para mostrar y medir publicidad.{" "}
        <Link href="/cookies" className="text-foreground underline underline-offset-4 hover:text-primary">
          Política de cookies
        </Link>
      </p>
      {decision && <p className="mt-2 text-sm font-medium">Ahora las tienes {decision}.</p>}
      <div className="mt-4 grid grid-cols-2 gap-3">
        <Button onClick={() => decidir("rechazadas")} className="h-11 rounded-xl hover:bg-bosque">
          Rechazar
        </Button>
        <Button onClick={() => decidir("aceptadas")} className="h-11 rounded-xl hover:bg-bosque">
          Aceptar
        </Button>
      </div>
    </section>
  );
}

export function GestionarCookies({ className }: { className?: string }) {
  return (
    <button type="button" onClick={abrir} className={className}>
      Gestionar cookies
    </button>
  );
}
