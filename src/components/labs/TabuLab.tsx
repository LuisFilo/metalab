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
  useSim,
} from "./shared";

type Product = { name: string; price: number; value: number };
type TabuItem = { index: number; remaining: number };

type TabuState = {
  iteration: number;
  chosen: number[];
  cost: number;
  value: number;
  best: number[];
  bestValue: number;
  tabu: TabuItem[];
  log: string[];
  history: Array<{ i: number; best: number; current: number }>;
};

const PRODUCTS: Product[] = [
  { name: "Arroz", price: 12, value: 8 },
  { name: "Leche", price: 5, value: 5 },
  { name: "Huevos", price: 14, value: 9 },
  { name: "Pollo", price: 18, value: 10 },
  { name: "Frutas", price: 9, value: 7 },
  { name: "Cereal", price: 11, value: 6 },
  { name: "Aceite", price: 13, value: 8 },
  { name: "Pasta", price: 6, value: 6 },
  { name: "Queso", price: 15, value: 9 },
  { name: "Pan", price: 4, value: 4 },
  { name: "Jugo", price: 8, value: 5 },
  { name: "Tomates", price: 7, value: 6 },
];

function totals(chosen: number[]) {
  return chosen.reduce(
    (acc, index) => ({ cost: acc.cost + PRODUCTS[index].price, value: acc.value + PRODUCTS[index].value }),
    { cost: 0, value: 0 },
  );
}

function createState(seed: number, budget: number): TabuState {
  const rnd = makeRng(seed);
  const chosen: number[] = [];
  const order = Array.from({ length: PRODUCTS.length }, (_, i) => i);
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  for (const index of order) {
    if (totals(chosen).cost + PRODUCTS[index].price <= budget) chosen.push(index);
  }
  const { cost, value } = totals(chosen);
  return {
    iteration: 0,
    chosen,
    cost,
    value,
    best: [...chosen],
    bestValue: value,
    tabu: [],
    log: ["Carrito inicial: productos añadidos al azar dentro del presupuesto."],
    history: [{ i: 0, best: value, current: value }],
  };
}

function nextState(state: TabuState, rnd: () => number, budget: number, tenure: number): TabuState {
  const remaining = new Map(state.tabu.map((item) => [item.index, item.remaining - 1]));
  let bestMove: { index: number; chosen: number[]; value: number; cost: number; aspiration: boolean } | null = null;

  for (let index = 0; index < PRODUCTS.length; index++) {
    const isTabu = (remaining.get(index) ?? 0) > 0;
    const nextChosen = state.chosen.includes(index)
      ? state.chosen.filter((item) => item !== index)
      : [...state.chosen, index];
    const { cost, value } = totals(nextChosen);
    if (cost > budget) continue;
    const aspiration = value > state.bestValue;
    if (isTabu && !aspiration) continue;
    if (
      !bestMove ||
      value > bestMove.value ||
      (value === bestMove.value && cost < bestMove.cost)
    ) {
      bestMove = { index, chosen: nextChosen, value, cost, aspiration };
    }
  }

  const iteration = state.iteration + 1;
  if (!bestMove) {
    return {
      ...state,
      iteration,
      tabu: [...remaining.entries()].filter(([, n]) => n > 0).map(([index, n]) => ({ index, remaining: n })),
      log: ["No hay movimientos posibles sin exceder el presupuesto.", ...state.log].slice(0, 5),
      history: [...state.history, { i: iteration, best: state.bestValue, current: state.value }].slice(-90),
    };
  }

  const move = bestMove;
  const product = PRODUCTS[move.index];
  const action = state.chosen.includes(move.index) ? "Quitar" : "Añadir";
  const reason = move.aspiration ? " (aspiración: supera al mejor)" : "";
  const best = move.value > state.bestValue ? move.chosen : state.best;
  const tabu = [...remaining.entries()]
    .filter(([, n]) => n > 0)
    .map(([index, n]) => ({ index, remaining: n }));
  tabu.push({ index: move.index, remaining: tenure });

  return {
    iteration,
    chosen: move.chosen,
    cost: move.cost,
    value: move.value,
    best,
    bestValue: Math.max(state.bestValue, move.value),
    tabu,
    log: [`${action} ${product.name}${reason} → valor ${move.value}, coste ${move.cost}`, ...state.log].slice(0, 5),
    history: [...state.history, { i: iteration, best: Math.max(state.bestValue, move.value), current: move.value }].slice(-90),
  };
}

