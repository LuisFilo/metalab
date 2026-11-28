import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = { title: "MetaLab | Laboratorio de Metaheurísticas", description: "Aprende y experimenta con algoritmos metaheurísticos." };
export default function RootLayout({children}:{children:React.ReactNode}) { return <html lang="es"><body>{children}</body></html>; }
