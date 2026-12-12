import type { ReactNode } from "react";
import "./styles/diip.css";

export const metadata = {
  title: "Diip · demo local",
  description: "Demo local: el tutor decide por versión y el niño elige entre lo aprobado.",
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#030921",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
