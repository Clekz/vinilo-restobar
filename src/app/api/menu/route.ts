import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin, verifySameOrigin } from "@/lib/security";
import { menuItemInputSchema } from "@/lib/validations";
import { sanitizeImageUrl, sanitizeText } from "@/lib/sanitize";

export async function GET() {
  const items = await prisma.menuItem.findMany({
    orderBy: [{ category: "asc" }, { price: "asc" }],
  });
  return NextResponse.json({ items });
}

export async function POST(request: Request) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Origen de solicitud inválido." }, { status: 403 });
  }

  const gate = await requireAdmin();
  if (!gate.authorized) return gate.response;

  try {
    const body = await request.json();
    const parsed = menuItemInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Datos del producto inválidos." },
        { status: 400 }
      );
    }

    const item = await prisma.menuItem.create({
      data: {
        name: sanitizeText(parsed.data.name),
        description: sanitizeText(parsed.data.description),
        price: parsed.data.price,
        category: parsed.data.category,
        available: parsed.data.available,
        imageUrl: sanitizeImageUrl(parsed.data.imageUrl),
      },
    });

    revalidatePath("/");
    revalidatePath("/carta");

    return NextResponse.json({ item }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "No se pudo crear el producto en la carta." },
      { status: 500 }
    );
  }
}
