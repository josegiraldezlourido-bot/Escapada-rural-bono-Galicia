"use client";

import { useState } from "react";
import Link from "next/link";
import { Dialog, Slot } from "radix-ui";
import { ResponsiveDialog } from "@/components/ResponsiveDialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { CONTACT_EMAIL } from "@/lib/site";

const CAMPOS = [
  { name: "alojamiento", label: "Nombre del alojamiento", type: "text", autoComplete: "organization" },
  { name: "contacto", label: "Tu nombre", type: "text", autoComplete: "name" },
  { name: "email", label: "Email", type: "email", autoComplete: "email" },
] as const;

/** Envuelve el botón que lo abre. Sin servidor: prepara un correo en el programa del usuario. */
export function PromoteHotelModal({ children }: { children: React.ReactElement }) {
  const [open, setOpen] = useState(false);
  const [enviado, setEnviado] = useState(false);

  const enviar = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const d = new FormData(e.currentTarget);
    const cuerpo = `Alojamiento: ${d.get("alojamiento")}\nContacto: ${d.get("contacto")}\nEmail: ${d.get("email")}\n\n${d.get("mensaje")}`;
    const asunto = `Destacar ${d.get("alojamiento")}`;
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(asunto)}&body=${encodeURIComponent(cuerpo)}`;
    setEnviado(true);
  };

  return (
    <>
      <Slot.Root
        onClick={() => {
          setEnviado(false);
          setOpen(true);
        }}
      >
        {children}
      </Slot.Root>
      <ResponsiveDialog
        open={open}
        onOpenChange={setOpen}
        className="max-w-lg"
      >
        <form onSubmit={enviar} className="overflow-y-auto overscroll-contain px-5 pt-3 pb-8 md:p-8">
          <Dialog.Title className="pr-12 font-serif text-3xl leading-tight">Destaca tu alojamiento</Dialog.Title>
          <Dialog.Description className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Si aceptas el Bono Turismo, cuéntanos cómo es tu alojamiento y te explicamos cómo aparecer entre los destacados.
          </Dialog.Description>
          <div className="mt-6 grid gap-4">
            {CAMPOS.map(({ label, ...campo }) => (
              <div key={campo.name} className="grid gap-1.5">
                <Label htmlFor={campo.name}>{label}</Label>
                <Input id={campo.name} required spellCheck={campo.type !== "email"} className="h-11 text-base sm:text-sm" {...campo} />
              </div>
            ))}
            <div className="grid gap-1.5">
              <Label htmlFor="mensaje">Mensaje (opcional)</Label>
              <Textarea id="mensaje" name="mensaje" rows={3} placeholder="Dónde está, cuántas habitaciones tiene, tu web…" className="text-base sm:text-sm" />
            </div>
            <p className="text-[13px] leading-relaxed text-muted-foreground">
              Usaremos tus datos solo para responderte. Más información en la{" "}
              <Link href="/privacidad" target="_blank" className="text-foreground underline underline-offset-4 hover:text-primary">
                política de privacidad
              </Link>
              .
            </p>
            <Button type="submit" className="h-12 rounded-xl text-base font-semibold hover:bg-bosque">
              Preparar correo
            </Button>
            <p aria-live="polite" className="min-h-5 text-[13px] text-muted-foreground">
              {enviado && `Revisa el correo que se ha abierto y pulsa enviar. Si no se abre, escribe a ${CONTACT_EMAIL}.`}
            </p>
          </div>
        </form>
      </ResponsiveDialog>
    </>
  );
}
