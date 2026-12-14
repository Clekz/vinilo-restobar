"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Lock, AlertCircle, Loader2 } from "lucide-react";
import { loginSchema, type LoginValues } from "@/lib/validations";
import { BrandLogo } from "@/components/layout/BrandLogo";

export function LoginForm() {
  const router = useRouter();
  const [authError, setAuthError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = async (values: LoginValues) => {
    setAuthError(null);
    const result = await signIn("credentials", {
      email: values.email,
      password: values.password,
      redirect: false,
    });

    if (!result || result.error) {
      setAuthError(
        "Credenciales incorrectas o demasiados intentos fallidos. Verifica tus datos."
      );
      return;
    }

    router.push("/admin");
    router.refresh();
  };

  return (
    <div className="mx-auto max-w-md rounded-2xl border border-burgundy-border bg-charcoal-elevated p-6 shadow-2xl sm:p-8">
      <div className="flex flex-col items-center text-center">
        <BrandLogo size={80} className="h-20 w-20" priority />
        <p className="mt-4 text-[11px] font-bold uppercase tracking-[0.18em] text-magenta">
          ACCESO PRIVADO
        </p>
        <h1 className="mt-1 font-serif text-2xl font-bold text-gold">
          Panel Vinilo Restobar
        </h1>
        <p className="mt-1.5 text-xs text-cream-muted">
          Administra eventos de la semana, carta y reservas de mesa.
        </p>
      </div>

      {authError && (
        <div
          role="alert"
          className="mt-5 flex items-start gap-2 rounded-lg border border-magenta bg-magenta/15 p-3 text-xs text-white"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-magenta-soft" />
          <span>{authError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-6 space-y-4">
        <div>
          <label
            htmlFor="admin-email"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-cream"
          >
            Correo electrónico
          </label>
          <input
            id="admin-email"
            type="email"
            autoComplete="email"
            placeholder="admin@vinilo.pub"
            className="input-dark"
            {...register("email")}
          />
          {errors.email && (
            <p className="mt-1 text-xs text-magenta-soft">
              {errors.email.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="admin-password"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-cream"
          >
            Contraseña
          </label>
          <input
            id="admin-password"
            type="password"
            autoComplete="current-password"
            placeholder="••••••••••••"
            className="input-dark"
            {...register("password")}
          />
          {errors.password && (
            <p className="mt-1 text-xs text-magenta-soft">
              {errors.password.message}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="btn-gold mt-2 w-full py-3"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              INGRESANDO...
            </>
          ) : (
            <>
              <Lock className="h-4 w-4" aria-hidden="true" />
              INICIAR SESIÓN
            </>
          )}
        </button>
      </form>
    </div>
  );
}
