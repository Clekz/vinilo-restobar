import type { Metadata, Viewport } from "next";
import { Playfair_Display, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { VENUE_INFO } from "@/lib/format";

const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-playfair",
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const viewport: Viewport = {
  themeColor: "#0F0F10",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Vinilo Restobar | Pub y Restobar en Lautaro, Chile",
    template: "%s | Vinilo Restobar — Lautaro",
  },
  description:
    "Buena música, tragos, tablas y el mejor ambiente en el centro de Lautaro. Encuéntranos en Manuel Montt 225 y reserva tu mesa por WhatsApp.",
  keywords: [
    "Vinilo Restobar",
    "Vinilo.pub",
    "pub en Lautaro",
    "restobar Lautaro",
    "bar en Lautaro",
    "tragos y tablas Lautaro",
    "bingo musical Lautaro",
    "karaoke Lautaro",
    "Manuel Montt 225",
  ],
  authors: [{ name: "Vinilo Restobar" }],
  creator: "Vinilo Restobar",
  openGraph: {
    type: "website",
    locale: "es_CL",
    url: siteUrl,
    siteName: "Vinilo Restobar",
    title: "Vinilo Restobar | Buena música, tragos y tablas en Lautaro",
    description:
      "Buena música, tragos, tablas y el mejor ambiente en el centro de Lautaro (Manuel Montt 225).",
    images: [
      {
        url: "/images/hero-turntable.jpg",
        width: 1280,
        height: 720,
        alt: "Vinilo Restobar en Manuel Montt 225, Lautaro",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Vinilo Restobar | Lautaro, Chile",
    description:
      "Buena música, tragos, tablas y el mejor ambiente en el centro de Lautaro.",
    images: ["/images/hero-turntable.jpg"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "BarOrPub",
  name: "Vinilo Restobar",
  image: `${siteUrl}/images/logo-vinilo.png`,
  url: siteUrl,
  servesCuisine: ["Chilena", "Cócteles", "Tablas", "Restobar"],
  priceRange: "$$",
  address: {
    "@type": "PostalAddress",
    streetAddress: "Manuel Montt 225",
    addressLocality: "Lautaro",
    addressRegion: "La Araucanía",
    addressCountry: "CL",
  },
  sameAs: [VENUE_INFO.instagramUrl, VENUE_INFO.facebookUrl],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es-CL"
      className={`${playfair.variable} ${plusJakarta.variable}`}
    >
      <body className="flex min-h-dvh flex-col bg-charcoal font-sans text-white antialiased">
        <a
          href="#contenido-principal"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-gold focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-charcoal"
        >
          Ir al contenido principal
        </a>
        <Navbar />
        <main id="contenido-principal" className="flex-1">
          {children}
        </main>
        <Footer />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </body>
    </html>
  );
}
