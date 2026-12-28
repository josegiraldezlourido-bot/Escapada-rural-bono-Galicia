"use client";

import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PROVINCIAS, type Provincia, type Zona } from "@/data/galiciaHotels";
import { zonasDe } from "@/lib/filters";
import { cn } from "@/lib/utils";
import { setProvincia, useEscapadas } from "@/store/useEscapadas";

const TODAS = "todas";

type FiltroProps<T extends string> = {
  label: string;
  todas: string;
  valor: T | null;
  opciones: readonly T[];
  onChange: (v: T | null) => void;
};

function Filtro<T extends string>({ label, todas, valor, opciones, onChange }: FiltroProps<T>) {
  return (
    <Select value={valor ?? TODAS} onValueChange={(v) => onChange(v === TODAS ? null : (v as T))}>
      <SelectTrigger aria-label={label} className="h-11! w-full rounded-xl border-border bg-card px-3.5 font-medium hover:border-input">
        <SelectValue />
      </SelectTrigger>
      <SelectContent position="popper" className="rounded-xl p-1">
        {[TODAS, ...opciones].map((o) => (
          <SelectItem key={o} value={o} className="py-2 pl-2.5">
            {o === TODAS ? todas : o}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

export function SearchFilters({ className }: { className?: string }) {
  const q = useEscapadas((s) => s.q);
  const provincia = useEscapadas((s) => s.provincia);
  const zona = useEscapadas((s) => s.zona);

  return (
    <div className={cn("grid grid-cols-2 gap-2 sm:grid-cols-[1.3fr_1fr_1.2fr]", className)}>
      <div className="relative max-sm:col-span-2">
        <Search aria-hidden className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          type="search"
          name="q"
          autoComplete="off"
          aria-label="Buscar por nombre, pueblo o comarca"
          placeholder="Pueblo, comarca o nombre…"
          value={q}
          onChange={(e) => useEscapadas.setState({ q: e.target.value })}
          className="h-11 rounded-xl border-border bg-card pl-10 text-base hover:border-input sm:text-sm"
        />
      </div>
      <Filtro<Provincia> label="Provincia" todas="Toda Galicia" valor={provincia} opciones={PROVINCIAS} onChange={setProvincia} />
      <Filtro<Zona> label="Comarca o zona" todas="Todas las zonas" valor={zona} opciones={zonasDe(provincia)} onChange={(z) => useEscapadas.setState({ zona: z })} />
    </div>
  );
}
