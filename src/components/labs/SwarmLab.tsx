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
  useSim,
} from "./shared";

type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  personalX: number;
  personalY: number;
  personalFitness: number;
};

type PSOState = {
  iteration: number;
  particles: Particle[];
  best: { x: number; y: number; fitness: number };
  avgFitness: number;
  history: Array<{ i: number; best: number; avg: number }>;
};

const IDEAL = { x: 46, y: 52 };

/** Cobertura ficticia: mejor en el centro, con pequeñas interferencias según la posición. */
function coverage(x: number, y: number) {
  return clamp(100 - Math.hypot(x - IDEAL.x, y - IDEAL.y) * 1.6 + 4 * Math.sin(x / 8) * Math.cos(y / 10), 0, 100);
}

function createState(seed: number, count: number): PSOState {
  const rnd = makeRng(seed);
  const particles: Particle[] = Array.from({ length: count }, () => {
    const x = 8 + rnd() * 84;
    const y = 8 + rnd() * 84;
    return {
      x,
      y,
      vx: (rnd() - 0.5) * 4,
      vy: (rnd() - 0.5) * 4,
      personalX: x,
      personalY: y,
      personalFitness: coverage(x, y),
    };
  });
  const leader = particles.reduce((best, particle) =>
    particle.personalFitness > best.personalFitness ? particle : best,
  );
  return {
    iteration: 0,
    particles,
    best: { x: leader.x, y: leader.y, fitness: leader.personalFitness },
    avgFitness: Math.round(particles.reduce((sum, p) => sum + p.personalFitness, 0) / count),
    history: [{
      i: 0,
      best: Number(leader.personalFitness.toFixed(1)),
      avg: Math.round(particles.reduce((sum, p) => sum + p.personalFitness, 0) / count),
    }],
  };
}

function nextState(state: PSOState, rnd: () => number, inertia: number, social: number): PSOState {
  const best = { ...state.best };
  const particles = state.particles.map((particle) => {
    const r1 = rnd();
    const r2 = rnd();
    let vx = inertia * particle.vx + 1.4 * r1 * (particle.personalX - particle.x) + 1.4 * social * r2 * (best.x - particle.x);
    let vy = inertia * particle.vy + 1.4 * r1 * (particle.personalY - particle.y) + 1.4 * social * r2 * (best.y - particle.y);
    vx = clamp(vx, -4, 4);
    vy = clamp(vy, -4, 4);
    let x = particle.x + vx;
    let y = particle.y + vy;
    if (x < 5 || x > 95) { x = clamp(x, 5, 95); vx = -vx; }
    if (y < 5 || y > 95) { y = clamp(y, 5, 95); vy = -vy; }
    const fitness = coverage(x, y);
    const next = { ...particle, x, y, vx, vy };
    if (fitness > particle.personalFitness) {
      next.personalX = x;
      next.personalY = y;
      next.personalFitness = fitness;
    }
    if (fitness > best.fitness) {
      best.x = x;
      best.y = y;
      best.fitness = fitness;
    }
    return next;
  });

  const iteration = state.iteration + 1;
  const avg = Math.round(particles.reduce((sum, p) => sum + coverage(p.x, p.y), 0) / particles.length);
  return {
    iteration,
    particles,
    best,
    avgFitness: avg,
    history: [...state.history, { i: iteration, best: Number(best.fitness.toFixed(1)), avg }].slice(-90),
  };
}

