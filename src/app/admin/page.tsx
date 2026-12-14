import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AdminDashboard } from "@/components/admin/AdminDashboard";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Panel de Administración",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  const session = await auth();
  if (!session?.user?.email) {
    redirect("/admin/login");
  }

  const [events, menu, reservations] = await Promise.all([
    prisma.event.findMany({
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    }),
    prisma.menuItem.findMany({
      orderBy: [{ category: "asc" }, { price: "asc" }],
    }),
    prisma.reservation.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        event: { select: { title: true } },
      },
    }),
  ]);

  return (
    <AdminDashboard
      adminEmail={session.user.email}
      initialEvents={events.map((e) => ({
        id: e.id,
        title: e.title,
        schedule: e.schedule,
        description: e.description,
        category: e.category,
        isFeatured: e.isFeatured,
        active: e.active,
        sortOrder: e.sortOrder,
      }))}
      initialMenu={menu.map((m) => ({
        id: m.id,
        name: m.name,
        description: m.description,
        price: m.price,
        category: m.category,
        available: m.available,
        imageUrl: m.imageUrl,
      }))}
      initialReservations={reservations.map((r) => ({
        id: r.id,
        customerName: r.customerName,
        phone: r.phone,
        date: r.date.toISOString(),
        guests: r.guests,
        notes: r.notes,
        status: r.status,
        eventTitle: r.event?.title ?? null,
        createdAt: r.createdAt.toISOString(),
      }))}
    />
  );
}
