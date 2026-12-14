"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  CheckCircle2,
  Calendar,
  Clock,
  Users,
  Phone,
  MessageCircle,
  Loader2,
  AlertCircle,
} from "lucide-react";
import {
  reservationFormSchema,
  type ReservationFormValues,
} from "@/lib/validations";
import { buildWhatsAppUrl, VENUE_INFO } from "@/lib/format";

interface SelectableEvent {
  id: string;
  title: string;
  schedule: string;
}

interface ReservationFormProps {
  events: SelectableEvent[];
  defaultEventId?: string;
}

interface ConfirmedReservation {
  id: string;
  customerName: string;
  phone: string;
  date: string;
  guests: number;
  notes: string | null;
  eventTitle: string | null;
}

const TIME_SLOTS = [
  "19:30",
  "20:00",
  "20:30",
  "21:00",
  "21:30",
  "22:00",
  "22:30",
  "23:00",
  "23:30",
  "00:00",
];

function getTodayDateString(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function ReservationForm({
  events,
  defaultEventId = "",
}: ReservationFormProps) {
  const [serverError, setServerError] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState<ConfirmedReservation | null>(null);

  const defaultEvent = events.find((e) => e.id === defaultEventId);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ReservationFormValues>({
    resolver: zodResolver(reservationFormSchema),
    defaultValues: {
      customerName: "",
      phone: "+56 9 ",
      date: getTodayDateString(),
      time: "21:00",
      guests: 4,
      eventId: defaultEventId,
      notes: defaultEvent ? `Para ${defaultEvent.title}` : "",
    },
  });

  const selectedEventId = watch("eventId");

  const handleQuickEventPick = (ev: SelectableEvent) => {
    if (selectedEventId === ev.id) {
      setValue("eventId", "");
      setValue("notes", "");
    } else {
      setValue("eventId", ev.id);
      setValue("notes", `Para ${ev.title} (${ev.schedule})`);
    }
  };

  const onSubmit = async (data: ReservationFormValues) => {
    setServerError(null);
    try {
      const response = await fetch("/api/reservations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const payload = await response.json();

      if (!response.ok) {
        setServerError(
          payload.error ||
            "No pudimos guardar tu reserva. Revisa los datos e intenta de nuevo."
        );
        return;
      }

      setConfirmed({
        id: payload.reservation.id,
        customerName: payload.reservation.customerName,
        phone: payload.reservation.phone,
        date: `${data.date} a las ${data.time} hrs`,
        guests: payload.reservation.guests,
        notes: payload.reservation.notes ?? null,
        eventTitle: payload.reservation.event?.title ?? null,
      });
    } catch {
      setServerError(
        "Hubo un problema de conexión. Intenta nuevamente o escríbenos directo por WhatsApp."
      );
    }
  };

  if (confirmed) {
    const shortCode = confirmed.id.slice(-6).toUpperCase();
    const extraDetail = confirmed.notes
      ? ` — Nota: ${confirmed.notes}`
      : confirmed.eventTitle
      ? ` — Evento: ${confirmed.eventTitle}`
      : "";
    const waMessage = `Hola, quiero confirmar mi reserva en Vinilo (#${shortCode}): ${confirmed.customerName}, ${confirmed.guests} personas, el ${confirmed.date}${extraDetail}.`;

    return (
      <div
        role="status"
        aria-live="polite"
        className="rounded-2xl border border-gold/50 bg-burgundy/65 p-6 sm:p-8"
      >
        <div className="flex items-center gap-3">
          <CheckCircle2
            className="h-9 w-9 shrink-0 text-gold"
            aria-hidden="true"
          />
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-magenta-soft">
              RESERVA RECIBIDA • #{shortCode}
            </p>
            <h2 className="font-serif text-2xl font-bold text-white">
              ¡Listo, ya anotamos tu mesa!
            </h2>
          </div>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-cream/90">
          Gracias, <strong className="text-white">{confirmed.customerName}</strong>.
          Guardamos tu solicitud para{" "}
          <strong className="text-gold">{confirmed.guests} personas</strong> el{" "}
          <strong className="text-white">{confirmed.date}</strong> en{" "}
          {VENUE_INFO.address}. Si quieres confirmación al tiro, envíanos el
          resumen por WhatsApp:
        </p>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <a
            href={buildWhatsAppUrl(waMessage)}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-gold flex-1"
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            ENVIAR DATOS POR WHATSAPP
          </a>
          <button
            type="button"
            onClick={() => {
              setConfirmed(null);
              reset();
            }}
            className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-white/20 px-5 text-xs font-bold uppercase tracking-wider text-cream hover:border-gold hover:text-gold"
          >
            Nueva reserva
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="rounded-2xl border border-burgundy-border bg-charcoal-elevated p-5 sm:p-7"
    >
      <h2 className="font-serif text-xl font-bold text-gold sm:text-2xl">
        Formulario rápido de reserva
      </h2>
      <p className="mt-1 text-xs text-cream-muted sm:text-sm">
        Solo te pedimos lo justo para guardar tu mesa.
      </p>

      {serverError && (
        <div
          role="alert"
          className="mt-4 flex items-start gap-2.5 rounded-lg border border-magenta bg-magenta/15 p-3.5 text-sm text-white"
        >
          <AlertCircle
            className="mt-0.5 h-4 w-4 shrink-0 text-magenta-soft"
            aria-hidden="true"
          />
          <span>{serverError}</span>
        </div>
      )}

      <input type="hidden" {...register("eventId")} />

      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
        {/* Nombre */}
        <div className="sm:col-span-2">
          <label
            htmlFor="customerName"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-cream"
          >
            Tu nombre *
          </label>
          <input
            id="customerName"
            type="text"
            autoComplete="name"
            placeholder="Ej. Camila Morales"
            className="input-dark"
            aria-invalid={Boolean(errors.customerName)}
            {...register("customerName")}
          />
          {errors.customerName && (
            <p className="mt-1 text-xs text-magenta-soft">
              {errors.customerName.message}
            </p>
          )}
        </div>

        {/* WhatsApp */}
        <div>
          <label
            htmlFor="phone"
            className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-cream"
          >
            <Phone className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
            WhatsApp *
          </label>
          <input
            id="phone"
            type="tel"
            autoComplete="tel"
            placeholder="+56 9 8765 4321"
            className="input-dark"
            aria-invalid={Boolean(errors.phone)}
            {...register("phone")}
          />
          {errors.phone && (
            <p className="mt-1 text-xs text-magenta-soft">
              {errors.phone.message}
            </p>
          )}
        </div>

        {/* Cantidad de personas */}
        <div>
          <label
            htmlFor="guests"
            className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-cream"
          >
            <Users className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
            Personas *
          </label>
          <input
            id="guests"
            type="number"
            min={1}
            max={20}
            className="input-dark"
            aria-invalid={Boolean(errors.guests)}
            {...register("guests", { valueAsNumber: true })}
          />
          {errors.guests && (
            <p className="mt-1 text-xs text-magenta-soft">
              {errors.guests.message}
            </p>
          )}
        </div>

        {/* Fecha */}
        <div>
          <label
            htmlFor="date"
            className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-cream"
          >
            <Calendar className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
            Fecha *
          </label>
          <input
            id="date"
            type="date"
            min={getTodayDateString()}
            className="input-dark"
            aria-invalid={Boolean(errors.date)}
            {...register("date")}
          />
          {errors.date && (
            <p className="mt-1 text-xs text-magenta-soft">
              {errors.date.message}
            </p>
          )}
        </div>

        {/* Hora */}
        <div>
          <label
            htmlFor="time"
            className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-cream"
          >
            <Clock className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
            Hora *
          </label>
          <select
            id="time"
            className="input-dark"
            aria-invalid={Boolean(errors.time)}
            {...register("time")}
          >
            {TIME_SLOTS.map((slot) => (
              <option key={slot} value={slot}>
                {slot} hrs
              </option>
            ))}
          </select>
          {errors.time && (
            <p className="mt-1 text-xs text-magenta-soft">
              {errors.time.message}
            </p>
          )}
        </div>

        {/* Evento o comentario opcional */}
        <div className="sm:col-span-2">
          <label
            htmlFor="notes"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-cream"
          >
            ¿Es para algún evento o quieres agregar un comentario? (opcional)
          </label>
          {events.length > 0 && (
            <div className="mb-2 flex flex-wrap gap-1.5">
              {events.slice(0, 4).map((ev) => {
                const active = selectedEventId === ev.id;
                return (
                  <button
                    key={ev.id}
                    type="button"
                    onClick={() => handleQuickEventPick(ev)}
                    className={`min-h-[36px] rounded-md px-2.5 text-[11px] font-semibold transition-colors ${
                      active
                        ? "border border-gold bg-gold/20 text-gold"
                        : "border border-white/15 bg-charcoal text-cream-muted hover:border-gold/50 hover:text-white"
                    }`}
                  >
                    {ev.title}
                  </button>
                );
              })}
            </div>
          )}
          <textarea
            id="notes"
            rows={2}
            maxLength={400}
            placeholder="Ej. Vamos al Bingo Musical, celebramos un cumpleaños..."
            className="input-dark min-h-[76px] resize-y"
            aria-invalid={Boolean(errors.notes)}
            {...register("notes")}
          />
          {errors.notes && (
            <p className="mt-1 text-xs text-magenta-soft">
              {errors.notes.message}
            </p>
          )}
        </div>
      </div>

      <div className="mt-5">
        <button
          type="submit"
          disabled={isSubmitting}
          className="btn-gold w-full py-3 text-sm"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ENVIANDO RESERVA...
            </>
          ) : (
            "RESERVAR MESA"
          )}
        </button>
      </div>
    </form>
  );
}