export function SwarmLab() {
  const [count, setCount] = useState(14);
  const [inertia, setInertia] = useState(0.7);
  const [social, setSocial] = useState(1.2);
  const [speed, setSpeed] = useState(60);
  const [showPersonal, setShowPersonal] = useState(true);

  const create = (seed: number) => createState(seed, count);
  const advanceFn = (state: PSOState, rnd: () => number) => nextState(state, rnd, inertia, social);
  const sim = useSim(create, advanceFn, speed, `${count}-${inertia}-${social}`);
  const { state } = sim;
  const leader = state.particles[0];

  return (
    <>
      <LabHeader
        slug="enjambre"
        iteration={state.iteration}
        bestLabel="MEJOR COBERTURA"
        bestValue={`${state.best.fitness.toFixed(1)}%`}
        status={<span style={{ fontSize: 16, color: sim.running ? "#15966b" : "#526078" }}>{sim.running ? "Explorando" : "En espera"}</span>}
      />
      <LabLayout
        title="Simulación: enjambre en la casa"
        subtitle="Puntos = partículas · verde = mejor posición global del grupo."
        tag="PSO · WiFi"
        goal="Encontrar una ubicación con buena cobertura de señal."
        visual={
          <>
            <div className="visualhead">
              <span>PLANO DE LA CASA</span>
              <button className="toggle" onClick={() => setShowPersonal((value) => !value)}>
                {showPersonal ? "Ocultar mejores personales" : "Ver mejores personales"}
              </button>
            </div>
            <div className="heat">
              <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="houseplan">
                <rect x="4" y="4" width="92" height="92" rx="3" fill="none" stroke="#8492b2" strokeWidth="0.7" />
                <line x1="4" y1="60" x2="62" y2="60" stroke="#8492b2" strokeWidth="0.6" />
                <line x1="62" y1="4" x2="62" y2="96" stroke="#8492b2" strokeWidth="0.6" />
                <line x1="81" y1="4" x2="81" y2="60" stroke="#8492b2" strokeWidth="0.6" />
                <text x="8" y="12" fontSize="3.4" fill="#8b98b3">SALA</text>
                <text x="66" y="12" fontSize="3.4" fill="#8b98b3">COCINA</text>
                <text x="8" y="68" fontSize="3.4" fill="#8b98b3">DORMITORIO</text>
              </svg>
              {leader && (
                <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="houseplan">
                  <line x1={leader.x} y1={leader.y} x2={leader.personalX} y2={leader.personalY} stroke="#5574ed" strokeWidth="0.45" strokeDasharray="1.5 1" />
                  <line x1={leader.x} y1={leader.y} x2={state.best.x} y2={state.best.y} stroke="#9b5de5" strokeWidth="0.45" strokeDasharray="1.5 1" />
                </svg>
              )}
              {showPersonal &&
                state.particles.map((particle, index) => (
                  <div
                    key={`p-${index}`}
                    className="pbest"
                    style={{ left: `${particle.personalX}%`, top: `${particle.personalY}%` }}
                  />
                ))}
              {state.particles.map((particle, index) => (
                <div
                  className="particle"
                  key={index}
                  style={{ left: `${particle.x}%`, top: `${particle.y}%` }}
                  title={`Partícula ${index + 1}: ${coverage(particle.x, particle.y).toFixed(0)}%`}
                />
              ))}
              <div className="gbest" style={{ left: `${state.best.x}%`, top: `${state.best.y}%` }}>
                📶
              </div>
            </div>
            <div className="visualhead" style={{ marginTop: 10 }}>
              <span>FUERZAS SOBRE UNA PARTÍCULA</span>
              <span className="legendline"><i style={{ background: "#5574ed" }} /> personal <i style={{ background: "#9b5de5" }} /> global</span>
            </div>
            <div className="movecard">
              v = <b>{inertia}</b> · v + <b>1.4</b> · r₁ · (mejor personal) + <b>{(1.4 * social).toFixed(1)}</b> · r₂ · (mejor global).
              La flecha azul tira hacia su propio mejor punto; la morada, hacia el mejor del enjambre.
            </div>
          </>
        }
        chart={
          <Chart
            data={state.history}
            series={[
              { key: "best", name: "Mejor cobertura (%)", color: "#15966b" },
              { key: "avg", name: "Promedio del enjambre (%)", color: "#9b5de5" },
            ]}
          />
        }
        controls={
          <>
            <Slider label="Cantidad de partículas" value={count} min={6} max={24} onChange={setCount} />
            <Slider label="Inercia (w)" value={inertia} min={0.2} max={1.2} step={0.05} onChange={setInertia} />
            <Slider label="Influencia global" value={social} min={0.2} max={2.5} step={0.1} onChange={setSocial} />
            <Slider label="Velocidad" value={speed} min={10} max={100} unit="%" onChange={setSpeed} />
          </>
        }
        playback={<Playback running={sim.running} onToggle={sim.toggle} onStep={sim.advance} onReset={sim.reset} />}
        narration={
          state.iteration === 0 ? (
            "Las partículas están repartidas al azar. Cada una recuerda su mejor punto y el grupo comparte el mejor global."
          ) : (
            <>
              La partícula destacada está en ({leader.x.toFixed(0)}, {leader.y.toFixed(0)}) y su mejor personal fue en ({leader.personalX.toFixed(0)}, {leader.personalY.toFixed(0)}).
              El grupo ya encontró {state.best.fitness.toFixed(0)}% de cobertura en ({state.best.x.toFixed(0)}, {state.best.y.toFixed(0)}).
              Sube la inercia para explorar más; sube la influencia global para converger antes.
            </>
          )
        }
        steps={[
          "Situamos partículas al azar y medimos la cobertura de cada una.",
          "Cada partícula recuerda su mejor posición personal.",
          "El grupo comparte su mejor posición global.",
          "Actualizamos velocidad con esas tres fuerzas y volamos hacia una nueva posición.",
        ]}
        metrics={
          <>
            <MetricRow label="Partículas" value={count} />
            <MetricRow label="Mejor cobertura" value={`${state.best.fitness.toFixed(1)}%`} />
            <MetricRow label="Promedio del enjambre" value={`${state.avgFitness}%`} />
            <MetricRow label="Ubicación ideal (referencia)" value={`(${IDEAL.x}, ${IDEAL.y})`} />
          </>
        }
      />
    </>
  );
}
