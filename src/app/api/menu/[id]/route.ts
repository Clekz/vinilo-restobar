import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin, verifySameOrigin } from "@/lib/security";
import { menuItemInputSchema } from "@/lib/validations";
import { sanitizeImageUrl, sanitizeText } from "@/lib/sanitize";

interface RouteContext {
  params: Promise<{ id: string }>;
}

const partialMenuSchema = menuItemInputSchema.partial();

export async function PATCH(request: Request, context: RouteContext) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Origen de solicitud inválido." }, { status: 403 });
  }

  const gate = await requireAdmin();
  if (!gate.authorized) return gate.response;

  try {
    const { id } = await context.params;
    const body = await request.json();
    const parsed = partialMenuSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Datos inválidos." },
        { status: 400 }
      );
    }

    const data: Record<string, unknown> = {};
    if (parsed.data.name !== undefined) data.name = sanitizeText(parsed.data.name);
    if (parsed.data.description !== undefined)
      data.description = sanitizeText(parsed.data.description);
    if (parsed.data.price !== undefined) data.price = parsed.data.price;
    if (parsed.data.category !== undefined) data.category = parsed.data.category;
    if (parsed.data.available !== undefined) data.available = parsed.data.available;
    if (parsed.data.imageUrl !== undefined)
      data.imageUrl = sanitizeImageUrl(parsed.data.imageUrl);

    const item = await prisma.menuItem.update({
      where: { id },
      data,
    });

    revalidatePath("/");
    revalidatePath("/carta");

    return NextResponse.json({ item });
  } catch {
    return NextResponse.json(
      { error: "Producto no encontrado o error al actualizar." },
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
    await prisma.menuItem.delete({ where: { id } });

    revalidatePath("/");
    revalidatePath("/carta");

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Producto no encontrado." },
      { status: 404 }
    );
  }
}
