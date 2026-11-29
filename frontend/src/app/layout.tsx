import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.FRONTEND_URL || "https://panel.oracon.com"),
  title: {
    default: "ORACON — Monitoreo de Buzón Electrónico SUNAT y SUNAFIL",
    template: "%s | ORACON BES",
  },
  description: "Plataforma de monitoreo automatizado de notificaciones y buzón electrónico de SUNAT y SUNAFIL para Estudio Contable ORACON.",
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    type: "website",
    locale: "es_PE",
    siteName: "ORACON BES",
    title: "ORACON — Monitoreo de Buzón Electrónico SUNAT y SUNAFIL",
    description: "Plataforma centralizada de monitoreo automatizado de notificaciones tributarias y laborales.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased dark`}
    >
      <body className="h-full w-full bg-[#090d16] text-gray-100 overflow-hidden font-sans">
        {children}
      </body>
    </html>
  );
}
