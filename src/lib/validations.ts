import { z } from "zod";

export const MENU_CATEGORY_VALUES = [
  "TRAGOS_DE_AUTOR",
  "CERVEZAS",
  "TABLAS",
  "COMIDA",
] as const;

export const RESERVATION_STATUS_VALUES = [
  "PENDING",
  "CONFIRMED",
  "CANCELLED",
] as const;

export const reservationFormSchema = z.object({
  customerName: z
    .string()
    .trim()
    .min(2, "Ingresa tu nombre completo (mínimo 2 caracteres).")
    .max(80, "El nombre es demasiado largo."),
  phone: z
    .string()
    .trim()
    .min(8, "Ingresa un número de WhatsApp o teléfono válido.")
    .max(24, "Número de teléfono demasiado largo.")
    .regex(/^[0-9+\-\s()]{8,24}$/, "Usa solo números, +, espacios o guiones."),
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Selecciona una fecha válida."),
  time: z
    .string()
    .regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Selecciona un horario válido."),
  guests: z.coerce
    .number()
    .int("Ingresa un número entero de personas.")
    .min(1, "Mínimo 1 persona.")
    .max(20, "Para grupos mayores a 20 personas contáctanos por WhatsApp."),
  eventId: z.string().trim().max(64).optional().or(z.literal("")),
  notes: z
    .string()
    .trim()
    .max(400, "Las notas no pueden superar los 400 caracteres.")
    .optional()
    .or(z.literal("")),
});

export type ReservationFormValues = z.infer<typeof reservationFormSchema>;

export const reservationStatusUpdateSchema = z.object({
  status: z.enum(RESERVATION_STATUS_VALUES),
});

export const eventInputSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, "El título debe tener al menos 3 caracteres.")
    .max(90, "El título es demasiado largo."),
  schedule: z
    .string()
    .trim()
    .min(3, "Indica día y horario del evento.")
    .max(80, "El horario es demasiado largo."),
  description: z
    .string()
    .trim()
    .min(8, "Agrega una breve descripción del evento.")
    .max(300, "La descripción no puede superar los 300 caracteres."),
  category: z
    .string()
    .trim()
    .min(2, "Indica una categoría.")
    .max(40, "La categoría es demasiado larga."),
  isFeatured: z.boolean().default(false),
  active: z.boolean().default(true),
  sortOrder: z.coerce.number().int().min(0).max(999).default(10),
});

export type EventInputValues = z.infer<typeof eventInputSchema>;

export const menuItemInputSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Ingresa el nombre del producto.")
    .max(90, "El nombre es demasiado largo."),
  description: z
    .string()
    .trim()
    .min(5, "Agrega una descripción breve.")
    .max(280, "La descripción es demasiado larga."),
  price: z.coerce
    .number()
    .int("El precio debe ser un entero en pesos chilenos (CLP).")
    .min(500, "Precio mínimo $500 CLP.")
    .max(500000, "Precio máximo $500.000 CLP."),
  category: z.enum(MENU_CATEGORY_VALUES),
  available: z.boolean().default(true),
  imageUrl: z
    .string()
    .trim()
    .max(300)
    .optional()
    .or(z.literal(""))
    .refine(
      (val) =>
        !val || val.startsWith("/images/") || val.startsWith("https://"),
      "La imagen debe ser una ruta /images/... o una URL https:// válida."
    ),
});

export type MenuItemInputValues = z.infer<typeof menuItemInputSchema>;

export const loginSchema = z.object({
  email: z.string().trim().email("Ingresa un correo electrónico válido."),
  password: z.string().min(6, "Ingresa tu contraseña."),
});

export type LoginValues = z.infer<typeof loginSchema>;
