# Vinilo Restobar — Lautaro, Chile

Aplicación web full-stack, segura y optimizada con enfoque **Mobile-First** para **Vinilo Restobar** (`@vinilo.pub`), ubicado en **Manuel Montt 225, Lautaro, Región de La Araucanía, Chile**.

## Stack Tecnológico

- **Framework:** Next.js 15 (App Router) + TypeScript estricto (`strict: true`)
- **Estilos:** Tailwind CSS (Mobile-First, paleta oscura `#0F0F10`, dorado `#F2C15A`, burdeo `#3B0D18` / `#631A2B`, acentos rosados `#E11D63` y crema `#DDD2B4`)
- **Tipografía:** `Playfair Display` + `Plus Jakarta Sans` vía `next/font/google`
- **Base de Datos y ORM:** PostgreSQL + Prisma ORM (`Event`, `MenuItem`, `Reservation`, `AdminUser`)
- **Formularios y Validación:** React Hook Form + Zod (cliente y servidor) + sanitización anti-XSS
- **Autenticación Admin:** Auth.js (`next-auth` v5) con sesiones JWT firmadas, cookies HTTP-only y contraseñas encriptadas con `bcryptjs`
- **Reservas rápidas:** Botones directos a WhatsApp (`wa.me`) con mensaje prellenado en todo el sitio + formulario simplificado en `/reservas` conectado a PostgreSQL

---

## Estructura de Carpetas

```text
├── prisma/
│   ├── schema.prisma            # Modelos Event, MenuItem, Reservation y AdminUser
│   └── seed.ts                  # Carga inicial de eventos, carta CLP, reservas y admin
├── public/images/               # Logo oficial de Vinilo Restobar y fotografías locales
├── scripts/
│   └── local-postgres.mjs       # Servidor PostgreSQL local (sin Docker ni permisos de sistema)
├── src/
│   ├── app/
│   │   ├── icon.png             # Favicon oficial de Vinilo Restobar
│   │   ├── page.tsx             # Inicio: Hero directo, "Esta semana en Vinilo" y lo más pedido
│   │   ├── eventos/page.tsx     # Toda la programación unificada (bingos, karaoke, bandas, fiestas)
│   │   ├── carta/page.tsx       # Carta digital filtrable por categoría con precios en CLP
│   │   ├── reservas/page.tsx    # Acceso rápido por WhatsApp + formulario simple de reserva
│   │   ├── contacto/page.tsx    # Mapa Manuel Montt 225, horarios, WhatsApp e Instagram
│   │   ├── admin/
│   │   │   ├── login/page.tsx   # Acceso protegido para administradores
│   │   │   └── page.tsx         # Panel CRUD: Reservas, Eventos y Carta
│   │   ├── api/                 # API Routes con Zod, verificación de origen y rate limiting
│   │   ├── sitemap.ts           # Sitemap dinámico SEO
│   │   └── robots.ts            # Reglas de indexación
│   ├── components/              # Componentes modulares (layout, home, menu, reservations, admin)
│   ├── lib/                     # Prisma singleton, Auth.js, Zod, rate-limit, sanitización y formatos
│   └── middleware.ts            # Protección de rutas /admin/*
├── docker-compose.yml           # Alternativa PostgreSQL 16 en Docker
├── next.config.ts               # Cabeceras de seguridad (CSP, HSTS, X-Frame-Options, etc.)
└── .env.example                 # Plantilla de variables de entorno
```

---

## Variables de Entorno

Copia `.env.example` a `.env` y configura tus valores (especialmente `NEXT_PUBLIC_WHATSAPP_PHONE` con el número real del local):

```bash
cp .env.example .env
```

| Variable | Descripción |
| --- | --- |
| `DATABASE_URL` | Cadena de conexión PostgreSQL (local, Docker, Supabase o Neon) |
| `AUTH_SECRET` | Secreto aleatorio de ≥ 32 caracteres para sesiones Auth.js (`openssl rand -base64 32`) |
| `AUTH_URL` | URL pública (`http://localhost:3000` en local o dominio en Vercel) |
| `AUTH_TRUST_HOST` | `true` detrás de proxy (Vercel / localhost) |
| `ADMIN_SEED_EMAIL` | Correo inicial del administrador |
| `ADMIN_SEED_PASSWORD` | Contraseña inicial del administrador (cámbiala antes de producción) |
| `NEXT_PUBLIC_SITE_URL` | URL canónica para metadatos y `sitemap.xml` |
| `NEXT_PUBLIC_WHATSAPP_PHONE` | Número de WhatsApp del local sin `+` (ej. `56987654321`) |

---

## Levantar en Local

```bash
npm install
npm run db:generate
```

1. **Arrancar PostgreSQL local** (terminal 1):
   ```bash
   npm run db:local
   ```
   *(Alternativa con Docker: `docker compose up -d`)*
2. **Sincronizar tablas y datos iniciales** (terminal 2):
   ```bash
   npm run db:push
   npm run db:seed
   ```
3. **Correr la aplicación:**
   ```bash
   npm run dev
   ```
   o en modo producción:
   ```bash
   npm run build
   npm run start
   ```

---

## Despliegue en Vercel + Supabase / Neon

1. Crea una base de datos PostgreSQL en **Supabase** o **Neon** y copia la `DATABASE_URL`.
2. Importa el repositorio en **Vercel** y carga las variables de entorno de `.env.example`.
3. Ejecuta una vez el push del esquema y el seed apuntando a producción:
   ```bash
   DATABASE_URL="tu-url-de-produccion" npx prisma db push
   DATABASE_URL="tu-url-de-produccion" npm run db:seed
   ```
