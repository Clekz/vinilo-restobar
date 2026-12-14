import Link from "next/link";
import Image from "next/image";
import { MessageCircle, UtensilsCrossed } from "lucide-react";
import { buildQuickReserveWhatsAppUrl } from "@/lib/format";

export function HeroSection() {
  const quickReserveUrl = buildQuickReserveWhatsAppUrl();

  return (
    <section
      aria-labelledby="hero-heading"
      className="mx-auto max-w-7xl px-4 pb-8 pt-6 sm:px-6 sm:pb-12 sm:pt-10 lg:px-8 lg:pb-14 lg:pt-12"
    >
      <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12 lg:gap-12">
        {/* Left Column — Direct, Clear, Mobile-First */}
        <div className="flex flex-col items-start lg:col-span-6">
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-magenta sm:text-xs">
            MANUEL MONTT 225 • CENTRO DE LAUTARO
          </p>

          <h1
            id="hero-heading"
            className="mt-2 font-serif text-4xl font-bold leading-[1.05] tracking-[0.02em] text-gold sm:text-5xl xl:text-6xl"
          >
            VINILO RESTOBAR
          </h1>

          <p className="mt-3 max-w-lg text-base leading-relaxed text-cream sm:text-lg">
            Buena música, tragos, tablas y el mejor ambiente en el centro de{" "}
            <span className="font-semibold text-magenta-soft">Lautaro.</span>
          </p>

          {/* Direct Actions: WhatsApp Reserve + Menu */}
          <div className="mt-5 flex w-full flex-col gap-3 sm:mt-6 sm:w-auto sm:flex-row sm:items-center">
            <a
              href={quickReserveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-gold w-full sm:w-auto"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              <span>RESERVAR POR WHATSAPP</span>
            </a>
            <Link
              href="/carta"
              className="btn-magenta-outline w-full sm:w-auto"
            >
              <UtensilsCrossed className="h-4 w-4" aria-hidden="true" />
              <span>VER LA CARTA</span>
            </Link>
          </div>
        </div>

        {/* Right Framed Photo */}
        <div className="lg:col-span-6">
          <div className="rounded-2xl border border-gold/65 bg-charcoal-elevated p-1.5 shadow-gold-subtle">
            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl bg-charcoal">
              <Image
                src="/images/hero-turntable.jpg"
                alt="Barra y ambiente nocturno de Vinilo Restobar en Lautaro"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover object-center"
              />
              <div
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-charcoal/30 via-transparent to-transparent"
                aria-hidden="true"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
