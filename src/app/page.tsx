import Link from "next/link";
import { ArrowUpRight, Sparkles, SlidersHorizontal, StepForward, ChartNoAxesCombined, Lightbulb } from "lucide-react";
import { algorithms } from "@/data/algorithms";
import { Shell } from "@/components/Shell";

const guide = [
  { Icon: SlidersHorizontal, title: "Ajusta", text: "Cambia los parámetros del algoritmo y reinicia el experimento." },
  { Icon: StepForward, title: "Avanza", text: "Usa «Paso a paso» o «Ejecutar» para ver cada decisión." },
  { Icon: ChartNoAxesCombined, title: "Observa", text: "Mira cómo cambia la solución y su evolución en la gráfica." },
  { Icon: Lightbulb, title: "Comprende", text: "La narración explica qué hizo el algoritmo en cada iteración." },
];

export default function Home() {
  return (
    <Shell>
      <div className="topline">
        <div className="crumb">Inicio / Panel principal</div>
        <div className="pill">● Laboratorio educativo</div>
      </div>
      <section className="hero">
        <div className="eyebrow">Aprender haciendo</div>
        <h1>Explora el mundo de las<br />metaheurísticas.</h1>
        <p>
          Cinco algoritmos de optimización explicados con situaciones cotidianas. Ajusta parámetros,
          ejecuta simulaciones y descubre cómo encuentran mejores soluciones.
        </p>
        <div style={{ display: "flex", gap: 8, marginTop: 22, alignItems: "center", fontSize: 12 }}>
          <Sparkles size={15} /> 5 laboratorios interactivos <span style={{ opacity: 0.5 }}>·</span> Simulaciones didácticas
        </div>
        <Link href="/guia" className="herocta">
          Ver guía visual <ArrowUpRight size={14} />
        </Link>
      </section>

      <div className="statrow">
        <div className="stat"><span>ALGORITMOS</span><strong>05</strong></div>
        <div className="stat"><span>ENFOQUE</span><strong style={{ fontSize: 17 }}>Práctico</strong></div>
        <div className="stat"><span>NIVEL</span><strong style={{ fontSize: 17 }}>Intermedio</strong></div>
      </div>

      <div className="sectionhead">
        <div>
          <h2>Laboratorios disponibles</h2>
          <p>Selecciona un algoritmo para comenzar a experimentar.</p>
        </div>
      </div>
      <div className="cards">
        {algorithms.map((algo) => {
          const Icon = algo.icon;
          return (
            <Link className="algo-card" href={"/" + algo.slug} key={algo.slug}>
              <div className="cardtop">
                <div className="iconbox"><Icon size={21} /></div>
                <span className="number">{algo.number} / 05</span>
              </div>
              <h3>{algo.name} <span style={{ color: "#9aa4b5", fontSize: 12 }}>({algo.short})</span></h3>
              <p>{algo.desc}</p>
              <span className="tag">{algo.theme}</span>
              <div style={{ display: "flex", justifyContent: "end", color: "#4969e8", marginTop: 12 }}>
                <ArrowUpRight size={17} />
              </div>
            </Link>
          );
        })}
      </div>

      <div className="sectionhead">
        <div>
          <h2>Cómo explorar cada laboratorio</h2>
          <p>Todos siguen la misma dinámica: tú controlas la simulación.</p>
        </div>
      </div>
      <div className="howgrid">
        {guide.map(({ Icon, title, text }) => (
          <div className="panel howcard" key={title}>
            <div className="iconbox"><Icon size={17} /></div>
            <b>{title}</b>
            <p>{text}</p>
          </div>
        ))}
      </div>

      <Link href="/guia" className="guidebanner">
        <div>
          <b>¿No sabes qué hace cada barra azul?</b>
          <p>La guía visual te lo explica con dibujos, ejemplos y un mini experimento.</p>
        </div>
        <span>Abrir guía <ArrowUpRight size={15} /></span>
      </Link>

      <div className="footer">MetaLab · Proyecto académico de aprendizaje · Los modelos son demostrativos.</div>
    </Shell>
  );
}
