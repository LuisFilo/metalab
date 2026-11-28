"use client";

import { useState } from "react";
import {
  Chart,
  LabHeader,
  LabLayout,
  MetricRow,
  Playback,
  Slider,
  clamp,
  makeRng,
  randInt,
  shuffle,
  useSim,
} from "./shared";

type Design = { length: number; height: number; load: number };

type DEStep = {
  target: Design;
  a: Design;
  b: Design;
  c: Design;
  mutant: Design;
  trial: Design;
  won: boolean;
};

type DEState = {
  iteration: number;
  population: Design[];
  best: Design;
  avgLoad: number;
  last: DEStep | null;
  history: Array<{ i: number; best: number; avg: number }>;
};

const IDEAL = { length: 22, height: 14 };

/** Carga ficticia: máxima en el diseño ideal y decae al alejarse de él. */
function load(length: number, height: number) {
  const value = 900 * Math.exp(-((length - IDEAL.length) ** 2 / 110 + (height - IDEAL.height) ** 2 / 45));
  return Math.round(value);
}

function makeDesign(length: number, height: number): Design {
  return { length, height, load: load(length, height) };
}

function createState(seed: number, size: number): DEState {
  const rnd = makeRng(seed);
  const population = Array.from({ length: size }, () =>
    makeDesign(10 + rnd() * 24, 6 + rnd() * 16),
  );
  const best = population.reduce((current, item) => (item.load > current.load ? item : current));
  const avg = Math.round(population.reduce((sum, item) => sum + item.load, 0) / size);
  return {
    iteration: 0,
    population,
    best,
    avgLoad: avg,
    last: null,
    history: [{ i: 0, best: best.load, avg }],
  };
}

function nextState(state: DEState, rnd: () => number, size: number, factor: number, crossover: number): DEState {
  let population = [...state.population];
  let last: DEStep | null = null;

  for (let i = 0; i < population.length; i++) {
    const others = population
      .map((_, index) => index)
      .filter((index) => index !== i);
    const [aIndex, bIndex, cIndex] = shuffle(rnd, others);
    const a = population[aIndex];
    const b = population[bIndex];
    const c = population[cIndex];

    const mutantLength = clamp(a.length + factor * (b.length - c.length), 8, 36);
    const mutantHeight = clamp(a.height + factor * (b.height - c.height), 4, 24);
    const trial = makeDesign(
      rnd() < crossover ? mutantLength : population[i].length,
      rnd() < crossover ? mutantHeight : population[i].height,
    );
    const won = trial.load > population[i].load;
    if (won) population[i] = trial;
    if (i === 0) {
      last = {
        target: state.population[i],
        a,
        b,
        c,
        mutant: makeDesign(mutantLength, mutantHeight),
        trial,
        won,
      };
    }
  }

  if (population.length !== size) {
    const r = makeRng(randInt(rnd, 1, 100000));
    while (population.length < size) population.push(makeDesign(10 + r() * 24, 6 + r() * 16));
    population = population.slice(0, size);
  }

  const best = population.reduce((current, item) => (item.load > current.load ? item : current));
  const avg = Math.round(population.reduce((sum, item) => sum + item.load, 0) / population.length);
  const iteration = state.iteration + 1;
  return {
    iteration,
    population,
    best: best.load >= state.best.load ? state.best : best,
    avgLoad: avg,
    last,
    history: [...state.history, { i: iteration, best: Math.max(state.best.load, best.load), avg }].slice(-90),
  };
}

function Bridge({ design }: { design: Design }) {
  const span = clamp(design.length * 7, 110, 260);
  const start = 150 - span / 2;
  const end = 150 + span / 2;
  const height = clamp(design.height * 3.4, 18, 85);
  return (
    <svg viewBox="0 0 300 150" className="bridge">
      <line x1="10" y1="130" x2="290" y2="130" stroke="#b9c4d8" strokeWidth="2" />
      <line x1={start} y1="130" x2={start} y2={128 - height / 5} stroke="#8e9bd0" strokeWidth="5" />
      <line x1={end} y1="130" x2={end} y2="128 - height / 5" stroke="#8e9bd0" strokeWidth="5" />
      <line x1={start} y1={128 - height / 5} x2={end} y2={128 - height / 5} stroke="#4e5e9d" strokeWidth="5" />
      <path d={`M ${start} ${128 - height / 5} Q 150 ${128 - height * 1.6} ${end} ${128 - height / 5}`} fill="none" stroke="#617cf4" strokeWidth="4" />
      {[0.2, 0.4, 0.6, 0.8].map((t) => (
        <line
          key={t}
          x1={start + span * t}
          y1={128 - height / 5}
          x2={start + span * t}
          y2={128 - height / 5 - height * 1.4 * 4 * t * (1 - t)}
          stroke="#aab6e4"
          strokeWidth="1.5"
        />
      ))}
      <text x="150" y="146" textAnchor="middle" fontSize="9" fill="#65718a">
        {design.length.toFixed(1)} cm × {design.height.toFixed(1)} cm
      </text>
    </svg>
  );
}

