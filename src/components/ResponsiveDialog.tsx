"use client";

import { useRef } from "react";
import { AnimatePresence, motion, useDragControls } from "framer-motion";
import { X } from "lucide-react";
import { Dialog } from "radix-ui";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { cn } from "@/lib/utils";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  className?: string;
  children: React.ReactNode;
};

/** El contenido debe incluir <Dialog.Title> y <Dialog.Description>. Modal centrado en escritorio; en móvil, panel inferior que se cierra arrastrando el tirador. */
export function ResponsiveDialog({ open, onOpenChange, className, children }: Props) {
  const escritorio = useMediaQuery("(min-width: 768px)");
  const arrastre = useDragControls();
  const foco = useRef<HTMLElement | null>(null);
  const oculto = escritorio ? { opacity: 0, y: 16, scale: 0.98 } : { y: "100%" };

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <AnimatePresence>
        {open && (
          <Dialog.Portal key="dialogo" forceMount>
            <Dialog.Overlay asChild forceMount>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="fixed inset-0 z-50 bg-foreground/45"
              />
            </Dialog.Overlay>
            <div className="pointer-events-none fixed inset-0 z-50 flex items-end justify-center md:items-center md:p-6">
              <Dialog.Content
                asChild
                forceMount
                onOpenAutoFocus={() => (foco.current = document.activeElement as HTMLElement)}
                onCloseAutoFocus={(e) => {
                  e.preventDefault();
                  foco.current?.focus({ preventScroll: true });
                }}
              >
                <motion.div
                  initial={oculto}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={oculto}
                  transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                  drag={escritorio ? false : "y"}
                  dragControls={arrastre}
                  dragListener={false}
                  dragConstraints={{ top: 0, bottom: 0 }}
                  dragElastic={{ top: 0, bottom: 0.8 }}
                  onDragEnd={(_, { offset, velocity }) => {
                    if (offset.y > 120 || velocity.y > 600) onOpenChange(false);
                  }}
                  className={cn(
                    "pointer-events-auto relative flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-3xl bg-card shadow-[0_24px_60px_-20px_rgb(15_23_42/0.45)] outline-none md:rounded-3xl",
                    className,
                  )}
                >
                  <div
                    aria-hidden
                    onPointerDown={(e) => arrastre.start(e)}
                    className="flex h-13 shrink-0 cursor-grab touch-none items-center justify-center md:hidden"
                  >
                    <span className="h-1 w-10 rounded-full bg-input" />
                  </div>
                  {children}
                  <Dialog.Close
                    aria-label="Cerrar"
                    className="absolute top-1.5 right-3 z-20 grid size-10 place-items-center rounded-full border bg-card transition-colors hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none md:top-3"
                  >
                    <X aria-hidden className="size-5" />
                  </Dialog.Close>
                </motion.div>
              </Dialog.Content>
            </div>
          </Dialog.Portal>
        )}
      </AnimatePresence>
    </Dialog.Root>
  );
}
