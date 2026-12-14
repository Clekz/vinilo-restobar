"use client";

import { useState } from "react";
import Link from "next/link";
import { signOut } from "next-auth/react";
import {
  Calendar,
  UtensilsCrossed,
  BookOpenCheck,
  LogOut,
  Plus,
  Trash2,
  Check,
  X,
  Star,
  Eye,
  EyeOff,
  ExternalLink,
  Pencil,
} from "lucide-react";
import type { MenuCategory, ReservationStatus } from "@prisma/client";
import {
  formatCLP,
  formatDateTimeCL,
  MENU_CATEGORY_LABELS,
  MENU_CATEGORY_ORDER,
  RESERVATION_STATUS_LABELS,
  buildWhatsAppUrl,
} from "@/lib/format";

export interface AdminEventDTO {
  id: string;
  title: string;
  schedule: string;
  description: string;
  category: string;
  isFeatured: boolean;
  active: boolean;
  sortOrder: number;
}

export interface AdminMenuDTO {
  id: string;
  name: string;
  description: string;
  price: number;
  category: MenuCategory;
  available: boolean;
  imageUrl: string | null;
}

export interface AdminReservationDTO {
  id: string;
  customerName: string;
  phone: string;
  date: string;
  guests: number;
  notes: string | null;
  status: ReservationStatus;
  eventTitle: string | null;
  createdAt: string;
}

interface AdminDashboardProps {
  adminEmail: string;
  initialEvents: AdminEventDTO[];
  initialMenu: AdminMenuDTO[];
  initialReservations: AdminReservationDTO[];
}

const IMAGE_PRESETS = [
  { label: "Tragos y Cócteles", value: "/images/menu-cocktail.jpg" },
  { label: "Cervezas & Schop", value: "/images/menu-beer.jpg" },
  { label: "Tablas para compartir", value: "/images/menu-tabla.jpg" },
  { label: "Comida & Burgers", value: "/images/menu-food.jpg" },
];

type TabKey = "reservations" | "events" | "menu";

