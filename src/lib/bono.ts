import type { Hotel } from "../data/galiciaHotels.ts";

export const BONOS = [0, 100, 150, 250] as const;
export type Bono = (typeof BONOS)[number];

export const NOCHES = [1, 2, 3] as const;
export type Noches = (typeof NOCHES)[number];

export function calcularPrecio(pricePerNight: number, noches: number, bono: number) {
  const total = pricePerNight * noches;
  const aplicado = Math.min(bono, total);
  return { total, aplicado, final: total - aplicado, sobrante: bono - aplicado };
}

const euro = new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });
export const formatEuro = (n: number) => euro.format(n);

const decimal = new Intl.NumberFormat("es-ES", { minimumFractionDigits: 1 });
export const formatRating = (n: number) => decimal.format(n);

export const nochesTexto = (n: number) => (n === 1 ? "1 noche" : `${n} noches`);

export const mensajeReserva = (name: string, noches: number) =>
  `Hola, he visto ${name} en vuestro escaparate del Bono Turismo Galicia y me gustaría consultar disponibilidad para ${nochesTexto(noches)} usando el bono.`;

export const whatsappUrl = (hotel: Pick<Hotel, "name" | "whatsapp">, noches: number) =>
  `https://wa.me/${hotel.whatsapp ?? ""}?text=${encodeURIComponent(mensajeReserva(hotel.name, noches))}`;
