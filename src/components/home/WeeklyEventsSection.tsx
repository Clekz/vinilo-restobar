import Link from "next/link";
import { ArrowRight, MessageCircle } from "lucide-react";
import type { Event } from "@prisma/client";
import { buildQuickReserveWhatsAppUrl } from "@/lib/format";

interface WeeklyEventsSectionProps {
  events: Event[];
}

export function WeeklyEventsSection({ events }: WeeklyEventsSectionProps) {
  return (
    <section
      id="eventos-semana"
      aria-labelledby="weekly-events-heading"
      className="mx-auto max-w-7xl px-4 pb-12 pt-2 sm:px-6 lg:px-8"
    >
      {/* Header */}
      <div className="border-b border-white/15 pb-3">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="relative">
            <h2 id="weekly-events-heading" className="section-heading">
              ESTA SEMANA EN VINILO
            </h2>
            <span
              className="absolute -bottom-[13px] left-0 h-[2px] w-44 bg-magenta"
              aria-hidden="true"
            />
          </div>
          <Link
            href="/eventos"
            className="inline-flex min-h-[44px] items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.08em] text-cream transition-colors hover:text-gold"
          >
            Ver todos los eventos
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>

      {/* Cards — Direct & Easy to Scan */}
      {events.length === 0 ? (
        <div className="mt-6 rounded-xl border border-burgundy-border bg-burgundy/40 p-6 text-center">
          <p className="font-serif text-lg text-gold">
            Pronto anunciamos los eventos de la semana
          </p>
          <p className="mt-1 text-sm text-cream/85">
            Escríbenos por WhatsApp o síguenos en @vinilo.pub.
          </p>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3 md:gap-5">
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
                  <span className="inline-flex rounded-md border border-magenta/45 bg-magenta/20 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.1em] text-magenta-soft">
                    {event.category}
                  </span>
                  <h3 className="mt-3 font-serif text-lg font-bold uppercase tracking-[0.03em] text-white sm:text-xl">
                    {event.title}
                  </h3>
                  <p className="mt-1 text-sm font-semibold text-gold">
                    {event.schedule}
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-cream/90">
                    {event.description}
                  </p>
                </div>

                <div className="mt-5 pt-1">
                  <a
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-gold w-full"
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    <span>Reservar Mesa</span>
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
