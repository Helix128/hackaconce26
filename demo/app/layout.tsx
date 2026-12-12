import type { ReactNode } from "react";
import type { Viewport } from "next";
import localFont from "next/font/local";
import "./diip.css";

// DM Sans variable (OFL 1.1, licencia en docs/presentacion/diip-v2/fuentes.zip), copia local:
// la demo funciona sin red, también al compilar.
const dmSans = localFont({
  src: "./fonts/DMSans-var.woff2",
  weight: "100 1000",
  display: "swap",
  variable: "--font-diip",
});

export const metadata = {
  title: "Diip · demo local",
  description: "Demo local: el tutor decide por versión y el niño elige entre lo aprobado.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#030921",
  colorScheme: "dark",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es" className={dmSans.variable}>
      <body>{children}</body>
    </html>
  );
}
