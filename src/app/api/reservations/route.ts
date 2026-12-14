import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin, verifySameOrigin } from "@/lib/security";
import { checkRateLimit, extractClientIp } from "@/lib/rate-limit";
import { reservationFormSchema } from "@/lib/validations";
import { sanitizeOptionalText, sanitizePhone, sanitizeText } from "@/lib/sanitize";

export async function GET() {
  const gate = await requireAdmin();
  if (!gate.authorized) return gate.response;

  const reservations = await prisma.reservation.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      event: { select: { id: true, title: true } },
    },
  });

  return NextResponse.json({ reservations });
}

export async function POST(request: Request) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json(
      { error: "Origen de solicitud inválido." },
      { status: 403 }
    );
  }

  const ip = extractClientIp(request.headers);
  const rate = checkRateLimit("reservations", ip);
  if (!rate.allowed) {
    return NextResponse.json(
      {
        error: `Demasiadas solicitudes de reserva. Intenta nuevamente en ${rate.retryAfterSeconds} segundos.`,
      },
      {
        status: 429,
        headers: { "Retry-After": String(rate.retryAfterSeconds) },
      }
    );
  }

  try {
    const body = await request.json();
    const parsed = reservationFormSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ||
            "Revisa los datos ingresados en el formulario.",
        },
        { status: 400 }
      );
    }

    const combinedIso = `${parsed.data.date}T${parsed.data.time}:00-03:00`;
    const reservationDate = new Date(combinedIso);
    if (Number.isNaN(reservationDate.getTime())) {
      return NextResponse.json(
        { error: "Fecha u hora de reserva inválida." },
        { status: 400 }
      );
    }

    let validEventId: string | null = null;
    if (parsed.data.eventId && parsed.data.eventId.length > 0) {
      const ev = await prisma.event.findFirst({
        where: { id: parsed.data.eventId, active: true },
        select: { id: true },
      });
      validEventId = ev?.id ?? null;
    }

    const reservation = await prisma.reservation.create({
      data: {
        customerName: sanitizeText(parsed.data.customerName),
        phone: sanitizePhone(parsed.data.phone),
        date: reservationDate,
        guests: parsed.data.guests,
        notes: sanitizeOptionalText(parsed.data.notes),
        eventId: validEventId,
      },
      include: {
        event: { select: { id: true, title: true } },
      },
    });

    return NextResponse.json({ reservation }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "No pudimos guardar tu reserva. Intenta nuevamente." },
      { status: 500 }
    );
  }
}
