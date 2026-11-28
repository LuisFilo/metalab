import type { Metadata } from "next";
import { BookOpen } from "lucide-react";
import { Shell } from "@/components/Shell";
import { Guide } from "@/components/guide/Guide";

export const metadata: Metadata = {
  title: "Guía visual | MetaLab",
  description: "Cómo funcionan las interacciones y los cinco algoritmos metaheurísticos, explicados con imágenes.",
};

export default function Page() {
  return (
    <Shell>
      <div className="topline">
        <div className="crumb">Inicio / Guía visual</div>
        <div className="pill">● Aprende jugando</div>
      </div>
      <div className="eyebrow" style={{ color: "#718096" }}>
        GUÍA RÁPIDA <BookOpen size={12} style={{ display: "inline", verticalAlign: "middle" }} />
      </div>
      <h1 className="page-title">Cómo se usa y cómo funciona</h1>
      <p className="lead">
        Antes de entrar a los laboratorios, descubre qué hacen los controles y entiende la idea de cada
        algoritmo con dibujos, ejemplos y comparaciones sencillas.
      </p>
      <Guide />
    </Shell>
  );
}
