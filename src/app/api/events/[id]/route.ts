import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin, verifySameOrigin } from "@/lib/security";
import { eventInputSchema } from "@/lib/validations";
import { sanitizeText } from "@/lib/sanitize";

interface RouteContext {
  params: Promise<{ id: string }>;
}

const partialEventSchema = eventInputSchema.partial();

export async function PATCH(request: Request, context: RouteContext) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Origen de solicitud inválido." }, { status: 403 });
  }

  const gate = await requireAdmin();
  if (!gate.authorized) return gate.response;

  try {
    const { id } = await context.params;
    const body = await request.json();
    const parsed = partialEventSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Datos de actualización inválidos." },
        { status: 400 }
      );
    }

    const data: Record<string, unknown> = {};
    if (parsed.data.title !== undefined) data.title = sanitizeText(parsed.data.title);
    if (parsed.data.schedule !== undefined) data.schedule = sanitizeText(parsed.data.schedule);
    if (parsed.data.description !== undefined)
      data.description = sanitizeText(parsed.data.description);
    if (parsed.data.category !== undefined)
      data.category = sanitizeText(parsed.data.category).toUpperCase();
    if (parsed.data.isFeatured !== undefined) data.isFeatured = parsed.data.isFeatured;
    if (parsed.data.active !== undefined) data.active = parsed.data.active;
    if (parsed.data.sortOrder !== undefined) data.sortOrder = parsed.data.sortOrder;

    const event = await prisma.event.update({
      where: { id },
      data,
    });

    revalidatePath("/");
    revalidatePath("/eventos");
    revalidatePath("/reservas");

    return NextResponse.json({ event });
  } catch {
    return NextResponse.json(
      { error: "Evento no encontrado o error al actualizar." },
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
    await prisma.event.delete({ where: { id } });

    revalidatePath("/");
    revalidatePath("/eventos");
    revalidatePath("/reservas");

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Evento no encontrado." },
      { status: 404 }
    );
  }
}
