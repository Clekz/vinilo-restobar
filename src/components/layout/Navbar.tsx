"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, MessageCircle } from "lucide-react";
import { BrandLogo } from "@/components/layout/BrandLogo";
import { VENUE_INFO, buildQuickReserveWhatsAppUrl } from "@/lib/format";

const NAV_LINKS = [
  { href: "/", label: "Inicio" },
  { href: "/eventos", label: "Eventos" },
  { href: "/carta", label: "Carta" },
  { href: "/reservas", label: "Reservas" },
  { href: "/contacto", label: "Contacto" },
] as const;

function InstagramIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

function FacebookIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
    </svg>
  );
}

export function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const isAdminRoute = pathname.startsWith("/admin");
  const quickReserveUrl = buildQuickReserveWhatsAppUrl();

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-white/[0.08] bg-charcoal/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:h-[74px] sm:px-6 lg:px-8">
          {/* Official Vinilo Restobar Logo */}
          <Link
            href="/"
            className="flex min-h-[44px] items-center gap-2.5 rounded-lg pr-1 transition-opacity hover:opacity-90"
            aria-label="Vinilo Restobar — Ir al inicio"
          >
            <BrandLogo
              size={48}
              className="h-11 w-11 sm:h-12 sm:w-12"
              priority
            />
            <div className="flex flex-col leading-none">
              <span className="font-serif text-base font-bold tracking-[0.06em] text-gold sm:text-lg">
                VINILO
              </span>
              <span className="mt-0.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-cream-muted">
                Restobar
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav
            aria-label="Navegación principal"
            className="hidden items-center gap-1 lg:flex xl:gap-2"
          >
            {NAV_LINKS.map((link) => {
              const active =
                link.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`inline-flex min-h-[44px] items-center rounded-md px-3.5 text-sm font-medium transition-colors ${
                    active ? "text-gold" : "text-cream/90 hover:text-white"
                  }`}
                  aria-current={active ? "page" : undefined}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Desktop Right Actions */}
          <div className="hidden items-center gap-2 lg:flex">
            <a
              href={quickReserveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-gold px-4"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              RESERVAR MESA
            </a>
            <div className="ml-1 flex items-center">
              <a
                href={VENUE_INFO.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram de Vinilo Restobar (@vinilo.pub)"
                className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-cream/85 transition-colors hover:bg-white/5 hover:text-gold"
              >
                <InstagramIcon className="h-[18px] w-[18px]" />
              </a>
              <a
                href={VENUE_INFO.facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook de Vinilo Restobar"
                className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-cream/85 transition-colors hover:bg-white/5 hover:text-gold"
              >
                <FacebookIcon className="h-[18px] w-[18px]" />
              </a>
            </div>
            <span className="hidden border-l border-white/15 pl-3 text-xs font-medium tracking-wide text-cream-muted xl:inline">
              {VENUE_INFO.city}
            </span>
          </div>

          {/* Mobile Controls */}
          <div className="flex items-center gap-2 lg:hidden">
            {!isAdminRoute && (
              <a
                href={quickReserveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg bg-gold px-3.5 text-[11px] font-bold uppercase tracking-[0.06em] text-charcoal transition-colors hover:bg-gold-hover"
              >
                <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                Reservar
              </a>
            )}
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-controls="mobile-navigation-drawer"
              aria-label={mobileOpen ? "Cerrar menú" : "Abrir menú"}
              className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-white/15 bg-charcoal-elevated text-gold transition-colors hover:border-gold/50"
            >
              {mobileOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Accessible Mobile Menu Drawer */}
        {mobileOpen && (
          <div
            id="mobile-navigation-drawer"
            className="border-t border-white/10 bg-charcoal-elevated px-4 pb-6 pt-3 lg:hidden"
          >
            <nav aria-label="Menú móvil" className="flex flex-col gap-1">
              {NAV_LINKS.map((link) => {
                const active =
                  link.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(link.href);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    aria-current={active ? "page" : undefined}
                    className={`flex min-h-[48px] items-center justify-between rounded-lg px-3.5 text-base font-medium transition-colors ${
                      active
                        ? "bg-burgundy text-gold"
                        : "text-cream hover:bg-white/5 hover:text-white"
                    }`}
                  >
                    <span>{link.label}</span>
                    {active && (
                      <span className="h-2 w-2 rounded-full bg-magenta" />
                    )}
                  </Link>
                );
              })}
            </nav>

            <div className="mt-4 flex flex-col gap-3 border-t border-white/10 pt-4">
              <a
                href={quickReserveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-gold w-full"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                RESERVAR POR WHATSAPP
              </a>
              <div className="flex items-center justify-between text-xs text-cream-muted">
                <span>{VENUE_INFO.address}</span>
                <div className="flex items-center gap-1">
                  <a
                    href={VENUE_INFO.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Instagram de Vinilo Restobar"
                    className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-cream hover:text-gold"
                  >
                    <InstagramIcon className="h-5 w-5" />
                  </a>
                  <a
                    href={VENUE_INFO.facebookUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Facebook de Vinilo Restobar"
                    className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-cream hover:text-gold"
                  >
                    <FacebookIcon className="h-5 w-5" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Mobile Fixed Bottom Reserve Bar — Direct to WhatsApp */}
      {!isAdminRoute && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-gold/25 bg-charcoal/95 px-4 py-2.5 backdrop-blur-md lg:hidden">
          <div className="mx-auto flex max-w-md items-center gap-2.5">
            <Link
              href="/carta"
              className="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-lg border border-magenta bg-burgundy/80 px-3 text-xs font-bold uppercase tracking-[0.06em] text-white"
            >
              Ver Carta
            </Link>
            <a
              href={quickReserveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-gold flex-[1.35] px-3"
            >
              <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              Reservar Mesa
            </a>
          </div>
        </div>
      )}
    </>
  );
}
