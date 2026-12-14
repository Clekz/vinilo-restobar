import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin, verifySameOrigin } from "@/lib/security";
import { eventInputSchema } from "@/lib/validations";
import { sanitizeText } from "@/lib/sanitize";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const includeAll = searchParams.get("all") === "true";

  if (includeAll) {
    const gate = await requireAdmin();
    if (!gate.authorized) return gate.response;
    const events = await prisma.event.findMany({
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    });
    return NextResponse.json({ events });
  }

  const events = await prisma.event.findMany({
    where: { active: true },
    orderBy: [{ isFeatured: "desc" }, { sortOrder: "asc" }, { createdAt: "desc" }],
  });
  return NextResponse.json({ events });
}

export async function POST(request: Request) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Origen de solicitud inválido." }, { status: 403 });
  }

  const gate = await requireAdmin();
  if (!gate.authorized) return gate.response;

  try {
    const body = await request.json();
    const parsed = eventInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Datos de evento inválidos." },
        { status: 400 }
      );
    }

    const event = await prisma.event.create({
      data: {
        title: sanitizeText(parsed.data.title),
        schedule: sanitizeText(parsed.data.schedule),
        description: sanitizeText(parsed.data.description),
        category: sanitizeText(parsed.data.category).toUpperCase(),
        isFeatured: parsed.data.isFeatured,
        active: parsed.data.active,
        sortOrder: parsed.data.sortOrder,
      },
    });

    revalidatePath("/");
    revalidatePath("/eventos");
    revalidatePath("/reservas");

    return NextResponse.json({ event }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "No se pudo crear el evento." },
      { status: 500 }
    );
  }
}