export function AdminDashboard({
  adminEmail,
  initialEvents,
  initialMenu,
  initialReservations,
}: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<TabKey>("reservations");
  const [events, setEvents] = useState<AdminEventDTO[]>(initialEvents);
  const [menu, setMenu] = useState<AdminMenuDTO[]>(initialMenu);
  const [reservations, setReservations] =
    useState<AdminReservationDTO[]>(initialReservations);
  const [toast, setToast] = useState<{ type: "ok" | "err"; text: string } | null>(
    null
  );
  const [statusFilter, setStatusFilter] = useState<ReservationStatus | "ALL">(
    "ALL"
  );

  // Event Form State
  const [editingEventId, setEditingEventId] = useState<string | null>(null);
  const [eventForm, setEventForm] = useState({
    title: "",
    schedule: "",
    description: "",
    category: "MÚSICA EN VIVO",
    isFeatured: true,
    active: true,
    sortOrder: 10,
  });

  // Menu Form State
  const [editingMenuId, setEditingMenuId] = useState<string | null>(null);
  const [menuForm, setMenuForm] = useState({
    name: "",
    description: "",
    price: 7500,
    category: "TRAGOS_DE_AUTOR" as MenuCategory,
    available: true,
    imageUrl: "/images/menu-cocktail.jpg",
  });

  const notify = (type: "ok" | "err", text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 4000);
  };

  // ==================== RESERVATIONS ====================
  const updateReservationStatus = async (
    id: string,
    status: ReservationStatus
  ) => {
    const res = await fetch(`/api/reservations/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    const data = await res.json();
    if (!res.ok) {
      notify("err", data.error || "Error al actualizar reserva.");
      return;
    }
    setReservations((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status } : r))
    );
    notify("ok", `Reserva marcada como ${RESERVATION_STATUS_LABELS[status]}.`);
  };

  const deleteReservation = async (id: string) => {
    const res = await fetch(`/api/reservations/${id}`, { method: "DELETE" });
    if (!res.ok) {
      notify("err", "No se pudo eliminar la reserva.");
      return;
    }
    setReservations((prev) => prev.filter((r) => r.id !== id));
    notify("ok", "Reserva eliminada.");
  };

  // ==================== EVENTS ====================
  const handleSaveEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    const url = editingEventId
      ? `/api/events/${editingEventId}`
      : "/api/events";
    const method = editingEventId ? "PATCH" : "POST";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(eventForm),
    });
    const data = await res.json();
    if (!res.ok) {
      notify("err", data.error || "Revisa los campos del evento.");
      return;
    }

    if (editingEventId) {
      setEvents((prev) =>
        prev.map((ev) => (ev.id === editingEventId ? data.event : ev))
      );
      notify("ok", "Evento actualizado correctamente.");
    } else {
      setEvents((prev) => [...prev, data.event]);
      notify("ok", "Evento creado y publicado.");
    }

    setEditingEventId(null);
    setEventForm({
      title: "",
      schedule: "",
      description: "",
      category: "MÚSICA EN VIVO",
      isFeatured: true,
      active: true,
      sortOrder: 10,
    });
  };

  const toggleEventField = async (
    event: AdminEventDTO,
    field: "active" | "isFeatured"
  ) => {
    const nextValue = !event[field];
    const res = await fetch(`/api/events/${event.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ [field]: nextValue }),
    });
    if (!res.ok) {
      notify("err", "No se pudo actualizar el evento.");
      return;
    }
    setEvents((prev) =>
      prev.map((ev) =>
        ev.id === event.id ? { ...ev, [field]: nextValue } : ev
      )
    );
    notify("ok", "Estado del evento actualizado.");
  };

  const deleteEvent = async (id: string) => {
    const res = await fetch(`/api/events/${id}`, { method: "DELETE" });
    if (!res.ok) {
      notify("err", "No se pudo eliminar el evento.");
      return;
    }
    setEvents((prev) => prev.filter((ev) => ev.id !== id));
    notify("ok", "Evento eliminado.");
  };

  // ==================== MENU ====================
  const handleSaveMenu = async (e: React.FormEvent) => {
    e.preventDefault();
    const url = editingMenuId ? `/api/menu/${editingMenuId}` : "/api/menu";
    const method = editingMenuId ? "PATCH" : "POST";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...menuForm,
        price: Number(menuForm.price),
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      notify("err", data.error || "Revisa los campos del producto.");
      return;
    }

    if (editingMenuId) {
      setMenu((prev) =>
        prev.map((item) => (item.id === editingMenuId ? data.item : item))
      );
      notify("ok", "Producto de carta actualizado.");
    } else {
      setMenu((prev) => [...prev, data.item]);
      notify("ok", "Producto agregado a la carta.");
    }

    setEditingMenuId(null);
    setMenuForm({
      name: "",
      description: "",
      price: 7500,
      category: "TRAGOS_DE_AUTOR",
      available: true,
      imageUrl: "/images/menu-cocktail.jpg",
    });
  };

  const toggleMenuAvailability = async (item: AdminMenuDTO) => {
    const nextValue = !item.available;
    const res = await fetch(`/api/menu/${item.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ available: nextValue }),
    });
    if (!res.ok) {
      notify("err", "No se pudo actualizar disponibilidad.");
      return;
    }
    setMenu((prev) =>
      prev.map((m) => (m.id === item.id ? { ...m, available: nextValue } : m))
    );
    notify(
      "ok",
      `${item.name} marcado como ${nextValue ? "Disponible" : "Agotado"}.`
    );
  };

  const deleteMenuItem = async (id: string) => {
    const res = await fetch(`/api/menu/${id}`, { method: "DELETE" });
    if (!res.ok) {
      notify("err", "No se pudo eliminar el producto.");
      return;
    }
    setMenu((prev) => prev.filter((m) => m.id !== id));
    notify("ok", "Producto eliminado de la carta.");
  };

  const pendingCount = reservations.filter((r) => r.status === "PENDING").length;
  const confirmedCount = reservations.filter(
    (r) => r.status === "CONFIRMED"
  ).length;
  const activeEventsCount = events.filter((e) => e.active).length;
  const availableMenuCount = menu.filter((m) => m.available).length;

  const visibleReservations =
    statusFilter === "ALL"
      ? reservations
      : reservations.filter((r) => r.status === statusFilter);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-6 sm:flex-row sm:items-center">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-magenta">
            PANEL DE ADMINISTRACIÓN • VINILO.PUB
          </p>
          <h1 className="mt-1 font-serif text-3xl font-bold text-gold">
            Gestión del Local
          </h1>
          <p className="mt-1 text-xs text-cream-muted">
            Sesión iniciada como <span className="text-white">{adminEmail}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-white/15 px-4 text-xs font-semibold text-cream hover:border-gold hover:text-gold"
          >
            <ExternalLink className="h-4 w-4" aria-hidden="true" />
            Ver Sitio Público
          </Link>
          <button
            type="button"
            onClick={() => signOut({ callbackUrl: "/admin/login" })}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-magenta/50 bg-burgundy/60 px-4 text-xs font-semibold text-white hover:bg-magenta/20"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            Cerrar Sesión
          </button>
        </div>
      </div>

      {/* KPI Row */}
      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-xl border border-burgundy-border bg-burgundy/55 p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-cream-muted">
            Reservas Pendientes
          </p>
          <p className="mt-1 font-serif text-3xl font-bold text-gold">
            {pendingCount}
          </p>
        </div>
        <div className="rounded-xl border border-white/10 bg-charcoal-elevated p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-cream-muted">
            Reservas Confirmadas
          </p>
          <p className="mt-1 font-serif text-3xl font-bold text-emerald-400">
            {confirmedCount}
          </p>
        </div>
        <div className="rounded-xl border border-white/10 bg-charcoal-elevated p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-cream-muted">
            Eventos Activos
          </p>
          <p className="mt-1 font-serif text-3xl font-bold text-white">
            {activeEventsCount}
          </p>
        </div>
        <div className="rounded-xl border border-white/10 bg-charcoal-elevated p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-cream-muted">
            Carta Disponible
          </p>
          <p className="mt-1 font-serif text-3xl font-bold text-white">
            {availableMenuCount} / {menu.length}
          </p>
        </div>
      </div>

      {/* Toast Feedback */}
      {toast && (
        <div
          role="status"
          className={`mt-5 rounded-lg border px-4 py-3 text-sm font-medium ${
            toast.type === "ok"
              ? "border-emerald-500/40 bg-emerald-950/50 text-emerald-200"
              : "border-magenta bg-magenta/15 text-white"
          }`}
        >
          {toast.text}
        </div>
      )}

      {/* Navigation Tabs */}
      <div
        role="tablist"
        aria-label="Secciones del panel"
        className="mt-7 flex flex-wrap gap-2 border-b border-white/10 pb-4"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "reservations"}
          onClick={() => setActiveTab("reservations")}
          className={`inline-flex min-h-[44px] items-center gap-2 rounded-lg px-4 text-xs font-bold uppercase tracking-wider transition-colors ${
            activeTab === "reservations"
              ? "bg-gold text-charcoal"
              : "border border-white/15 bg-charcoal-elevated text-cream hover:border-gold/50"
          }`}
        >
          <BookOpenCheck className="h-4 w-4" aria-hidden="true" />
          Reservas ({reservations.length})
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "events"}
          onClick={() => setActiveTab("events")}
          className={`inline-flex min-h-[44px] items-center gap-2 rounded-lg px-4 text-xs font-bold uppercase tracking-wider transition-colors ${
            activeTab === "events"
              ? "bg-gold text-charcoal"
              : "border border-white/15 bg-charcoal-elevated text-cream hover:border-gold/50"
          }`}
        >
          <Calendar className="h-4 w-4" aria-hidden="true" />
          Eventos ({events.length})
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "menu"}
          onClick={() => setActiveTab("menu")}
          className={`inline-flex min-h-[44px] items-center gap-2 rounded-lg px-4 text-xs font-bold uppercase tracking-wider transition-colors ${
            activeTab === "menu"
              ? "bg-gold text-charcoal"
              : "border border-white/15 bg-charcoal-elevated text-cream hover:border-gold/50"
          }`}
        >
          <UtensilsCrossed className="h-4 w-4" aria-hidden="true" />
          Carta ({menu.length})
        </button>
      </div>

      {/* ==================== TAB: RESERVATIONS ==================== */}
      {activeTab === "reservations" && (
        <section className="mt-6 space-y-4">
          <div className="flex flex-wrap gap-2">
            {(["ALL", "PENDING", "CONFIRMED", "CANCELLED"] as const).map(
              (st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`min-h-[40px] rounded-lg px-3 text-xs font-semibold ${
                    statusFilter === st
                      ? "bg-burgundy text-gold border border-gold/50"
                      : "border border-white/10 bg-charcoal-elevated text-cream-muted hover:text-white"
                  }`}
                >
                  {st === "ALL" ? "Todas" : RESERVATION_STATUS_LABELS[st]}
                </button>
              )
            )}
          </div>

          {visibleReservations.length === 0 ? (
            <div className="rounded-xl border border-white/10 bg-charcoal-elevated p-8 text-center text-sm text-cream-muted">
              No hay reservas en esta categoría.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {visibleReservations.map((res) => (
                <article
                  key={res.id}
                  className="flex flex-col justify-between gap-4 rounded-xl border border-white/10 bg-charcoal-elevated p-5 md:flex-row md:items-center"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-serif text-lg font-bold text-white">
                        {res.customerName}
                      </h2>
                      <span
                        className={`rounded-md px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                          res.status === "CONFIRMED"
                            ? "bg-emerald-500/20 text-emerald-300"
                            : res.status === "CANCELLED"
                            ? "bg-white/10 text-cream-muted"
                            : "bg-gold/20 text-gold"
                        }`}
                      >
                        {RESERVATION_STATUS_LABELS[res.status]}
                      </span>
                      {res.eventTitle && (
                        <span className="rounded-md bg-magenta/20 px-2 py-0.5 text-[10px] font-bold uppercase text-magenta-soft">
                          {res.eventTitle}
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-cream">
                      {formatDateTimeCL(res.date)} •{" "}
                      <strong className="text-gold">
                        {res.guests} personas
                      </strong>{" "}
                      • Tel:{" "}
                      <a
                        href={buildWhatsAppUrl(
                          `Hola ${res.customerName}! Te escribimos desde Vinilo.pub para confirmar tu reserva para ${res.guests} personas.`
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline decoration-gold/50 hover:text-gold"
                      >
                        {res.phone}
                      </a>
                    </p>
                    {res.notes && (
                      <p className="text-xs italic text-cream-muted">
                        Nota: &ldquo;{res.notes}&rdquo;
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {res.status !== "CONFIRMED" && (
                      <button
                        type="button"
                        onClick={() =>
                          updateReservationStatus(res.id, "CONFIRMED")
                        }
                        className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 text-xs font-bold text-white hover:bg-emerald-500"
                      >
                        <Check className="h-4 w-4" aria-hidden="true" />
                        Confirmar
                      </button>
                    )}
                    {res.status !== "CANCELLED" && (
                      <button
                        type="button"
                        onClick={() =>
                          updateReservationStatus(res.id, "CANCELLED")
                        }
                        className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-white/20 px-3.5 text-xs font-semibold text-cream hover:border-magenta hover:text-magenta-soft"
                      >
                        <X className="h-4 w-4" aria-hidden="true" />
                        Cancelar
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => deleteReservation(res.id)}
                      aria-label={`Eliminar reserva de ${res.customerName}`}
                      className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-white/10 text-cream-muted hover:border-magenta hover:text-magenta-soft"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      {/* ==================== TAB: EVENTS ==================== */}
      {activeTab === "events" && (
        <section className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <form
            onSubmit={handleSaveEvent}
            className="space-y-4 rounded-xl border border-burgundy-border bg-charcoal-elevated p-5 lg:col-span-5"
          >
            <h2 className="font-serif text-xl font-bold text-gold">
              {editingEventId ? "Editar Evento" : "Nuevo Evento"}
            </h2>

            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-cream">
                Título del evento *
              </label>
              <input
                type="text"
                required
                value={eventForm.title}
                onChange={(e) =>
                  setEventForm({ ...eventForm, title: e.target.value })
                }
                placeholder="Ej. BINGO MUSICAL"
                className="input-dark"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-cream">
                Día y horario *
              </label>
              <input
                type="text"
                required
                value={eventForm.schedule}
                onChange={(e) =>
                  setEventForm({ ...eventForm, schedule: e.target.value })
                }
                placeholder="Ej. Jueves • 21:00 hrs"
                className="input-dark"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-cream">
                Categoría (badge rosado) *
              </label>
              <input
                type="text"
                required
                value={eventForm.category}
                onChange={(e) =>
                  setEventForm({ ...eventForm, category: e.target.value })
                }
                placeholder="MÚSICA EN VIVO / FIESTA & KARAOKE"
                className="input-dark"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-cream">
                Descripción *
              </label>
              <textarea
                rows={3}
                required
                value={eventForm.description}
                onChange={(e) =>
                  setEventForm({ ...eventForm, description: e.target.value })
                }
                placeholder="Descripción breve para la tarjeta..."
                className="input-dark min-h-[84px]"
              />
            </div>

            <div className="flex flex-wrap gap-4 pt-1">
              <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 text-xs text-cream">
                <input
                  type="checkbox"
                  checked={eventForm.isFeatured}
                  onChange={(e) =>
                    setEventForm({ ...eventForm, isFeatured: e.target.checked })
                  }
                  className="h-4 w-4 accent-gold"
                />
                Destacar en &ldquo;Esta semana en Vinilo&rdquo;
              </label>
              <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 text-xs text-cream">
                <input
                  type="checkbox"
                  checked={eventForm.active}
                  onChange={(e) =>
                    setEventForm({ ...eventForm, active: e.target.checked })
                  }
                  className="h-4 w-4 accent-gold"
                />
                Visible al público
              </label>
            </div>

            <div className="flex gap-2">
              <button type="submit" className="btn-gold flex-1">
                <Plus className="h-4 w-4" aria-hidden="true" />
                {editingEventId ? "GUARDAR CAMBIOS" : "PUBLICAR EVENTO"}
              </button>
              {editingEventId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingEventId(null);
                    setEventForm({
                      title: "",
                      schedule: "",
                      description: "",
                      category: "MÚSICA EN VIVO",
                      isFeatured: true,
                      active: true,
                      sortOrder: 10,
                    });
                  }}
                  className="min-h-[44px] rounded-lg border border-white/20 px-4 text-xs text-cream"
                >
                  Cancelar
                </button>
              )}
            </div>
          </form>

          <div className="space-y-3 lg:col-span-7">
            {events.map((ev) => (
              <article
                key={ev.id}
                className={`rounded-xl border p-4 ${
                  ev.active
                    ? "border-burgundy-border bg-burgundy/45"
                    : "border-white/10 bg-charcoal-elevated/60 opacity-65"
                }`}
              >
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-serif text-base font-bold uppercase text-white">
                        {ev.title}
                      </h3>
                      <span className="rounded bg-magenta/20 px-2 py-0.5 text-[10px] font-bold uppercase text-magenta-soft">
                        {ev.category}
                      </span>
                      {ev.isFeatured && (
                        <span className="rounded bg-gold/20 px-2 py-0.5 text-[10px] font-bold uppercase text-gold">
                          Inicio
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-xs font-medium text-gold">
                      {ev.schedule}
                    </p>
                    <p className="mt-1 text-xs text-cream/85">
                      {ev.description}
                    </p>
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => toggleEventField(ev, "isFeatured")}
                      title="Destacar en página de inicio"
                      className={`inline-flex h-10 w-10 items-center justify-center rounded-lg border ${
                        ev.isFeatured
                          ? "border-gold bg-gold/20 text-gold"
                          : "border-white/15 text-cream-muted hover:text-gold"
                      }`}
                    >
                      <Star className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleEventField(ev, "active")}
                      title={ev.active ? "Ocultar evento" : "Mostrar evento"}
                      className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/15 text-cream hover:border-gold"
                    >
                      {ev.active ? (
                        <Eye className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <EyeOff className="h-4 w-4" aria-hidden="true" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingEventId(ev.id);
                        setEventForm({
                          title: ev.title,
                          schedule: ev.schedule,
                          description: ev.description,
                          category: ev.category,
                          isFeatured: ev.isFeatured,
                          active: ev.active,
                          sortOrder: ev.sortOrder,
                        });
                      }}
                      title="Editar evento"
                      className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/15 text-cream hover:border-gold hover:text-gold"
                    >
                      <Pencil className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteEvent(ev.id)}
                      title="Eliminar evento"
                      className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/15 text-cream-muted hover:border-magenta hover:text-magenta-soft"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* ==================== TAB: MENU ==================== */}
      {activeTab === "menu" && (
        <section className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <form
            onSubmit={handleSaveMenu}
            className="space-y-4 rounded-xl border border-burgundy-border bg-charcoal-elevated p-5 lg:col-span-5"
          >
            <h2 className="font-serif text-xl font-bold text-gold">
              {editingMenuId ? "Editar Producto" : "Agregar a la Carta"}
            </h2>

            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-cream">
                Nombre del producto *
              </label>
              <input
                type="text"
                required
                value={menuForm.name}
                onChange={(e) =>
                  setMenuForm({ ...menuForm, name: e.target.value })
                }
                placeholder="Ej. Vinilo Sour"
                className="input-dark"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-cream">
                  Precio (CLP) *
                </label>
                <input
                  type="number"
                  required
                  min={500}
                  max={500000}
                  step={100}
                  value={menuForm.price}
                  onChange={(e) =>
                    setMenuForm({ ...menuForm, price: Number(e.target.value) })
                  }
                  className="input-dark"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-cream">
                  Categoría *
                </label>
                <select
                  value={menuForm.category}
                  onChange={(e) =>
                    setMenuForm({
                      ...menuForm,
                      category: e.target.value as MenuCategory,
                    })
                  }
                  className="input-dark"
                >
                  {MENU_CATEGORY_ORDER.map((cat) => (
                    <option key={cat} value={cat}>
                      {MENU_CATEGORY_LABELS[cat]}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-cream">
                Descripción *
              </label>
              <textarea
                rows={3}
                required
                value={menuForm.description}
                onChange={(e) =>
                  setMenuForm({ ...menuForm, description: e.target.value })
                }
                placeholder="Ingredientes y detalle de presentación..."
                className="input-dark min-h-[84px]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-cream">
                Fotografía
              </label>
              <select
                value={menuForm.imageUrl}
                onChange={(e) =>
                  setMenuForm({ ...menuForm, imageUrl: e.target.value })
                }
                className="input-dark"
              >
                {IMAGE_PRESETS.map((img) => (
                  <option key={img.value} value={img.value}>
                    {img.label}
                  </option>
                ))}
              </select>
            </div>

            <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 text-xs text-cream">
              <input
                type="checkbox"
                checked={menuForm.available}
                onChange={(e) =>
                  setMenuForm({ ...menuForm, available: e.target.checked })
                }
                className="h-4 w-4 accent-gold"
              />
              Disponible en carta hoy
            </label>

            <div className="flex gap-2">
              <button type="submit" className="btn-gold flex-1">
                <Plus className="h-4 w-4" aria-hidden="true" />
                {editingMenuId ? "ACTUALIZAR PRODUCTO" : "AGREGAR A LA CARTA"}
              </button>
              {editingMenuId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingMenuId(null);
                    setMenuForm({
                      name: "",
                      description: "",
                      price: 7500,
                      category: "TRAGOS_DE_AUTOR",
                      available: true,
                      imageUrl: "/images/menu-cocktail.jpg",
                    });
                  }}
                  className="min-h-[44px] rounded-lg border border-white/20 px-4 text-xs text-cream"
                >
                  Cancelar
                </button>
              )}
            </div>
          </form>

          <div className="space-y-3 lg:col-span-7">
            {menu.map((item) => (
              <article
                key={item.id}
                className={`flex flex-col justify-between gap-3 rounded-xl border p-4 sm:flex-row sm:items-center ${
                  item.available
                    ? "border-white/10 bg-charcoal-elevated"
                    : "border-white/5 bg-charcoal-elevated/50 opacity-65"
                }`}
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-serif text-base font-bold text-white">
                      {item.name}
                    </h3>
                    <span className="text-sm font-bold text-gold">
                      {formatCLP(item.price)}
                    </span>
                    <span className="rounded bg-burgundy px-2 py-0.5 text-[10px] font-bold uppercase text-magenta-soft">
                      {MENU_CATEGORY_LABELS[item.category]}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-cream-muted">
                    {item.description}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => toggleMenuAvailability(item)}
                    className={`min-h-[40px] rounded-lg px-3 text-[11px] font-bold uppercase ${
                      item.available
                        ? "border border-emerald-500/40 bg-emerald-950/40 text-emerald-300"
                        : "border border-white/15 bg-charcoal text-cream-muted"
                    }`}
                  >
                    {item.available ? "Disponible" : "Agotado"}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingMenuId(item.id);
                      setMenuForm({
                        name: item.name,
                        description: item.description,
                        price: item.price,
                        category: item.category,
                        available: item.available,
                        imageUrl: item.imageUrl || "/images/menu-cocktail.jpg",
                      });
                    }}
                    title="Editar producto"
                    className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/15 text-cream hover:border-gold hover:text-gold"
                  >
                    <Pencil className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteMenuItem(item.id)}
                    title="Eliminar producto"
                    className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/15 text-cream-muted hover:border-magenta hover:text-magenta-soft"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
