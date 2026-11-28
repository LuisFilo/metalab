"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { Pause, Play, RotateCcw, SkipForward, TrendingUp } from "lucide-react";
import {
  CartesianGrid,
  Line,
  LineChart,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { algorithms } from "@/data/algorithms";

export function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

/** Generador determinista: se usa solo para el estado inicial (SSR e hidratación idénticos). */
export function makeRng(seed: number) {
  let s = seed >>> 0 || 1;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function randInt(rnd: () => number, min: number, max: number) {
  return min + Math.floor(rnd() * (max - min + 1));
}

export function pick<T>(rnd: () => number, items: readonly T[]): T {
  return items[randInt(rnd, 0, items.length - 1)];
}

export function shuffle<T>(rnd: () => number, items: readonly T[]): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = randInt(rnd, 0, i);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/**
 * Motor común de simulación: reproduce, pausa, avanza paso a paso y reinicia.
 * El estado inicial es determinista; la aleatoriedad de cada paso ocurre solo en el navegador.
 */
export function useSim<S>(
  create: (seed: number) => S,
  advanceFn: (state: S, rnd: () => number) => S,
  speed: number,
  paramKey: string,
) {
  const [state, setState] = useState<S>(() => create(1));
  const [running, setRunning] = useState(false);

  const stateRef = useRef(state);
  stateRef.current = state;
  const seedRef = useRef(1);
  const createRef = useRef(create);
  createRef.current = create;
  const advanceRef = useRef(advanceFn);
  advanceRef.current = advanceFn;
  const speedRef = useRef(speed);
  speedRef.current = speed;

  const advance = useCallback(() => {
    const next = advanceRef.current(stateRef.current, Math.random);
    stateRef.current = next;
    setState(next);
  }, []);

  const mutate = useCallback((fn: (current: S) => S) => {
    const next = fn(stateRef.current);
    stateRef.current = next;
    setState(next);
  }, []);

  const reset = useCallback(() => {
    setRunning(false);
    seedRef.current += 1;
    const next = createRef.current(seedRef.current);
    stateRef.current = next;
    setState(next);
  }, []);

  const resetRef = useRef(reset);
  resetRef.current = reset;

  // Cambiar parámetros reinicia el experimento con la nueva configuración.
  useEffect(() => {
    resetRef.current();
  }, [paramKey]);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(advance, Math.max(140, 1150 - speedRef.current * 9));
    return () => window.clearInterval(id);
  }, [running, speed, advance]);

  return {
    state,
    running,
    toggle: () => setRunning((value) => !value),
    advance,
    reset,
    mutate,
  };
}

