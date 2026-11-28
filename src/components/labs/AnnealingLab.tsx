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

type Move = { from: number; to: number; delta: number; probability: number; accepted: boolean };

type SAState = {
  iteration: number;
  route: number[];
  distance: number;
  best: number[];
  bestDistance: number;
  temperature: number;
  lastMove: Move | null;
  improvements: number;
  acceptedWorse: number;
  history: Array<{ i: number; best: number; current: number }>;
};

const HOMES = [
  { x: 16, y: 24 }, { x: 33, y: 14 }, { x: 52, y: 20 }, { x: 70, y: 13 }, { x: 86, y: 30 },
  { x: 78, y: 48 }, { x: 88, y: 68 }, { x: 65, y: 78 }, { x: 48, y: 66 }, { x: 30, y: 82 },
  { x: 15, y: 64 }, { x: 9, y: 43 }, { x: 38, y: 45 }, { x: 60, y: 42 },
];

function distance(route: number[]) {
  let total = 0;
  for (let i = 0; i < route.length; i++) {
    const a = HOMES[route[i]];
    const b = HOMES[route[(i + 1) % route.length]];
    total += Math.hypot(a.x - b.x, a.y - b.y) * 0.1;
  }
  return Number(total.toFixed(2));
}

function createState(seed: number, count: number, initialTemp: number): SAState {
  const rnd = makeRng(seed);
  const route = shuffle(rnd, Array.from({ length: count }, (_, i) => i));
  const value = distance(route);
  return {
    iteration: 0,
    route,
    distance: value,
    best: [...route],
    bestDistance: value,
    temperature: initialTemp,
    lastMove: null,
    improvements: 0,
    acceptedWorse: 0,
    history: [{ i: 0, best: value, current: value }],
  };
}

function nextState(
  state: SAState,
  rnd: () => number,
  initialTemp: number,
  cooling: number,
): SAState {
  const first = randInt(rnd, 0, state.route.length - 1);
  let second = randInt(rnd, 0, state.route.length - 1);
  if (second === first) second = (second + 1) % state.route.length;

  const candidate = [...state.route];
  [candidate[first], candidate[second]] = [candidate[second], candidate[first]];
  const candidateDistance = distance(candidate);
  const delta = Number((candidateDistance - state.distance).toFixed(2));
  const probability = delta <= 0 ? 1 : Math.exp(-delta / Math.max(state.temperature, 0.01));
  const accepted = rnd() < probability;

  let route = state.route;
  let currentDistance = state.distance;
  let best = state.best;
  let bestDistance = state.bestDistance;
  let improvements = state.improvements;
  let acceptedWorse = state.acceptedWorse;

  if (accepted) {
    route = candidate;
    currentDistance = candidateDistance;
    if (delta > 0) acceptedWorse++;
    if (candidateDistance < bestDistance) {
      best = [...candidate];
      bestDistance = candidateDistance;
      improvements++;
    }
  }

  const temperature = Math.max(1, state.temperature * (1 - cooling / 100));
  const iteration = state.iteration + 1;
  return {
    iteration,
    route,
    distance: currentDistance,
    best,
    bestDistance,
    temperature,
    lastMove: { from: first, to: second, delta, probability, accepted },
    improvements,
    acceptedWorse,
    history: [...state.history, { i: iteration, best: bestDistance, current: currentDistance }].slice(-90),
  };
}

function points(route: number[]) {
  return route.map((index) => `${HOMES[index].x},${HOMES[index].y}`).join(" ");
}

