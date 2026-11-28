"use client";

import { useState } from "react";
import {
  Chart,
  LabHeader,
  LabLayout,
  Meter,
  MetricRow,
  Playback,
  Slider,
  clamp,
  makeRng,
  pick,
  randInt,
  useSim,
} from "./shared";

type Player = { name: string; cost: number; skill: number; emoji: string };
type Team = number[];

type GAState = {
  generation: number;
  population: Team[];
  best: Team;
  bestFitness: number;
  bestCost: number;
  avgFitness: number;
  mutations: number;
  history: Array<{ i: number; best: number; avg: number }>;
};

const rawLines: Array<Array<[string, number, number]>> = [
  [["Álvarez", 5, 6], ["Berrío", 8, 8], [ "Castaño", 11, 10], ["Duque", 6, 7], ["Escobar", 9, 9]],
  [["Ríos", 5, 6], ["Salazar", 8, 8], ["Torres", 11, 10], ["Vega", 7, 7], [" Zapata", 9, 9]],
  [["Cano", 5, 6], ["Fuentes", 8, 8], ["Guerrero", 11, 10], ["López", 6, 7], ["Mora", 9, 9]],
  [["Naranjo", 5, 6], ["Ospina", 8, 8], ["Pardo", 11, 10], ["Quintero", 7, 7], ["Restrepo", 9, 9]],
  [["Suárez", 5, 6], ["Tapia", 8, 8], ["Uribe", 11, 10], ["Valdés", 6, 7], ["Yépez", 9, 9]],
  [["Bedoya", 5, 6], ["Córdoba", 8, 8], ["Delgado", 11, 10], ["Estrada", 7, 7], ["Franco", 9, 9]],
  [["Giraldo", 5, 6], ["Herrera", 8, 8], ["Ibarra", 11, 10], ["Jaramillo", 6, 7], ["Klein", 9, 9]],
  [["León", 5, 6], ["Mejía", 8, 8], ["Novoa", 11, 10], ["Orozco", 7, 7], ["Palma", 9, 9]],
  [["Caballero", 6, 7], ["Dávila", 9, 9], ["España", 12, 10], ["Flórez", 7, 8], ["Gómez", 10, 9]],
  [["Heredia", 6, 7], ["Illera", 9, 9], ["Jiménez", 12, 10], ["Kopp", 8, 8], ["Lara", 10, 9]],
  [["Madrid", 6, 7], ["Nieto", 9, 9], ["Ortega", 12, 10], ["Peña", 7, 8], ["Rojas", 10, 9]],
];
const EMOJIS = ["🧤", "🛡️", "🛡️", "🛡️", "🛡️", "⚽", "⚽", "⚽", "⚽", "⚽", "⚽"];
const POSITIONS = ["POR", "DEF", "DEF", "DEF", "DEF", "MED", "MED", "MED", "DEL", "DEL", "DEL"];
const LINES: Player[][] = rawLines.map((line, index) =>
  line.map(([name, cost, skill]) => ({ name: name.trim(), cost, skill, emoji: EMOJIS[index] })),
);

function evaluate(team: Team, budget: number) {
  let cost = 0;
  let skill = 0;
  team.forEach((gene, line) => {
    cost += LINES[line][gene].cost;
    skill += LINES[line][gene].skill;
  });
  return { cost, skill, fitness: Math.max(0, skill - Math.max(0, cost - budget) * 6) };
}

function createState(seed: number, budget: number, size: number): GAState {
  const rnd = makeRng(seed);
  const population = Array.from({ length: size }, () =>
    Array.from({ length: 11 }, () => randInt(rnd, 0, 4)),
  );
  const scored = population.map((team) => evaluate(team, budget));
  const bestIndex = scored.reduce((best, item, i) => (item.fitness > scored[best].fitness ? i : best), 0);
  return {
    generation: 0,
    population,
    best: [...population[bestIndex]],
    bestFitness: scored[bestIndex].fitness,
    bestCost: scored[bestIndex].cost,
    avgFitness: Math.round(scored.reduce((sum, item) => sum + item.fitness, 0) / size),
    mutations: 0,
    history: [{ i: 0, best: scored[bestIndex].fitness, avg: Math.round(scored.reduce((s, item) => s + item.fitness, 0) / size) }],
  };
}

function nextState(state: GAState, rnd: () => number, budget: number, size: number, mutationRate: number): GAState {
  const scored = state.population.map((team) => ({ team, ...evaluate(team, budget) }));
  const ranked = [...scored].sort((a, b) => b.fitness - a.fitness);

  const tournament = () => {
    const candidates = [pick(rnd, scored), pick(rnd, scored), pick(rnd, scored)];
    return candidates.reduce((best, item) => (item.fitness > best.fitness ? item : best)).team;
  };

  const offspring: Team[] = [[...ranked[0].team]]; // elitismo
  let mutations = 0;
  while (offspring.length < size) {
    const a = tournament();
    const b = tournament();
    const cut = randInt(rnd, 1, 10);
    const child = [...a.slice(0, cut), ...b.slice(cut)];
    for (let line = 0; line < 11; line++) {
      if (rnd() < mutationRate / 100) {
        child[line] = randInt(rnd, 0, 4);
        mutations++;
      }
    }
    offspring.push(child);
  }

  const generation = state.generation + 1;
  const currentBest = ranked[0];
  const keepPrevious = state.bestFitness >= currentBest.fitness;
  const best = keepPrevious ? state.best : currentBest.team;
  const avg = Math.round(scored.reduce((sum, item) => sum + item.fitness, 0) / size);
  return {
    generation,
    population: offspring,
    best,
    bestFitness: keepPrevious ? state.bestFitness : currentBest.fitness,
    bestCost: keepPrevious ? state.bestCost : currentBest.cost,
    avgFitness: avg,
    mutations,
    history: [...state.history, { i: generation, best: keepPrevious ? state.bestFitness : currentBest.fitness, avg }].slice(-80),
  };
}

