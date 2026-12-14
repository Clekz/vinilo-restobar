import { PrismaClient, MenuCategory, ReservationStatus } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Sincronizando datos iniciales de Vinilo Restobar (Lautaro)...");

  // 1. Admin User
  const adminEmail = (
    process.env.ADMIN_SEED_EMAIL || "admin@vinilo.pub"
  ).toLowerCase();
  const adminPassword = process.env.ADMIN_SEED_PASSWORD || "ViniloAdmin2026!";
  const passwordHash = await bcrypt.hash(adminPassword, 12);

  await prisma.adminUser.upsert({
    where: { email: adminEmail },
    update: { passwordHash, role: "ADMIN" },
    create: {
      email: adminEmail,
      passwordHash,
      role: "ADMIN",
    },
  });

  // 2. Events — Tono directo, claro y cercano
  const eventsData = [
    {
      title: "BINGO MUSICAL",
      schedule: "Miércoles y Jueves • 21:00 hrs",
      description:
        "Premios, humor y canciones para pasarlo bien en grupo toda la noche.",
      category: "BINGO",
      isFeatured: true,
      active: true,
      sortOrder: 1,
    },
    {
      title: "KARAOKE & DJ NIGHT",
      schedule: "Viernes • Desde las 23:00 hrs",
      description:
        "Ven a cantar tus temas favoritos con DJ Sergio Avello y buena onda.",
      category: "KARAOKE",
      isFeatured: true,
      active: true,
      sortOrder: 2,
    },
    {
      title: "BANDAS EN VIVO & TRIBUTOS",
      schedule: "Sábado • 22:30 hrs",
      description:
        "Clásicos del rock y pop con bandas invitadas para cantar y disfrutar.",
      category: "MÚSICA EN VIVO",
      isFeatured: true,
      active: true,
      sortOrder: 3,
    },
    {
      title: "NOCHE DE DESPECHADAS",
      schedule: "Viernes Especial • 22:00 hrs",
      description:
        "Animada por Sol Noris. Temas para cantar a todo pulmón, buenos tragos y promos en barra.",
      category: "ESPECIAL",
      isFeatured: false,
      active: true,
      sortOrder: 4,
    },
    {
      title: "GUERRA DE SEXOS",
      schedule: "Sábado Especial • 22:00 hrs",
      description:
        "Equipo Ellas vs Equipo Ellos. Concursos entretenidos, premios en tragos y música toda la noche.",
      category: "FIESTA",
      isFeatured: false,
      active: true,
      sortOrder: 5,
    },
    {
      title: "SORPRESA O CASTIGO",
      schedule: "Sábado • Desde las 21:00 hrs",
      description:
        "Juegos en escenario, risas, tragos especiales y el mejor ambiente del centro de Lautaro.",
      category: "SHOW",
      isFeatured: false,
      active: true,
      sortOrder: 6,
    },
  ];

  let bingoEventId: string | undefined;
  let karaokeEventId: string | undefined;

  for (const ev of eventsData) {
    const existing = await prisma.event.findFirst({
      where: { title: ev.title },
    });
    const record = existing
      ? await prisma.event.update({
          where: { id: existing.id },
          data: {
            schedule: ev.schedule,
            description: ev.description,
            category: ev.category,
            isFeatured: ev.isFeatured,
            sortOrder: ev.sortOrder,
          },
        })
      : await prisma.event.create({ data: ev });

    if (ev.title === "BINGO MUSICAL") bingoEventId = record.id;
    if (ev.title === "KARAOKE & DJ NIGHT") karaokeEventId = record.id;
  }

  // 3. Menu Items — Descripciones directas y apetitosas
  const menuItems = [
    // Tragos y Cócteles
    {
      name: "Vinilo Sour",
      description:
        "Pisco reservado 40°, limón recién exprimido, toque de hibisco y amargo de angostura.",
      price: 6500,
      category: MenuCategory.TRAGOS_DE_AUTOR,
      available: true,
      imageUrl: "/images/menu-cocktail.jpg",
    },
    {
      name: "Negroni Ahumado",
      description:
        "Gin, vermut rosso, bitter italiano y un toque de romero ahumado al momento.",
      price: 7900,
      category: MenuCategory.TRAGOS_DE_AUTOR,
      available: true,
      imageUrl: "/images/menu-cocktail.jpg",
    },
    {
      name: "Sunset Maracuyá",
      description:
        "Vodka, pulpa natural de maracuyá, licor de saúco y espuma fresca de pomelo.",
      price: 7200,
      category: MenuCategory.TRAGOS_DE_AUTOR,
      available: true,
      imageUrl: "/images/menu-cocktail.jpg",
    },
    {
      name: "Despecho Mule",
      description:
        "Vodka, ginger beer, jugo de limón y frutos rojos bien helados.",
      price: 6900,
      category: MenuCategory.TRAGOS_DE_AUTOR,
      available: true,
      imageUrl: "/images/menu-cocktail.jpg",
    },
    // Cervezas
    {
      name: "Schop Kunstmann Torobayo 500cc",
      description:
        "Clásica cerveza valdiviana de barril, bien fría y suave al paladar.",
      price: 5500,
      category: MenuCategory.CERVEZAS,
      available: true,
      imageUrl: "/images/menu-beer.jpg",
    },
    {
      name: "Schop Austral Calafate 500cc",
      description:
        "Cerveza artesanal del sur con toque refrescante de calafate.",
      price: 5900,
      category: MenuCategory.CERVEZAS,
      available: true,
      imageUrl: "/images/menu-beer.jpg",
    },
    {
      name: "Stout Negra de Barril 500cc",
      description:
        "Cerveza negra cremosa con notas suaves a café tostado y cacao.",
      price: 5800,
      category: MenuCategory.CERVEZAS,
      available: true,
      imageUrl: "/images/menu-beer.jpg",
    },
    {
      name: "Balde 5 Botellines (Corona / Royal)",
      description:
        "Cinco cervezas bien heladas en hielo con limón para compartir en mesa.",
      price: 18900,
      category: MenuCategory.CERVEZAS,
      available: true,
      imageUrl: "/images/menu-beer.jpg",
    },
    // Tablas
    {
      name: "Tabla Vinilo (3–4 personas)",
      description:
        "Lomo salteado al merquén, quesos, aceitunas, pan tostado, guacamole y pebre casero.",
      price: 24900,
      category: MenuCategory.TABLAS,
      available: true,
      imageUrl: "/images/menu-tabla.jpg",
    },
    {
      name: "Tabla Criolla Lautaro (2–3 personas)",
      description:
        "Churrasco a la plancha, longaniza ahumada, papas rústicas, queso fundido y salsa de ajo.",
      price: 19900,
      category: MenuCategory.TABLAS,
      available: true,
      imageUrl: "/images/menu-tabla.jpg",
    },
    {
      name: "Tabla Mar & Tierra (3–4 personas)",
      description:
        "Camarones al pil-pil, tiras de lomo, aros de calamar crocantes, salsa tártara y palta.",
      price: 27900,
      category: MenuCategory.TABLAS,
      available: true,
      imageUrl: "/images/menu-tabla.jpg",
    },
    {
      name: "Chorrillana Vinilo",
      description:
        "Papas fritas caseras, carne picada a la plancha, cebolla caramelizada y dos huevos fritos.",
      price: 16900,
      category: MenuCategory.TABLAS,
      available: true,
      imageUrl: "/images/menu-tabla.jpg",
    },
    // Comida
    {
      name: "Burger Doble Vinilo",
      description:
        "Doble hamburguesa de vacuno, doble queso cheddar, tocino crocante, cebolla caramelizada y papas fritas.",
      price: 11900,
      category: MenuCategory.COMIDA,
      available: true,
      imageUrl: "/images/menu-food.jpg",
    },
    {
      name: "Churrasco Italiano",
      description:
        "Carne a la plancha en pan frica calentito, palta molida, tomate fresco y mayo casera.",
      price: 10500,
      category: MenuCategory.COMIDA,
      available: true,
      imageUrl: "/images/menu-food.jpg",
    },
    {
      name: "Quesadillas de Pollo al Merquén",
      description:
        "Tortillas doradas rellenas de pollo, queso fundido, pimentón asado, guacamole y crema ácida.",
      price: 9900,
      category: MenuCategory.COMIDA,
      available: true,
      imageUrl: "/images/menu-food.jpg",
    },
    {
      name: "Papas Vinilo Cheddar & Tocino",
      description:
        "Porción grande de papas rústicas con salsa de queso cheddar tibio, tocino y ciboulette.",
      price: 8900,
      category: MenuCategory.COMIDA,
      available: true,
      imageUrl: "/images/menu-food.jpg",
    },
  ];

  // Clear old renamed items if seed runs again on local dev cleanly
  const existingMenuCount = await prisma.menuItem.count();
  if (existingMenuCount === 0) {
    await prisma.menuItem.createMany({ data: menuItems });
  } else {
    // Update matching items by index/name so copy stays clean and current
    const existingList = await prisma.menuItem.findMany({
      orderBy: { createdAt: "asc" },
    });
    for (let i = 0; i < menuItems.length; i++) {
      const target = menuItems[i]!;
      const existing = existingList[i];
      if (existing) {
        await prisma.menuItem.update({
          where: { id: existing.id },
          data: {
            name: target.name,
            description: target.description,
            price: target.price,
            category: target.category,
            imageUrl: target.imageUrl,
          },
        });
      } else {
        await prisma.menuItem.create({ data: target });
      }
    }
  }

  // 4. Sample Reservations (only if empty)
  const existingReservations = await prisma.reservation.count();
  if (existingReservations === 0) {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(21, 0, 0, 0);

    const friday = new Date();
    friday.setDate(friday.getDate() + 2);
    friday.setHours(22, 30, 0, 0);

    await prisma.reservation.createMany({
      data: [
        {
          customerName: "Camila Morales",
          phone: "+56 9 8412 3309",
          date: tomorrow,
          guests: 4,
          notes: "Mesa cerca del escenario para el Bingo Musical.",
          status: ReservationStatus.CONFIRMED,
          eventId: bingoEventId ?? null,
        },
        {
          customerName: "Matías Riffo",
          phone: "+56 9 7654 1120",
          date: friday,
          guests: 6,
          notes: "Celebración de cumpleaños.",
          status: ReservationStatus.PENDING,
          eventId: karaokeEventId ?? null,
        },
      ],
    });
  }

  console.log(`Seed completado para Vinilo Restobar. Admin: ${adminEmail}`);
}

main()
  .catch((e) => {
    console.error("Error en seed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
