import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[60dvh] max-w-xl flex-col items-center justify-center px-4 text-center">
      <p className="text-xs font-bold uppercase tracking-[0.18em] text-magenta">
        ERROR 404
      </p>
      <h1 className="mt-2 font-serif text-3xl font-bold text-gold sm:text-4xl">
        No encontramos esa página
      </h1>
      <p className="mt-2 text-sm text-cream/85">
        Puede que el enlace haya cambiado, pero puedes volver al inicio o revisar
        los eventos de esta semana.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link href="/" className="btn-gold">
          VOLVER AL INICIO
        </Link>
        <Link href="/eventos" className="btn-magenta-outline">
          VER EVENTOS
        </Link>
      </div>
    </div>
  );
}
