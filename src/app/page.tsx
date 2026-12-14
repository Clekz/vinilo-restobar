import Link from "next/link";
import Image from "next/image";
import { ArrowRight, MapPin, MessageCircle } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { HeroSection } from "@/components/home/HeroSection";
import { WeeklyEventsSection } from "@/components/home/WeeklyEventsSection";
import {
  formatCLP,
  VENUE_INFO,
  buildQuickReserveWhatsAppUrl,
} from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const featuredEvents = await prisma.event.findMany({
    where: { active: true, isFeatured: true },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    take: 3,
  });

  const weeklyEvents =
    featuredEvents.length > 0
      ? featuredEvents
      : await prisma.event.findMany({
          where: { active: true },
          orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
          take: 3,
        });

  const highlightedMenu = await prisma.menuItem.findMany({
    where: { available: true },
    orderBy: { createdAt: "asc" },
    take: 4,
  });

  const whatsappUrl = buildQuickReserveWhatsAppUrl();

  return (
    <div className="bg-charcoal">
      <HeroSection />
      <WeeklyEventsSection events={weeklyEvents} />

      {/* Carta Quick Preview */}
      <section
        aria-labelledby="carta-destacada-heading"
        className="border-t border-white/[0.07] bg-[#121113] py-10 sm:py-14"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-3 border-b border-white/10 pb-3">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-magenta">
                TRAGOS • CERVEZAS • TABLAS • COMIDA
              </p>
              <h2
                id="carta-destacada-heading"
                className="section-heading mt-1"
              >
                LO MÁS PEDIDO
              </h2>
            </div>
            <Link
              href="/carta"
              className="inline-flex min-h-[44px] items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.08em] text-gold hover:text-gold-hover"
            >
              Ver toda la carta
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {highlightedMenu.map((item) => (
              <article
                key={item.id}
                className="group overflow-hidden rounded-xl border border-white/10 bg-charcoal-elevated transition-colors hover:border-gold/40"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-charcoal">
                  <Image
                    src={item.imageUrl || "/images/menu-cocktail.jpg"}
                    alt={item.name}
                    fill
                    loading="lazy"
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="p-4">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-serif text-base font-bold text-white">
                      {item.name}
                    </h3>
                    <span className="shrink-0 text-sm font-bold text-gold">
                      {formatCLP(item.price)}
                    </span>
                  </div>
                  <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-cream-muted">
                    {item.description}
                  </p>
                </div>
              </article>
            ))}
          </div>

          {/* Simple Direct Location + Reserve Strip */}
          <div className="mt-10 flex flex-col items-start justify-between gap-5 rounded-2xl border border-burgundy-border bg-burgundy/55 p-6 sm:p-7 lg:flex-row lg:items-center">
            <div className="space-y-1.5">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-magenta-soft">
                TE ESPERAMOS EN LAUTARO
              </p>
              <h3 className="font-serif text-2xl font-bold text-gold">
                {VENUE_INFO.address}
              </h3>
              <p className="text-sm text-cream/90">
                Abiertos de miércoles a sábado desde las 19:30 hrs. Reserva
                rápido por WhatsApp o llena el formulario online.
              </p>
            </div>
            <div className="flex w-full flex-col gap-2.5 sm:flex-row lg:w-auto">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-gold w-full sm:w-auto"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                RESERVAR POR WHATSAPP
              </a>
              <Link
                href="/contacto"
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg border border-gold/40 bg-charcoal/70 px-4 text-xs font-bold uppercase tracking-[0.08em] text-cream transition-colors hover:border-gold hover:text-gold sm:w-auto"
              >
                <MapPin className="h-4 w-4 text-gold" aria-hidden="true" />
                Cómo llegar
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
