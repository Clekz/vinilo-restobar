import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { MenuCatalog } from "@/components/menu/MenuCatalog";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Carta",
  description:
    "Revisa los tragos, cervezas, tablas para compartir y comida de Vinilo Restobar en Lautaro con precios en pesos chilenos.",
};

export default async function CartaPage() {
  const items = await prisma.menuItem.findMany({
    orderBy: [{ category: "asc" }, { price: "asc" }],
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <div className="max-w-2xl">
        <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-magenta sm:text-xs">
          TRAGOS • CERVEZAS • TABLAS • COMIDA
        </p>
        <h1 className="mt-2 font-serif text-3xl font-bold text-gold sm:text-5xl">
          Nuestra Carta
        </h1>
        <p className="mt-2.5 text-sm leading-relaxed text-cream/90 sm:text-base">
          Tragos preparados al momento, cervezas bien frías y tablas abundantes
          para compartir con amigos. Precios en pesos chilenos (CLP).
        </p>
      </div>

      <MenuCatalog items={items} />
    </div>
  );
}
