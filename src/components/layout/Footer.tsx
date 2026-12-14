import Link from "next/link";
import { MapPin, Clock, Lock } from "lucide-react";
import { BrandLogo } from "@/components/layout/BrandLogo";
import { VENUE_INFO, buildQuickReserveWhatsAppUrl } from "@/lib/format";

export function Footer() {
  const whatsappLink = buildQuickReserveWhatsAppUrl();

  return (
    <footer className="border-t border-white/[0.08] bg-[#0B0B0C] pb-24 pt-10 text-cream lg:pb-10">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
        {/* Brand */}
        <div className="space-y-3">
          <Link href="/" className="inline-flex items-center gap-3">
            <BrandLogo size={56} className="h-14 w-14" />
            <div className="flex flex-col leading-tight">
              <span className="font-serif text-lg font-bold tracking-[0.06em] text-gold">
                VINILO
              </span>
              <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-cream-muted">
                Restobar • Lautaro
              </span>
            </div>
          </Link>
          <p className="text-sm leading-relaxed text-cream/85">
            Buena música, tragos, tablas y el mejor ambiente en el centro de
            Lautaro.
          </p>
        </div>

        {/* Navigation */}
        <div>
          <h2 className="font-serif text-sm font-bold uppercase tracking-[0.1em] text-gold">
            Accesos
          </h2>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <Link href="/eventos" className="hover:text-gold">
                Eventos de la semana
              </Link>
            </li>
            <li>
              <Link href="/carta" className="hover:text-gold">
                Carta de tragos y comida
              </Link>
            </li>
            <li>
              <Link href="/reservas" className="hover:text-gold">
                Reservar mesa
              </Link>
            </li>
            <li>
              <Link href="/contacto" className="hover:text-gold">
                Dirección y horarios
              </Link>
            </li>
          </ul>
        </div>

        {/* Hours */}
        <div>
          <h2 className="flex items-center gap-2 font-serif text-sm font-bold uppercase tracking-[0.1em] text-gold">
            <Clock className="h-4 w-4" aria-hidden="true" />
            Horarios
          </h2>
          <ul className="mt-3 space-y-2 text-sm text-cream/85">
            {VENUE_INFO.hours.map((row) => (
              <li key={row.days} className="flex flex-col">
                <span className="font-medium text-white">{row.days}</span>
                <span className="text-xs text-cream-muted">{row.time}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Location & Social */}
        <div className="space-y-3">
          <h2 className="flex items-center gap-2 font-serif text-sm font-bold uppercase tracking-[0.1em] text-gold">
            <MapPin className="h-4 w-4" aria-hidden="true" />
            Dónde estamos
          </h2>
          <p className="text-sm text-cream/90">
            {VENUE_INFO.address}
            <br />
            {VENUE_INFO.region}
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            <a
              href={whatsappLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center rounded-lg border border-gold/45 bg-charcoal-elevated px-3.5 text-xs font-semibold text-gold transition-colors hover:border-gold"
            >
              WhatsApp
            </a>
            <a
              href={VENUE_INFO.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center rounded-lg border border-magenta/60 bg-burgundy/60 px-3.5 text-xs font-semibold text-white transition-colors hover:bg-magenta/20"
            >
              Instagram {VENUE_INFO.instagramHandle}
            </a>
          </div>
        </div>
      </div>

      <div className="mx-auto mt-8 flex max-w-7xl flex-col items-center justify-between gap-3 border-t border-white/[0.08] px-4 pt-5 text-xs text-cream-muted sm:flex-row sm:px-6 lg:px-8">
        <p>
          © {new Date().getFullYear()} Vinilo Restobar — Manuel Montt 225,
          Lautaro, Chile.
        </p>
        <Link
          href="/admin"
          className="inline-flex items-center gap-1.5 text-cream-muted/80 transition-colors hover:text-gold"
        >
          <Lock className="h-3.5 w-3.5" aria-hidden="true" />
          Administración
        </Link>
      </div>
    </footer>
  );
}
