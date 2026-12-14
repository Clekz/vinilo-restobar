import type { Metadata } from "next";
import { MapPin, Clock, MessageCircle } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { ReservationForm } from "@/components/reservations/ReservationForm";
import { VENUE_INFO, buildQuickReserveWhatsAppUrl } from "@/lib/format";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Reservas",
  description:
    "Reserva tu mesa en Vinilo Restobar (Manuel Montt 225, Lautaro) por WhatsApp o con nuestro formulario rápido.",
};

interface ReservasPageProps {
  searchParams: Promise<{ evento?: string }>;
}

export default async function ReservasPage({ searchParams }: ReservasPageProps) {
  const params = await searchParams;
  const events = await prisma.event.findMany({
    where: { active: true },
    orderBy: [{ isFeatured: "desc" }, { sortOrder: "asc" }],
    select: { id: true, title: true, schedule: true },
  });

  const defaultEventId =
    params.evento && events.some((e) => e.id === params.evento)
      ? params.evento
      : "";

  const directWaUrl = buildQuickReserveWhatsAppUrl();

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <div className="max-w-2xl">
        <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-magenta sm:text-xs">
          MANUEL MONTT 225 • LAUTARO
        </p>
        <h1 className="mt-2 font-serif text-3xl font-bold text-gold sm:text-5xl">
          Reserva tu Mesa
        </h1>
        <p className="mt-2.5 text-sm leading-relaxed text-cream/90 sm:text-base">
          Puedes reservar directo por WhatsApp en un toque o llenar el
          formulario rápido aquí abajo.
        </p>
      </div>

      {/* Fast-Track Direct WhatsApp Banner */}
      <div className="mt-6 flex flex-col items-start justify-between gap-4 rounded-2xl border border-gold/45 bg-burgundy/65 p-5 sm:flex-row sm:items-center sm:p-6">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-magenta-soft">
            LA FORMA MÁS RÁPIDA
          </p>
          <p className="mt-1 font-serif text-xl font-bold text-white">
            ¿Prefieres reservar al tiro por WhatsApp?
          </p>
          <p className="mt-0.5 text-sm text-cream/90">
            Te abre el chat listo para pedir tu mesa sin llenar formularios.
          </p>
        </div>
        <a
          href={directWaUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-gold w-full shrink-0 sm:w-auto"
        >
          <MessageCircle className="h-4 w-4" aria-hidden="true" />
          RESERVAR POR WHATSAPP
        </a>
      </div>

      <div className="mt-7 grid grid-cols-1 gap-7 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <ReservationForm events={events} defaultEventId={defaultEventId} />
        </div>

        <aside className="space-y-4 lg:col-span-5">
          <div className="rounded-xl border border-white/10 bg-charcoal-elevated p-5 space-y-4">
            <div className="flex items-start gap-3">
              <MapPin
                className="mt-0.5 h-5 w-5 shrink-0 text-gold"
                aria-hidden="true"
              />
              <div>
                <h2 className="text-sm font-bold text-white">Dónde estamos</h2>
                <p className="text-sm text-cream/85">
                  {VENUE_INFO.address}, {VENUE_INFO.region}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 border-t border-white/10 pt-4">
              <Clock
                className="mt-0.5 h-5 w-5 shrink-0 text-gold"
                aria-hidden="true"
              />
              <div>
                <h2 className="text-sm font-bold text-white">Horarios</h2>
                <ul className="mt-1.5 space-y-1 text-xs text-cream/85">
                  {VENUE_INFO.hours.map((h) => (
                    <li key={h.days}>
                      <span className="font-semibold text-white">
                        {h.days}:
                      </span>{" "}
                      {h.time}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <p className="border-t border-white/10 pt-3 text-xs text-cream-muted">
              Guardamos tu mesa hasta 20 minutos después de la hora reservada.
              Ingreso solo para mayores de 18 años.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
