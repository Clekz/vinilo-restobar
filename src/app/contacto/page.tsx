import type { Metadata } from "next";
import Link from "next/link";
import { MapPin, Clock, MessageCircle, Instagram, Navigation } from "lucide-react";
import { VENUE_INFO, buildQuickReserveWhatsAppUrl } from "@/lib/format";

export const metadata: Metadata = {
  title: "Contacto",
  description:
    "Dirección, mapa y horarios de Vinilo Restobar en Manuel Montt 225, Lautaro. Escríbenos directo por WhatsApp o Instagram @vinilo.pub.",
};

export default function ContactoPage() {
  const whatsappUrl = buildQuickReserveWhatsAppUrl();

  const mapEmbedUrl = `https://maps.google.com/maps?q=${encodeURIComponent(
    VENUE_INFO.mapsQuery
  )}&t=&z=16&ie=UTF8&iwloc=&output=embed`;

  const directionsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    VENUE_INFO.mapsQuery
  )}`;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <div className="max-w-2xl">
        <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-magenta sm:text-xs">
          CENTRO DE LAUTARO
        </p>
        <h1 className="mt-2 font-serif text-3xl font-bold text-gold sm:text-5xl">
          Contacto y Ubicación
        </h1>
        <p className="mt-2.5 text-sm leading-relaxed text-cream/90 sm:text-base">
          Ven a pasarlo bien a Manuel Montt 225. Si tienes dudas o quieres
          coordinar un cumpleaños o mesa grande, escríbenos directo.
        </p>
      </div>

      <div className="mt-7 grid grid-cols-1 gap-7 lg:grid-cols-12">
        {/* Info Cards */}
        <div className="space-y-4 lg:col-span-5">
          <div className="editorial-card p-5 sm:p-6">
            <div className="flex items-start gap-3">
              <MapPin
                className="mt-0.5 h-5 w-5 shrink-0 text-gold"
                aria-hidden="true"
              />
              <div>
                <h2 className="font-serif text-lg font-bold text-white">
                  Dirección
                </h2>
                <p className="mt-1 text-sm text-cream">{VENUE_INFO.address}</p>
                <p className="text-xs text-cream-muted">{VENUE_INFO.region}</p>
                <a
                  href={directionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 inline-flex min-h-[44px] items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-gold hover:text-gold-hover"
                >
                  <Navigation className="h-3.5 w-3.5" aria-hidden="true" />
                  Abrir en Google Maps
                </a>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-white/10 bg-charcoal-elevated p-5 sm:p-6">
            <h2 className="flex items-center gap-2 font-serif text-lg font-bold text-gold">
              <Clock className="h-5 w-5" aria-hidden="true" />
              Horarios
            </h2>
            <ul className="mt-3 space-y-2 text-sm">
              {VENUE_INFO.hours.map((item) => (
                <li
                  key={item.days}
                  className="flex items-center justify-between gap-4 border-b border-white/[0.07] pb-2 last:border-none last:pb-0"
                >
                  <span className="font-medium text-white">{item.days}</span>
                  <span className="text-right text-xs text-cream">
                    {item.time}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-xl border border-white/10 bg-charcoal-elevated p-5 sm:p-6 space-y-3">
            <h2 className="font-serif text-lg font-bold text-gold">
              Escríbenos
            </h2>
            <div className="flex flex-col gap-2.5">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-gold w-full"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                RESERVAR POR WHATSAPP
              </a>
              <a
                href={VENUE_INFO.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-magenta-outline w-full"
              >
                <Instagram className="h-4 w-4" aria-hidden="true" />
                INSTAGRAM {VENUE_INFO.instagramHandle}
              </a>
              <Link
                href="/reservas"
                className="inline-flex min-h-[44px] w-full items-center justify-center rounded-lg border border-white/15 text-xs font-bold uppercase tracking-wider text-cream hover:border-gold hover:text-gold"
              >
                Ir al formulario de reservas
              </Link>
            </div>
          </div>
        </div>

        {/* Embedded Google Map */}
        <div className="lg:col-span-7">
          <div className="h-full min-h-[360px] overflow-hidden rounded-2xl border border-gold/45 bg-charcoal-elevated p-1.5 shadow-gold-subtle sm:min-h-[460px]">
            <iframe
              title="Mapa de ubicación de Vinilo Restobar en Manuel Montt 225, Lautaro"
              src={mapEmbedUrl}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="h-full min-h-[348px] w-full rounded-xl border-0 grayscale-[20%] contrast-[1.05] sm:min-h-[448px]"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
