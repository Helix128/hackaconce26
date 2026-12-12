import type { ReactNode } from "react";

export const metadata = {
  title: "Diip · demo local",
  description: "Demo local: el tutor decide por versión y el niño elige entre lo aprobado.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es">
      <body style={{ margin: 0, fontFamily: "Arial, Helvetica, sans-serif", background: "#fff", color: "#111" }}>
        {children}
      </body>
    </html>
  );
}
