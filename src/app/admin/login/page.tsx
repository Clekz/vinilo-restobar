import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { LoginForm } from "@/components/admin/LoginForm";

export const metadata: Metadata = {
  title: "Iniciar Sesión — Administración",
  robots: { index: false, follow: false },
};

export default async function AdminLoginPage() {
  const session = await auth();
  if (session?.user) {
    redirect("/admin");
  }

  return (
    <div className="mx-auto flex min-h-[75dvh] max-w-7xl items-center justify-center px-4 py-12 sm:px-6">
      <div className="w-full">
        <LoginForm />
      </div>
    </div>
  );
}
