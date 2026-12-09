import type { Metadata } from "next";
import type { ReactNode } from "react";
import { DM_Sans, Space_Grotesk } from "next/font/google";
import "./globals.css";
import "./esqueleto.css";
import { Cabecera } from "../components/Cabecera";
import { Proveedores } from "../components/Proveedores";
import { API_NEXO } from "../lib/config";
import styles from "./layout.module.css";

// Paso 35: next/font descarga las fuentes en el build y las sirve desde el mismo dominio (sin pedirlas a Google
// en cada visita). Cada una crea una variable CSS que globals.css usa en --nexo-fuente-texto y --nexo-fuente-titulo.
const dmSans = DM_Sans({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--fuente-dm-sans" });
const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--fuente-space-grotesk",
});

export const metadata: Metadata = {
  title: "NEXO · Central de héroes",
  description: "Forma tu escuadrón y asígnalo a una misión.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es" className={`${dmSans.variable} ${spaceGrotesk.variable}`}>
      <body>
        <Proveedores>
          <Cabecera />
          {children}
        </Proveedores>
        <footer className={styles.pie}>
          <span className={styles.marca}>NEXO</span>
          <p>Reto 04 · Frontend Universidad de Caldas · Personajes originales</p>
          <a href={API_NEXO} target="_blank" rel="noreferrer">
            Explorar API ↗
          </a>
        </footer>
      </body>
    </html>
  );
}