export function AnnealingLab() {
  const [initialTemp, setInitialTemp] = useState(120);
  const [cooling, setCooling] = useState(4);
  const [count, setCount] = useState(9);
  const [speed, setSpeed] = useState(60);

  const create = (seed: number) => createState(seed, count, initialTemp);
  const advanceFn = (state: SAState, rnd: () => number) => nextState(state, rnd, initialTemp, cooling);
  const sim = useSim(create, advanceFn, speed, `${initialTemp}-${cooling}-${count}`);
  const { state } = sim;
  const move = state.lastMove;
  const heat = clamp((state.temperature / initialTemp) * 100, 0, 100);

  return (
    <>
      <LabHeader
        slug="recocido"
        iteration={state.iteration}
        bestLabel="MEJOR RUTA"
        bestValue={`${state.bestDistance.toFixed(1)} km`}
        status={<span style={{ fontSize: 16, color: sim.running ? "#15966b" : "#526078" }}>{sim.running ? "Enfriando" : "En espera"}</span>}
      />
      <LabLayout
        title="Simulación: ruta de domicilios"
        subtitle="Azul = ruta actual · verde = mejor ruta encontrada."
        tag="SA · TSP"
        goal="Reducir la distancia total de la ruta de entregas."
        visual={
          <>
            <div className="visualhead">
              <span>MAPA ESQUEMÁTICO DE ENTREGAS</span>
              <span className="legendline"><i style={{ background: "#5574ed" }} /> actual <i style={{ background: "#19a879" }} /> mejor</span>
            </div>
            <div className="route">
              <svg viewBox="0 0 100 100" preserveAspectRatio="none" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
                <polyline points={points(state.route)} fill="none" stroke="#5574ed" strokeWidth="0.55" strokeDasharray="1.2 0.8" />
                <polyline points={points(state.best)} fill="none" stroke="#19a879" strokeWidth="0.8" />
                {move && (
                  <line
                    x1={HOMES[move.from].x}
                    y1={HOMES[move.from].y}
                    x2={HOMES[move.to].x}
                    y2={HOMES[move.to].y}
                    stroke="#e06767"
                    strokeWidth="0.5"
                    strokeDasharray="2 1"
                  />
                )}
              </svg>
              {Array.from({ length: count }, (_, index) => (
                <div className="dot" key={index} style={{ left: `${HOMES[index].x}%`, top: `${HOMES[index].y}%` }} title={`Domicilio ${index + 1}`} />
              ))}
            </div>
            <div className="thermo">
              <div className="meterlabel">
                <span>Temperatura (T)</span>
                <b>{state.temperature.toFixed(1)}</b>
              </div>
              <div className="meter"><i style={{ width: `${heat}%`, background: "linear-gradient(90deg,#f3a77a,#e26060)" }} /></div>
              <div className="sub">Alta T = más disposición a probar rutas peores. Baja T = solo mejoras.</div>
            </div>
            <div className="movecard">
              {move ? (
                <>
                  <b>Último movimiento:</b> intercambiar domicilios {move.from + 1} ↔ {move.to + 1}.{" "}
                  Δ = {move.delta >= 0 ? "+" : ""}{move.delta.toFixed(2)} km · P(aceptar) = {(move.probability * 100).toFixed(0)}% ·{" "}
                  <span style={{ color: move.accepted ? "#15966b" : "#c25656", fontWeight: 700 }}>
                    {move.accepted ? "aceptado" : "rechazado"}
                  </span>
                </>
              ) : (
                "Aún no hay movimientos. Avanza paso a paso para proponer el primero."
              )}
            </div>
          </>
        }
        chart={
          <Chart
            data={state.history}
            series={[
              { key: "best", name: "Mejor ruta (km)", color: "#15966b" },
              { key: "current", name: "Ruta actual (km)", color: "#5574ed" },
            ]}
            domain={[0, "auto"]}
          />
        }
        controls={
          <>
            <Slider label="Temperatura inicial" value={initialTemp} min={20} max={250} unit="°" onChange={setInitialTemp} />
            <Slider label="Enfriamiento por paso" value={cooling} min={1} max={15} unit="%" onChange={setCooling} />
            <Slider label="Cantidad de domicilios" value={count} min={5} max={14} onChange={setCount} />
            <Slider label="Velocidad" value={speed} min={10} max={100} unit="%" onChange={setSpeed} />
          </>
        }
        playback={<Playback running={sim.running} onToggle={sim.toggle} onStep={sim.advance} onReset={sim.reset} />}
        narration={
          state.iteration === 0 ? (
            "Ruta inicial al azar. Cada paso propone intercambiar dos paradas y decide si acepta el cambio."
          ) : (
            <>
              La probabilidad de aceptar un empeoramiento es <b>e^(−Δ/T)</b>. Con T = {state.temperature.toFixed(1)},
              un cambio que empeora 2 km tiene unas probabilidades de {((Math.exp(-2 / Math.max(state.temperature, 0.01))) * 100).toFixed(0)}% de ser aceptado.
              Llevamos {state.acceptedWorse} empeoramientos aceptados para escapar de rutas locales.
            </>
          )
        }
        steps={[
          "Proponer un cambio pequeño: intercambiar dos domicilios de la ruta.",
          "Calcular cuánto cambia la distancia (Δ).",
          "Aceptar siempre las mejoras; aceptar las peores con probabilidad e^(−Δ/T).",
          "Reducir la temperatura y repetir.",
        ]}
        metrics={
          <>
            <MetricRow label="Distancia actual" value={`${state.distance.toFixed(1)} km`} />
            <MetricRow label="Mejor distancia" value={`${state.bestDistance.toFixed(1)} km`} />
            <MetricRow label="Mejoras encontradas" value={state.improvements} />
            <MetricRow label="Empeoramientos aceptados" value={state.acceptedWorse} />
          </>
        }
      />
    </>
  );
}