export function GeneticLab() {
  const [budget, setBudget] = useState(90);
  const [mutationRate, setMutationRate] = useState(25);
  const [size, setSize] = useState(12);
  const [speed, setSpeed] = useState(60);

  const create = (seed: number) => createState(seed, budget, size);
  const advanceFn = (state: GAState, rnd: () => number) => nextState(state, rnd, budget, size, mutationRate);
  const sim = useSim(create, advanceFn, speed, `${budget}-${mutationRate}-${size}`);
  const { state } = sim;

  const bestPlayers = state.best.map((gene, line) => LINES[line][gene]);
  const ranked = [...state.population].sort(
    (a, b) => evaluate(b, budget).fitness - evaluate(a, budget).fitness,
  );
  const totalSkill = bestPlayers.reduce((sum, player) => sum + player.skill, 0);

  return (
    <>
      <LabHeader
        slug="geneticos"
        iteration={state.generation}
        bestLabel="MEJOR FITNESS"
        bestValue={state.bestFitness}
        status={<span style={{ fontSize: 16, color: sim.running ? "#15966b" : "#526078" }}>{sim.running ? "En marcha" : "En espera"}</span>}
      />
      <LabLayout
        title="Simulación: evolución del once"
        subtitle="Cada generación nace de los mejores equipos de la anterior."
        tag="GA · 4-3-3"
        goal="Maximizar la habilidad del once respetando el presupuesto."
        visual={
          <>
            <div className="visualhead">
              <span>MEJOR EQUIPO HISTÓRICO</span>
              <span className="legendline"><i style={{ background: "#15966b" }} /> elitismo</span>
            </div>
            <div className="pitch teampitch">
              {bestPlayers.map((player, index) => (
                <div
                  className="player"
                  key={index}
                  style={{ gridColumn: index === 0 ? "2 / span 2" : index <= 4 ? String(index) : index <= 7 ? String(index - 4) : String(index - 7) }}
                  title={`${POSITIONS[index]} · habilidad ${player.skill} · coste ${player.cost}`}
                >
                  <b>{player.emoji}</b>
                  {player.name}
                  <small>{POSITIONS[index]} · {player.skill}★ / {player.cost}</small>
                </div>
              ))}
            </div>
            <div style={{ marginTop: 14 }}>
              <Meter label={`Coste del equipo (límite ${budget})`} value={state.bestCost} max={budget} color={state.bestCost > budget ? "#d96060" : "#536fe8"} />
            </div>
            <div className="visualhead" style={{ marginTop: 16 }}>
              <span>POBLACIÓN ACTUAL · MEJORES EQUIPOS</span>
              <span>{size} individuos</span>
            </div>
            <div className="genelist">
              {ranked.slice(0, 4).map((team, index) => {
                const value = evaluate(team, budget).fitness;
                return (
                  <div className="geneitem" key={index}>
                    <span>#{index + 1}</span>
                    <div className="genebar"><i style={{ width: `${clamp(value, 0, 100)}%` }} /></div>
                    <b>{value}</b>
                  </div>
                );
              })}
            </div>
            <div className="sub" style={{ marginTop: 10 }}>
              Fitness = habilidad total − 6 × (exceso de presupuesto). Habilidad del mejor once: {totalSkill}★.
            </div>
          </>
        }
        chart={
          <Chart
            data={state.history}
            series={[
              { key: "best", name: "Mejor equipo", color: "#15966b" },
              { key: "avg", name: "Promedio de la población", color: "#8c62e9" },
            ]}
          />
        }
        controls={
          <>
            <Slider label="Presupuesto" value={budget} min={60} max={120} unit="" onChange={setBudget} />
            <Slider label="Tasa de mutación" value={mutationRate} min={0} max={100} unit="%" onChange={setMutationRate} />
            <Slider label="Tamaño de población" value={size} min={6} max={20} onChange={setSize} />
            <Slider label="Velocidad" value={speed} min={10} max={100} unit="%" onChange={setSpeed} />
          </>
        }
        playback={<Playback running={sim.running} onToggle={sim.toggle} onStep={sim.advance} onReset={sim.reset} />}
        narration={
          state.generation === 0 ? (
            "Población inicial: equipos aleatorios. Pulsa «Ejecutar» para aplicar selección, cruce y mutación."
          ) : (
            <>
              <b>Selección:</b> compiten tres equipos al azar y gana el de mejor fitness.{" "}
              <b>Cruce:</b> se intercambian posiciones entre dos padres.{" "}
              <b>Mutación:</b> se cambiaron {state.mutations} jugadores al azar.{" "}
              <b>Elitismo:</b> el mejor equipo histórico se conserva si ningún hijo lo supera.
            </>
          )
        }
        steps={[
          "Evaluar cada equipo: habilidad menos penalización si se pasa del presupuesto.",
          "Elegir padres entre los mejores (selección por torneo).",
          "Cruzar posiciones y mutar algunos jugadores al azar.",
          "Conservar al campeón (elitismo) y repetir.",
        ]}
        metrics={
          <>
            <MetricRow label="Habilidad del once" value={`${totalSkill} ★`} />
            <MetricRow label="Coste / presupuesto" value={`${state.bestCost} / ${budget}`} />
            <MetricRow label="¿Cumple el límite?" value={state.bestCost <= budget ? "Sí" : "No (penalizado)"} />
            <MetricRow label="Mutaciones en el último paso" value={state.mutations} />
          </>
        }
      />
    </>
  );
}
