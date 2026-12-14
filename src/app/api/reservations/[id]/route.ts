import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin, verifySameOrigin } from "@/lib/security";
import { reservationStatusUpdateSchema } from "@/lib/validations";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function PATCH(request: Request, context: RouteContext) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Origen de solicitud inválido." }, { status: 403 });
  }

  const gate = await requireAdmin();
  if (!gate.authorized) return gate.response;

  try {
    const { id } = await context.params;
    const body = await request.json();
    const parsed = reservationStatusUpdateSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Estado de reserva inválido." },
        { status: 400 }
      );
    }

    const reservation = await prisma.reservation.update({
      where: { id },
      data: { status: parsed.data.status },
      include: {
        event: { select: { id: true, title: true } },
      },
    });

    return NextResponse.json({ reservation });
  } catch {
    return NextResponse.json(
      { error: "Reserva no encontrada." },
      { status: 404 }
    );
  }
}

export async function DELETE(request: Request, context: RouteContext) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Origen de solicitud inválido." }, { status: 403 });
  }

  const gate = await requireAdmin();
  if (!gate.authorized) return gate.response;

  try {
    const { id } = await context.params;
    await prisma.reservation.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Reserva no encontrada." },
      { status: 404 }
    );
  }
}
