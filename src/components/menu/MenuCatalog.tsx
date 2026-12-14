"use client";

import { useState, useMemo } from "react";
import Image from "next/image";
import { Search, MessageCircle } from "lucide-react";
import type { MenuCategory } from "@prisma/client";
import {
  formatCLP,
  MENU_CATEGORY_LABELS,
  MENU_CATEGORY_ORDER,
  buildQuickReserveWhatsAppUrl,
} from "@/lib/format";

export interface PublicMenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  category: MenuCategory;
  available: boolean;
  imageUrl: string | null;
}

interface MenuCatalogProps {
  items: PublicMenuItem[];
}

export function MenuCatalog({ items }: MenuCatalogProps) {
  const [selectedCategory, setSelectedCategory] = useState<
    MenuCategory | "ALL"
  >("ALL");
  const [query, setQuery] = useState("");
  const [onlyAvailable, setOnlyAvailable] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      if (selectedCategory !== "ALL" && item.category !== selectedCategory) {
        return false;
      }
      if (onlyAvailable && !item.available) {
        return false;
      }
      if (
        q &&
        !item.name.toLowerCase().includes(q) &&
        !item.description.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [items, selectedCategory, query, onlyAvailable]);

  return (
    <div className="mt-6">
      {/* Category Filters + Search */}
      <div className="flex flex-col gap-3.5 rounded-xl border border-white/10 bg-charcoal-elevated p-4 sm:p-5">
        <div
          role="tablist"
          aria-label="Filtrar carta por categoría"
          className="flex flex-wrap gap-2"
        >
          <button
            type="button"
            role="tab"
            aria-selected={selectedCategory === "ALL"}
            onClick={() => setSelectedCategory("ALL")}
            className={`min-h-[44px] rounded-lg px-4 text-xs font-bold uppercase tracking-[0.06em] transition-colors ${
              selectedCategory === "ALL"
                ? "bg-gold text-charcoal"
                : "border border-white/15 bg-charcoal text-cream hover:border-gold/50 hover:text-white"
            }`}
          >
            Todos ({items.length})
          </button>

          {MENU_CATEGORY_ORDER.map((category) => {
            const count = items.filter((i) => i.category === category).length;
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedCategory(category)}
                className={`min-h-[44px] rounded-lg px-4 text-xs font-bold uppercase tracking-[0.06em] transition-colors ${
                  active
                    ? "bg-gold text-charcoal"
                    : "border border-white/15 bg-charcoal text-cream hover:border-gold/50 hover:text-white"
                }`}
              >
                {MENU_CATEGORY_LABELS[category]} ({count})
              </button>
            );
          })}
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 sm:max-w-sm">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-cream-muted"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar trago, cerveza, tabla..."
              aria-label="Buscar en la carta"
              className="input-dark pl-10"
            />
          </div>

          <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-2.5 text-xs font-medium text-cream">
            <input
              type="checkbox"
              checked={onlyAvailable}
              onChange={(e) => setOnlyAvailable(e.target.checked)}
              className="h-4 w-4 rounded border-white/30 bg-charcoal accent-gold"
            />
            Solo disponibles hoy
          </label>
        </div>
      </div>

      {/* Results Grid */}
      {filtered.length === 0 ? (
        <div className="mt-6 rounded-xl border border-burgundy-border bg-burgundy/35 p-8 text-center">
          <p className="font-serif text-lg text-gold">
            No encontramos resultados con ese filtro
          </p>
          <p className="mt-1 text-sm text-cream/80">
            Prueba otra categoría o borra la búsqueda.
          </p>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
          {filtered.map((item) => (
            <article
              key={item.id}
              className={`group flex flex-col overflow-hidden rounded-xl border transition-colors ${
                item.available
                  ? "border-burgundy-border bg-burgundy/65 hover:border-gold/55"
                  : "border-white/10 bg-charcoal-elevated/70 opacity-75"
              }`}
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-charcoal">
                <Image
                  src={item.imageUrl || "/images/menu-cocktail.jpg"}
                  alt={item.name}
                  fill
                  loading="lazy"
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute left-3 top-3">
                  <span className="rounded-md border border-magenta/50 bg-charcoal/85 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.08em] text-magenta-soft backdrop-blur-sm">
                    {MENU_CATEGORY_LABELS[item.category]}
                  </span>
                </div>
                {!item.available && (
                  <div className="absolute inset-0 flex items-center justify-center bg-charcoal/65">
                    <span className="rounded-md border border-white/25 bg-charcoal px-3 py-1 text-xs font-bold uppercase tracking-widest text-cream">
                      Agotado
                    </span>
                  </div>
                )}
              </div>

              <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <h2 className="font-serif text-lg font-bold text-white">
                      {item.name}
                    </h2>
                    <span className="shrink-0 font-serif text-lg font-bold text-gold">
                      {formatCLP(item.price)}
                    </span>
                  </div>
                  <p className="mt-1.5 text-sm leading-relaxed text-cream/85">
                    {item.description}
                  </p>
                </div>

                {!item.available && (
                  <p className="mt-3 text-xs text-cream-muted">
                    No disponible por hoy
                  </p>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Direct WhatsApp Reserve CTA */}
      <div className="mt-10 flex flex-col items-start justify-between gap-4 rounded-xl border border-gold/30 bg-charcoal-elevated p-5 sm:flex-row sm:items-center sm:p-6">
        <div>
          <p className="font-serif text-lg font-bold text-gold">
            ¿Te tentaste con algo?
          </p>
          <p className="text-sm text-cream/85">
            Reserva tu mesa en Manuel Montt 225 directo por WhatsApp.
          </p>
        </div>
        <a
          href={buildQuickReserveWhatsAppUrl()}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-gold w-full shrink-0 sm:w-auto"
        >
          <MessageCircle className="h-4 w-4" aria-hidden="true" />
          RESERVAR POR WHATSAPP
        </a>
      </div>
    </div>
  );
}