export function Stat({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="stat">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

export function LabHeader({
  slug,
  iteration,
  bestLabel,
  bestValue,
  status,
}: {
  slug: string;
  iteration: number;
  bestLabel: string;
  bestValue: ReactNode;
  status: ReactNode;
}) {
  const algo = algorithms.find((item) => item.slug === slug)!;
  return (
    <>
      <div className="topline">
        <div className="crumb">Laboratorios / {algo.name}</div>
        <div className="pill">● Simulación lista</div>
      </div>
      <div className="eyebrow" style={{ color: "#718096" }}>
        LABORATORIO {algo.number} · {algo.short}
      </div>
      <h1 className="page-title">{algo.name}</h1>
      <p className="lead">{algo.idea}</p>
      <div className="statrow">
        <Stat label="ITERACIÓN" value={iteration} />
        <Stat label={bestLabel} value={bestValue} />
        <Stat label="ESTADO" value={status} />
      </div>
    </>
  );
}

export function Slider({
  label,
  value,
  min,
  max,
  step = 1,
  unit = "",
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  onChange: (value: number) => void;
}) {
  return (
    <div className="control">
      <label>
        <span>{label}</span>
        <span style={{ color: "#536fe8" }}>
          {value}
          {unit}
        </span>
      </label>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
      />
    </div>
  );
}

export function Playback({
  running,
  onToggle,
  onStep,
  onReset,
}: {
  running: boolean;
  onToggle: () => void;
  onStep: () => void;
  onReset: () => void;
}) {
  return (
    <div className="btnrow">
      <button className="btn" onClick={onToggle}>
        {running ? <Pause size={13} /> : <Play size={13} />} {running ? "Pausar" : "Ejecutar"}
      </button>
      <button className="btn secondary" onClick={onStep}>
        <SkipForward size={13} /> Paso a paso
      </button>
      <button className="btn secondary" onClick={onReset} title="Reiniciar">
        <RotateCcw size={13} />
      </button>
    </div>
  );
}

export type Series = { key: string; name: string; color: string };

export function Chart({
  data,
  series,
  domain,
  valueLabel,
}: {
  data: Array<Record<string, number>>;
  series: Series[];
  domain?: [number | "auto", number | "auto"];
  valueLabel?: string;
}) {
  return (
    <div style={{ height: 190 }}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 6, right: 10, bottom: 0, left: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#edf0f6" />
          <XAxis dataKey="i" tick={{ fontSize: 10 }} />
          <YAxis
            domain={domain ?? [0, "auto"]}
            tick={{ fontSize: 10 }}
            width={38}
            label={valueLabel ? { value: valueLabel, angle: -90, position: "insideLeft", fontSize: 10 } : undefined}
          />
          <Tooltip />
          <Legend wrapperStyle={{ fontSize: 11 }} />
          {series.map((item) => (
            <Line
              key={item.key}
              type="monotone"
              dataKey={item.key}
              name={item.name}
              stroke={item.color}
              strokeWidth={2.4}
              dot={false}
              isAnimationActive={false}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export function Meter({
  label,
  value,
  max,
  color = "#536fe8",
  suffix = "",
}: {
  label: string;
  value: number;
  max: number;
  color?: string;
  suffix?: string;
}) {
  const pct = clamp((value / Math.max(max, 1)) * 100, 0, 100);
  return (
    <div className="meterblock">
      <div className="meterlabel">
        <span>{label}</span>
        <b>
          {value}
          {suffix}
        </b>
      </div>
      <div className="meter">
        <i style={{ width: `${pct}%`, background: color }} />
      </div>
    </div>
  );
}

export function MetricRow({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="metric">
      <span>{label}</span>
      <b>{value}</b>
    </div>
  );
}

export function Steps({ items, title = "Cómo funciona" }: { items: string[]; title?: string }) {
  return (
    <div className="steps">
      <b>{title}</b>
      <ol>
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ol>
    </div>
  );
}

export function LabLayout({
  title,
  subtitle,
  tag,
  visual,
  chart,
  controls,
  playback,
  narration,
  metrics,
  steps,
  goal,
}: {
  title: string;
  subtitle: string;
  tag: string;
  visual: ReactNode;
  chart: ReactNode;
  controls: ReactNode;
  playback: ReactNode;
  narration: ReactNode;
  metrics: ReactNode;
  steps: string[];
  goal: string;
}) {
  return (
    <>
      <div className="labgrid">
        <section className="panel">
          <div className="panelhead">
            <div>
              <h3>{title}</h3>
              <div className="sub">{subtitle}</div>
            </div>
            <span className="tag">{tag}</span>
          </div>
          <div className="visual" style={{ marginTop: 17 }}>
            {visual}
          </div>
          <div style={{ marginTop: 21 }}>
            <h3>Evolución del resultado</h3>
            <div className="sub">Calidad de la mejor solución encontrada en cada iteración.</div>
            <div style={{ marginTop: 12 }}>{chart}</div>
          </div>
        </section>
        <aside className="panel">
          <h3>Configura el algoritmo</h3>
          <div className="sub">Mueve los controles y observa cómo cambia la búsqueda.</div>
          {controls}
          {playback}
          <div className="explain">
            <b>¿Qué está pasando?</b>
            <br />
            {narration}
          </div>
          <Steps items={steps} />
          <div style={{ marginTop: 18 }}>
            <h3>Objetivo</h3>
            <div className="sub" style={{ marginTop: 7 }}>
              {goal}
            </div>
            <div style={{ marginTop: 8 }}>{metrics}</div>
          </div>
        </aside>
      </div>
      <div className="explain note">
        <b>
          <TrendingUp size={14} style={{ display: "inline", verticalAlign: "middle" }} /> Nota académica:
        </b>{" "}
        Esta es una ejemplificación didáctica. Las reglas y las cifras están simplificadas para entender la
        intuición de cada metaheurística; no son simulaciones profesionales.
      </div>
      <div className="footer">MetaLab · Simulación educativa · Los resultados son ilustrativos.</div>
    </>
  );
}
