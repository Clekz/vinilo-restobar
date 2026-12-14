import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";

export async function requireAdmin() {
  const session = await auth();
  if (!session?.user) {
    return {
      authorized: false as const,
      response: NextResponse.json(
        { error: "No autorizado. Inicia sesión como administrador." },
        { status: 401 }
      ),
    };
  }
  return {
    authorized: true as const,
    session,
  };
}

export function verifySameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return true; // non-browser or same-origin navigation without Origin
  const host = request.headers.get("host");
  if (!host) return false;
  try {
    const originUrl = new URL(origin);
    return originUrl.host === host;
  } catch {
    return false;
  }
}