export function DifferentialLab() {
  const [factor, setFactor] = useState(0.8);
  const [crossover, setCrossover] = useState(0.7);
  const [size, setSize] = useState(10);
  const [speed, setSpeed] = useState(60);

  const create = (seed: number) => createState(seed, size);
  const advanceFn = (state: DEState, rnd: () => number) => nextState(state, rnd, size, factor, crossover);
  const sim = useSim(create, advanceFn, speed, `${factor}-${crossover}-${size}`);
  const { state } = sim;
  const last = state.last;

  const sx = (length: number) => clamp(((length - 8) / 28) * 100, 0, 100);
  const sy = (height: number) => clamp(100 - ((height - 4) / 20) * 100, 0, 100);

  return (
    <>
      <LabHeader
        slug="diferencial"
        iteration={state.iteration}
        bestLabel="MEJOR CARGA"
        bestValue={`${state.best.load} g`}
        status={<span style={{ fontSize: 16, color: sim.running ? "#15966b" : "#526078" }}>{sim.running ? "Evolucionando" : "En espera"}</span>}
      />
      <LabLayout
        title="Simulación: diseño de puentes"
        subtitle="Se combinan diferencias entre diseños; el nuevo solo reemplaza si aguanta más."
        tag="DE · Puente"
        goal="Encontrar largo y alto que maximicen la resistencia estimada."
        visual={
          <>
            <div className="degrid">
              <div>
                <div className="visualhead"><span>MEJOR DISEÑO</span><span className="bestload">{state.best.load} g</span></div>
                <Bridge design={state.best} />
              </div>
              <div>
                <div className="visualhead"><span>ESPACIO DE DISEÑOS</span><span>largo × alto</span></div>
                <svg viewBox="0 0 100 100" className="paramspace">
                  <rect x="0" y="0" width="100" height="100" fill="#fbfcff" stroke="#e7ebf2" strokeWidth="0.6" />
                  <line x1="0" y1="50" x2="100" y2="50" stroke="#edf0f6" strokeWidth="0.4" />
                  <line x1="50" y1="0" x2="50" y2="100" stroke="#edf0f6" strokeWidth="0.4" />
                  <ellipse cx={sx(IDEAL.length)} cy={sy(IDEAL.height)} rx="13" ry="11" fill="#e7f6ef" stroke="#9ed9bd" strokeWidth="0.5" />
                  {state.population.map((design, index) => (
                    <circle key={index} cx={sx(design.length)} cy={sy(design.height)} r="1.8" fill="#8093dd" opacity="0.7" />
                  ))}
                  <circle cx={sx(state.best.length)} cy={sy(state.best.height)} r="3.2" fill="#15966b" stroke="#fff" strokeWidth="0.8" />
                  <text x="3" y="7" fontSize="4" fill="#9aa4b5">alto ↑</text>
                  <text x="76" y="97" fontSize="4" fill="#9aa4b5">largo →</text>
                </svg>
              </div>
            </div>
            <div className="movecard">
              {last ? (
                <>
                  <b>Última operación:</b> mutante = A({last.a.length.toFixed(1)}, {last.a.height.toFixed(1)}) +
                  {" "}{factor} · [B({last.b.length.toFixed(1)}, {last.b.height.toFixed(1)}) − C({last.c.length.toFixed(1)}, {last.c.height.toFixed(1)})] =
                  {" "}({last.mutant.length.toFixed(1)}, {last.mutant.height.toFixed(1)}).
                  Tras el cruce CR = {crossover}, el candidato aguanta {last.trial.load} g y{" "}
                  <b style={{ color: last.won ? "#15966b" : "#c25656" }}>{last.won ? "reemplaza" : "no reemplaza"}</b> al objetivo ({last.target.load} g).
                </>
              ) : (
                "Pulsa «Paso a paso» para ver cómo se construye un diseño a partir de otros tres."
              )}
            </div>
          </>
        }
        chart={
          <Chart
            data={state.history}
            series={[
              { key: "best", name: "Mejor carga (g)", color: "#15966b" },
              { key: "avg", name: "Promedio (g)", color: "#617cf4" },
            ]}
          />
        }
        controls={
          <>
            <Slider label="Factor de mutación (F)" value={factor} min={0.2} max={1.5} step={0.05} onChange={setFactor} />
            <Slider label="Probabilidad de cruce (CR)" value={crossover} min={0} max={1} step={0.05} onChange={setCrossover} />
            <Slider label="Tamaño de población" value={size} min={6} max={20} onChange={setSize} />
            <Slider label="Velocidad" value={speed} min={10} max={100} unit="%" onChange={setSpeed} />
          </>
        }
        playback={<Playback running={sim.running} onToggle={sim.toggle} onStep={sim.advance} onReset={sim.reset} />}
        narration={
          state.iteration === 0 ? (
            "Población inicial de puentes con largo y alto al azar. La carga estimada es máxima cerca de 22 cm × 14 cm."
          ) : (
            <>
              Se eligen tres diseños al azar. La diferencia B − C indica en qué dirección mover A, escalada por F = {factor}.
              Luego se mezclan dimensiones con CR = {crossover}. Solo sobrevive si la carga estimada mejora.
            </>
          )
        }
        steps={[
          "Elegir un diseño objetivo y otros tres al azar.",
          "Crear un mutante: A + F · (B − C).",
          "Mesclar sus dimensiones con el objetivo según la probabilidad de cruce CR.",
          "Comparar resistencias: gana quien aguante más peso.",
        ]}
        metrics={
          <>
            <MetricRow label="Mejor carga" value={`${state.best.load} g`} />
            <MetricRow label="Carga promedio" value={`${state.avgLoad} g`} />
            <MetricRow label="Diseño ideal (referencia)" value="22 × 14 cm" />
            <MetricRow label="Individuos" value={size} />
          </>
        }
      />
    </>
  );
}
