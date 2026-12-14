import type { Metadata } from "next";
import Link from "next/link";
import { Calendar, Instagram, MessageCircle } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { VENUE_INFO, buildQuickReserveWhatsAppUrl } from "@/lib/format";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Eventos",
  description:
    "Revisa todos los eventos de esta semana en Vinilo Restobar, Lautaro: bingos, karaoke, bandas tributo, DJ y fiestas. Reserva fácil por WhatsApp.",
};

export default async function EventosPage() {
  const events = await prisma.event.findMany({
    where: { active: true },
    orderBy: [{ isFeatured: "desc" }, { sortOrder: "asc" }, { createdAt: "desc" }],
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      {/* Header */}
      <div className="max-w-2xl">
        <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-magenta sm:text-xs">
          PROGRAMACIÓN • MANUEL MONTT 225, LAUTARO
        </p>
        <h1 className="mt-2 font-serif text-3xl font-bold text-gold sm:text-5xl">
          Esta semana en Vinilo
        </h1>
        <p className="mt-2.5 text-sm leading-relaxed text-cream/90 sm:text-base">
          Bingos, karaoke, bandas en vivo y fiestas temáticas en un solo lugar.
          Elige el día que quieras venir y reserva tu mesa directo por WhatsApp.
        </p>
      </div>

      {/* Unified Events Grid */}
      {events.length === 0 ? (
        <div className="mt-8 rounded-xl border border-burgundy-border bg-burgundy/40 p-8 text-center">
          <p className="font-serif text-lg text-gold">
            Pronto publicaremos los próximos eventos
          </p>
          <p className="mt-1 text-sm text-cream/85">
            Síguenos en {VENUE_INFO.instagramHandle} para enterarte primero.
          </p>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 lg:gap-5">
          {events.map((event) => {
            const waHref = buildQuickReserveWhatsAppUrl(
              `${event.title} (${event.schedule})`
            );
            return (
              <article
                key={event.id}
                className="editorial-card flex flex-col justify-between p-5 sm:p-6"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex rounded-md border border-magenta/45 bg-magenta/20 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.1em] text-magenta-soft">
                      {event.category}
                    </span>
                    {event.isFeatured && (
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-gold">
                        Esta semana
                      </span>
                    )}
                  </div>

                  <h2 className="mt-3 font-serif text-xl font-bold uppercase tracking-wide text-white">
                    {event.title}
                  </h2>

                  <p className="mt-1.5 flex items-center gap-1.5 text-sm font-semibold text-gold">
                    <Calendar className="h-4 w-4 shrink-0" aria-hidden="true" />
                    {event.schedule}
                  </p>

                  <p className="mt-2.5 text-sm leading-relaxed text-cream/90">
                    {event.description}
                  </p>
                </div>

                <div className="mt-5 flex flex-col gap-2">
                  <a
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-gold w-full"
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    <span>Reservar por WhatsApp</span>
                  </a>
                  <Link
                    href={`/reservas?evento=${encodeURIComponent(event.id)}`}
                    className="inline-flex min-h-[40px] items-center justify-center text-xs font-medium text-cream-muted transition-colors hover:text-gold"
                  >
                    O reservar con formulario web
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Instagram Shortcut */}
      <div className="mt-10 flex flex-col items-start justify-between gap-4 rounded-xl border border-gold/25 bg-charcoal-elevated p-5 sm:flex-row sm:items-center sm:p-6">
        <div>
          <p className="font-serif text-lg font-bold text-gold">
            Mira las novedades en Instagram
          </p>
          <p className="mt-1 text-sm text-cream/85">
            Subimos los flyers, premios y fotos de cada noche en{" "}
            {VENUE_INFO.instagramHandle}.
          </p>
        </div>
        <a
          href={VENUE_INFO.instagramUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-magenta-outline shrink-0"
        >
          <Instagram className="h-4 w-4" aria-hidden="true" />
          IR A @VINILO.PUB
        </a>
      </div>
    </div>
  );
}
