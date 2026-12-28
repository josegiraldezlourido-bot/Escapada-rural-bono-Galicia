import { Skeleton } from "@/components/ui/skeleton";

const PINES = ["top-1/4 left-1/3", "top-1/3 left-2/3", "top-1/2 left-1/4", "top-3/5 left-1/2", "top-3/4 left-3/4"];

export function MapaSkeleton() {
  return (
    <div role="status" className="relative size-full bg-accent">
      <span className="sr-only">Cargando mapa…</span>
      {PINES.map((p) => (
        <Skeleton key={p} className={`absolute h-7 w-14 rounded-full bg-card ${p}`} />
      ))}
    </div>
  );
}
