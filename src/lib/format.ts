import type { MenuCategory, ReservationStatus } from "@prisma/client";

export const VENUE_INFO = {
  name: "Vinilo Restobar",
  brandUpper: "VINILO RESTOBAR",
  shortName: "Vinilo",
  address: "Manuel Montt 225, Lautaro",
  city: "Lautaro, CL",
  region: "Región de La Araucanía, Chile",
  instagramHandle: "@vinilo.pub",
  instagramUrl: "https://www.instagram.com/vinilo.pub/",
  facebookUrl: "https://www.facebook.com/vinilo.pub",
  whatsappNumber: process.env.NEXT_PUBLIC_WHATSAPP_PHONE || "56987654321",
  mapsQuery: "Manuel Montt 225, Lautaro, Araucanía, Chile",
  hours: [
    { days: "Miércoles y Jueves", time: "19:30 – 01:30 hrs" },
    { days: "Viernes", time: "19:30 – 03:30 hrs" },
    { days: "Sábado", time: "19:30 – 04:00 hrs" },
    { days: "Domingo a Martes", time: "Cerrado (eventos privados)" },
  ],
} as const;

export const MENU_CATEGORY_LABELS: Record<MenuCategory, string> = {
  TRAGOS_DE_AUTOR: "Tragos y Cócteles",
  CERVEZAS: "Cervezas",
  TABLAS: "Tablas",
  COMIDA: "Comida",
};

export const MENU_CATEGORY_ORDER: MenuCategory[] = [
  "TRAGOS_DE_AUTOR",
  "CERVEZAS",
  "TABLAS",
  "COMIDA",
];

export const RESERVATION_STATUS_LABELS: Record<ReservationStatus, string> = {
  PENDING: "Pendiente",
  CONFIRMED: "Confirmada",
  CANCELLED: "Cancelada",
};

export function formatCLP(amount: number): string {
  return new Intl.NumberFormat("es-CL", {
    style: "currency",
    currency: "CLP",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDateTimeCL(input: Date | string): string {
  const date = typeof input === "string" ? new Date(input) : input;
  return new Intl.DateTimeFormat("es-CL", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "America/Santiago",
  }).format(date);
}

export function buildWhatsAppUrl(message: string): string {
  const cleanPhone = VENUE_INFO.whatsappNumber.replace(/\D/g, "");
  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
}

export function buildQuickReserveWhatsAppUrl(eventLabel?: string): string {
  const message = eventLabel
    ? `Hola, quiero reservar una mesa en Vinilo para ${eventLabel}.`
    : "Hola, quiero reservar una mesa en Vinilo.";
  return buildWhatsAppUrl(message);
}