export function TabuLab() {
  const [budget, setBudget] = useState(60);
  const [tenure, setTenure] = useState(4);
  const [speed, setSpeed] = useState(60);

  const create = (seed: number) => createState(seed, budget);
  const advanceFn = (state: TabuState, rnd: () => number) => nextState(state, rnd, budget, tenure);
  const sim = useSim(create, advanceFn, speed, `${budget}-${tenure}`);
  const { state } = sim;

  const toggleProduct = (index: number) => {
    sim.mutate((current) => {
      const inCart = current.chosen.includes(index);
      if (!inCart && totals(current.chosen).cost + PRODUCTS[index].price > budget) return current;
      const chosen = inCart
        ? current.chosen.filter((item) => item !== index)
        : [...current.chosen, index];
      const { cost, value } = totals(chosen);
      return {
        ...current,
        chosen,
        cost,
        value,
        best: value > current.bestValue ? chosen : current.best,
        bestValue: Math.max(current.bestValue, value),
        log: [`${inCart ? "Quitaste" : "Añadiste"} ${PRODUCTS[index].name} manualmente`, ...current.log].slice(0, 5),
      };
    });
  };

  const tabuMap = new Map(state.tabu.map((item) => [item.index, item.remaining]));

  return (
    <>
      <LabHeader
        slug="tabu"
        iteration={state.iteration}
        bestLabel="MEJOR VALOR"
        bestValue={state.bestValue}
        status={<span style={{ fontSize: 16, color: sim.running ? "#15966b" : "#526078" }}>{sim.running ? "Explorando" : "En espera"}</span>}
      />
      <LabLayout
        title="Simulación: compras con memoria"
        subtitle="Haz clic en un producto para modificar el carrito; el algoritmo continuará desde ahí."
        tag="TS · Mochila"
        goal="Maximizar el valor de la compra sin exceder el dinero."
        visual={
          <>
            <div className="visualhead">
              <span>PRODUCTOS DEL MERCADO</span>
              <span>{state.chosen.length} en el carrito</span>
            </div>
            <table className="table">
              <thead>
                <tr><th></th><th>Producto</th><th>Precio</th><th>Valor</th><th>Estado</th></tr>
              </thead>
              <tbody>
                {PRODUCTS.map((product, index) => {
                  const selected = state.chosen.includes(index);
                  const blocked = tabuMap.get(index) ?? 0;
                  return (
                    <tr key={product.name} style={{ opacity: blocked ? 0.55 : 1 }}>
                      <td>
                        <button
                          className={`cartcheck${selected ? " on" : ""}`}
                          onClick={() => toggleProduct(index)}
                          title={selected ? "Quitar del carrito" : "Añadir al carrito"}
                        >
                          {selected ? "✓" : ""}
                        </button>
                      </td>
                      <td>{product.name}</td>
                      <td>${product.price}.000</td>
                      <td>
                        <div className="valuebar"><i style={{ width: `${clamp(product.value * 10, 0, 100)}%` }} /></div>
                      </td>
                      <td>{blocked > 0 ? <span className="tabubadge">tabú {blocked}</span> : <span className="sub">libre</span>}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            <div style={{ marginTop: 12 }}>
              <Meter label={`Presupuesto ($${budget}.000)`} value={state.cost} max={budget} color={state.cost > budget ? "#c25656" : "#536fe8"} suffix=".000" />
            </div>
            <div className="visualhead" style={{ marginTop: 14 }}>
              <span>LISTA TABÚ (MEMORIA RECIENTE)</span>
              <span>{state.tabu.length} bloqueos</span>
            </div>
            <div className="chiprow">
              {state.tabu.length === 0 ? (
                <span className="sub">Vacía: todos los movimientos están permitidos.</span>
              ) : (
                state.tabu.map((item) => (
                  <span className="tabuchip" key={item.index}>
                    {PRODUCTS[item.index].name} · {item.remaining}
                  </span>
                ))
              )}
            </div>
            <div className="logbox">
              {state.log.map((entry, index) => (
                <div key={`${entry}-${index}`}><span>{index === 0 ? "▸" : "·"}</span> {entry}</div>
              ))}
            </div>
          </>
        }
        chart={
          <Chart
            data={state.history}
            series={[
              { key: "best", name: "Mejor valor", color: "#15966b" },
              { key: "current", name: "Carrito actual", color: "#5574ed" },
            ]}
          />
        }
        controls={
          <>
            <Slider label="Presupuesto" value={budget} min={30} max={110} unit=" mil" onChange={setBudget} />
            <Slider label="Duración del bloqueo tabú" value={tenure} min={2} max={8} onChange={setTenure} />
            <Slider label="Velocidad" value={speed} min={10} max={100} unit="%" onChange={setSpeed} />
          </>
        }
        playback={<Playback running={sim.running} onToggle={sim.toggle} onStep={sim.advance} onReset={sim.reset} />}
        narration={
          <>
            {state.log[0]} Un producto movido recientemente no se puede volver a tocar durante {tenure} iteraciones,
            a menos que su movimiento supere al mejor carrito conocido: eso es la <b>aspiración</b>.
          </>
        }
        steps={[
          "Probar añadir o quitar un producto sin exceder el presupuesto.",
          "Elegir el movimiento que más mejora el valor de la compra.",
          "Ignorar los movimientos recientes en la lista tabú.",
          "Permitir un movimiento tabú solo por aspiración: supera al mejor global.",
        ]}
        metrics={
          <>
            <MetricRow label="Valor del carrito" value={state.value} />
            <MetricRow label="Mejor valor" value={state.bestValue} />
            <MetricRow label="Coste / presupuesto" value={`$${state.cost}.000 / $${budget}.000`} />
            <MetricRow label="Productos bloqueados" value={state.tabu.length} />
          </>
        }
      />
    </>
  );
}
