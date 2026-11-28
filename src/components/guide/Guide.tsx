"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Check,
  Dna,
  GitBranch,
  Lightbulb,
  Orbit,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Target,
  Thermometer,
  X,
} from "lucide-react";
import { guide } from "@/data/guide";
import { Illustration } from "./Illustration";

const icons: Record<string, typeof Dna> = {
  geneticos: Dna,
  recocido: Thermometer,
  enjambre: Orbit,
  tabu: Search,
  diferencial: GitBranch,
};

const choices = [
  {
    title: "¿Estás eligiendo una combinación?",
    text: "Por ejemplo: qué productos llevar, qué turnos asignar o cómo formar un equipo.",
    tags: ["GA", "TS"],
    target: 0,
  },
  {
    title: "¿Estás ordenando un recorrido?",
    text: "Cuando importa el orden de las paradas o de las tareas.",
    tags: ["SA"],
    target: 1,
  },
  {
    title: "¿Estás ajustando números?",
    text: "Cuando buscas una medida, una ubicación o un valor exacto.",
    tags: ["PSO", "DE"],
    target: 2,
  },
];

export function Guide() {
  const [active, setActive] = useState(0);
  const [mutation, setMutation] = useState(20);
  const item = guide[active];
  const Icon = icons[item.slug];
  const changed = Math.round((mutation / 100) * 11);

  const choose = (target: number) => {
    setActive(target);
    document.getElementById("algoritmos")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <>
      <section className="panel guideintro">
        <div className="guideintro-icon"><SlidersHorizontal size={24} /></div>
        <div>
          <h3>Las líneas azules: mueves una regla, no una decoración</h3>
          <p className="lead">
            Son barras deslizadoras. El punto que arrastra cambia un valor del algoritmo. Al moverla, el
            laboratorio vuelve a empezar con ese valor para que puedas comparar resultados desde cero.
          </p>
          <div className="sliderdemo">
            <div className="sliderdemo-control">
              <label><span>Prueba con la mutación (ejemplo de GA)</span><b>{mutation}%</b></label>
              <input
                type="range"
                min={0}
                max={100}
                value={mutation}
                onChange={(event) => setMutation(Number(event.target.value))}
              />
              <button className="btn secondary" onClick={() => setMutation(20)}>
                <RotateCcw size={13} /> Volver al inicio
              </button>
            </div>
            <div className="sliderdemo-visual">
              <div className="visualhead"><span>EJEMPLO DE EQUIPO</span><span>{changed} de 11 cambiados</span></div>
              <div className="demochips">
                {Array.from({ length: 11 }, (_, i) => (
                  <i className={`demoplayer${i < changed ? " changed" : ""}`} key={i}>{i + 1}</i>
                ))}
              </div>
              <div className="sub">Más mutación = más jugadores cambiados al azar. La barra de velocidad es la excepción: solo cambia el ritmo de la animación.</div>
            </div>
          </div>
        </div>
      </section>

      <div className="sectionhead" id="algoritmos">
        <div>
          <h2>Los cinco algoritmos, sin texto pesado</h2>
          <p>Elige uno y mira su recorrido paso a paso.</p>
        </div>
      </div>

      <div className="guidetabs">
        {guide.map((algo, index) => {
          const TabIcon = icons[algo.slug];
          return (
            <button
              key={algo.slug}
              className={`guidetab${index === active ? " active" : ""}`}
              onClick={() => setActive(index)}
            >
              <TabIcon size={16} />
              <span>{algo.short}</span>
            </button>
          );
        })}
      </div>

      <motion.section
        className="panel guidedetail"
        key={item.slug}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
      >
        <div className="guidedetailhead">
          <div className="detailicon"><Icon size={26} /></div>
          <div>
            <div className="eyebrow" style={{ color: "#718096" }}>LABORATORIO {item.number} · {item.short}</div>
            <h2>{item.name}</h2>
            <p>{item.tagline}</p>
          </div>
        </div>

        <div className="flowrow">
          {item.flow.map((step, index) => (
            <div className="flowbox" key={step.title}>
              <span className="flownum">{index + 1}</span>
              <b>{step.title}</b>
              <p>{step.text}</p>
            </div>
          ))}
        </div>

        <div className="guidecols">
          <div className="guidecol">
            <div className="colhead"><Lightbulb size={15} /> Principio: {item.principleTitle}</div>
            <p>{item.principle}</p>
            <div className="analogy">{item.analogy}</div>
          </div>
          <div className="guidecol">
            <div className="colhead"><Target size={15} /> ¿Qué tipo de problema resuelve?</div>
            <p>{item.solves}</p>
          </div>
        </div>

        <div className="illustrationwrap"><Illustration slug={item.slug} /></div>

        <div className="guidelists">
          <div className="guidelist good">
            <h4><Check size={15} /> Ventajas</h4>
            <ul>{item.advantages.map((text) => <li key={text}>{text}</li>)}</ul>
          </div>
          <div className="guidelist bad">
            <h4><X size={15} /> Limitaciones</h4>
            <ul>{item.limitations.map((text) => <li key={text}>{text}</li>)}</ul>
          </div>
        </div>

        <div className="appchips">
          <b>Aplicaciones reales</b>
          <div>
            {item.applications.map((text) => <span className="appchip" key={text}>{text}</span>)}
          </div>
        </div>
      </motion.section>

      <div className="sectionhead">
        <div>
          <h2>¿Cuál elegir?</h2>
          <p>Haz clic en una situación y te llevamos al algoritmo más cercano.</p>
        </div>
      </div>
      <div className="choosecards">
        {choices.map((choice) => (
          <button className="choosecard" key={choice.title} onClick={() => choose(choice.target)}>
            <span className="choosetags">
              {choice.tags.map((tag) => <span className="tag" key={tag}>{tag}</span>)}
            </span>
            <b>{choice.title}</b>
            <p>{choice.text}</p>
            <span className="chooselink">Ver algoritmo <ArrowRight size={14} /></span>
          </button>
        ))}
      </div>
    </>
  );
}
