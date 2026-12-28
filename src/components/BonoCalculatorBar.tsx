"use client";

import { useId } from "react";
import { motion } from "framer-motion";
import { CircleHelp } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { BONOS, NOCHES, formatEuro, nochesTexto } from "@/lib/bono";
import { BONO_OFICIAL_URL } from "@/lib/site";
import { cn } from "@/lib/utils";
import { useEscapadas } from "@/store/useEscapadas";

type SegmentoProps<T extends number> = {
  label: string;
  opciones: readonly T[];
  valor: T;
  onChange: (v: T) => void;
  texto: (v: T) => string;
  textoAccesible?: (v: T) => string;
  compacto: boolean;
};

function Segmento<T extends number>({ label, opciones, valor, onChange, texto, textoAccesible = texto, compacto }: SegmentoProps<T>) {
  const id = useId();
  return (
    <div>
      <p id={id} className="mb-1.5 px-1 text-xs font-medium text-white/80">{label}</p>
      <ToggleGroup
        type="single"
        spacing={0}
        aria-labelledby={id}
        value={String(valor)}
        // Radix envía "" al pulsar la opción activa: siempre debe quedar una elegida.
        onValueChange={(v) => v && onChange(Number(v) as T)}
        className="w-full rounded-full bg-black/20 p-0.5"
      >
        {opciones.map((o) => (
          <ToggleGroupItem
            key={o}
            value={String(o)}
            aria-label={textoAccesible(o)}
            className={cn(
              "relative h-9 min-w-7.5 flex-auto rounded-full! bg-transparent! px-1! text-xs font-semibold whitespace-nowrap text-white tabular-nums transition-colors hover:text-white focus-visible:ring-2 focus-visible:ring-white data-[state=on]:text-atlantico",
              !compacto && "sm:min-w-9 sm:px-3.5! sm:text-sm",
            )}
          >
            {o === valor && (
              <motion.span
                layoutId={id}
                transition={{ type: "spring", bounce: 0.15, duration: 0.4 }}
                className="absolute inset-0 rounded-full bg-white"
              />
            )}
            <span className="relative">{texto(o)}</span>
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </div>
  );
}

/** Tique con el saldo del bono y las noches. Todos los precios de la página dependen de él. */
export function BonoCalculatorBar({ compacto = false }: { compacto?: boolean }) {
  const bono = useEscapadas((s) => s.bono);
  const noches = useEscapadas((s) => s.noches);

  return (
    <div
      role="group"
      aria-label="Calculadora del bono"
      className={cn("relative flex w-full items-stretch rounded-2xl bg-atlantico text-white", !compacto && "sm:w-fit")}
    >
      <div className={cn("flex-auto px-2 py-2.5", !compacto && "sm:px-4")}>
        <Segmento
          compacto={compacto}
          label="Saldo de tu bono"
          opciones={BONOS}
          valor={bono}
          onChange={(v) => useEscapadas.setState({ bono: v })}
          texto={(v) => (v ? formatEuro(v) : "Sin bono")}
        />
      </div>
      <div aria-hidden className="relative w-px shrink-0">
        <span className="absolute inset-y-2 left-0 border-l border-dashed border-white/45" />
        <span className="absolute -top-1.5 -left-1.5 size-3 rounded-full bg-background" />
        <span className="absolute -bottom-1.5 -left-1.5 size-3 rounded-full bg-background" />
      </div>
      <div className={cn("px-2 py-2.5", !compacto && "sm:px-4")}>
        <Segmento
          compacto={compacto}
          label="Noches"
          opciones={NOCHES}
          valor={noches}
          onChange={(v) => useEscapadas.setState({ noches: v })}
          texto={String}
          textoAccesible={nochesTexto}
        />
      </div>
    </div>
  );
}

export function ComoSeCalcula() {
  return (
    <Popover>
      <PopoverTrigger className="ml-1 inline-flex items-center gap-1 rounded-md font-medium text-primary underline underline-offset-4 hover:text-bosque">
        <CircleHelp aria-hidden className="size-3.5" />
        Cómo se calcula
      </PopoverTrigger>
      <PopoverContent align="start" className="w-80 gap-3 rounded-xl p-4 leading-relaxed">
        <p>Sumamos las noches y restamos el saldo de tu bono. El resultado es lo que pagas en el alojamiento, y nunca baja de {formatEuro(0)}.</p>
        <p>
          Una parte del bono la pones tú al descargarlo. En la convocatoria de 2025, de cada bono de {formatEuro(150)} el
          viajero pagaba {formatEuro(90)} y la Xunta {formatEuro(60)}.
        </p>
        <a href={BONO_OFICIAL_URL} target="_blank" rel="noopener noreferrer" className="font-medium text-primary underline underline-offset-4">
          Condiciones en bonoturismo.gal
        </a>
      </PopoverContent>
    </Popover>
  );
}
