"use client";

function GeneticPicture() {
  return (
    <div className="illustration">
      <div className="visualhead"><span>MISMOS EQUIPOS, TRES GENERACIONES</span><span>verde = mejor notable</span></div>
      {[2, 5, 8].map((green, generation) => (
        <div className="genline" key={generation}>
          <span className="genlabel">GEN {generation + 1}</span>
          <div className="genchips">
            {Array.from({ length: 11 }, (_, i) => (
              <i className={`chip${i < green ? " on" : ""}`} key={i} />
            ))}
          </div>
          {generation < 2 && <span className="genarrow">↓</span>}
        </div>
      ))}
      <div className="sub" style={{ marginTop: 10 }}>Los mejores se repiten; algunos cambios nuevos se cuelan en cada ronda.</div>
    </div>
  );
}

function AnnealingPicture() {
  return (
    <div className="illustration">
      <div className="visualhead"><span>DE RUTA LARGA A RUTA CORTA</span><span>azul = actual · verde = mejor</span></div>
      <svg viewBox="0 0 200 90" className="illsvg">
        <polyline points="18,62 58,22 105,58 150,20 185,62" fill="none" stroke="#5574ed" strokeWidth="1.6" strokeDasharray="4 3" />
        <polyline points="18,62 55,70 105,30 150,45 185,62" fill="none" stroke="#19a879" strokeWidth="2.2" />
        {[[18, 62], [55, 70], [105, 30], [150, 45], [185, 62]].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="2.6" fill="#fff" stroke="#5574ed" strokeWidth="1.4" />
        ))}
      </svg>
      <div className="minithermos">
        <div><span>Al inicio: T alta</span><div className="meter"><i style={{ width: "85%", background: "linear-gradient(90deg,#f3a77a,#e26060)" }} /></div></div>
        <div><span>Al final: T baja</span><div className="meter"><i style={{ width: "18%", background: "#5574ed" }} /></div></div>
      </div>
      <div className="sub" style={{ marginTop: 8 }}>Caliente acepta casi todo; frío casi solo acepta mejoras.</div>
    </div>
  );
}

const PARTICLES = [
  { x: 24, y: 28, bx: 38, by: 40 },
  { x: 74, y: 20, bx: 62, by: 34 },
  { x: 30, y: 72, bx: 44, by: 58 },
  { x: 82, y: 66, bx: 66, by: 56 },
  { x: 52, y: 84, bx: 54, by: 62 },
];

function SwarmPicture() {
  return (
    <div className="illustration">
      <div className="visualhead"><span>CADA PUNTO ES UNA POSIBILIDAD DE ANTENA</span><span>verde = mejor del grupo</span></div>
      <svg viewBox="0 0 100 100" className="illsvg square">
        <rect x="2" y="2" width="96" height="96" rx="4" fill="#f8faff" stroke="#dfe4f2" strokeWidth="1" />
        {PARTICLES.map((p, i) => (
          <g key={i}>
            <line x1={p.x} y1={p.y} x2={p.bx} y2={p.by} stroke="#5574ed" strokeWidth="0.7" strokeDasharray="2 1.5" />
            <circle cx={p.bx} cy={p.by} r="1.8" fill="#fff" stroke="#5574ed" strokeWidth="0.8" />
            <circle cx={p.x} cy={p.y} r="2.6" fill="#5574ed" />
          </g>
        ))}
        <circle cx="51" cy="50" r="5" fill="#d9f3e8" />
        <circle cx="51" cy="50" r="3" fill="#19a879" />
      </svg>
      <div className="sub" style={{ marginTop: 8 }}>Azul = rumbo personal · verde = pista compartida por todos.</div>
    </div>
  );
}

function TabuPicture() {
  return (
    <div className="illustration">
      <div className="visualhead"><span>MEMORIA RECIENTE DEL MERCADO</span><span>contador = rondas bloqueadas</span></div>
      <div className="tabupicture">
        <span className="tabucard ok">Arroz <b>libre</b></span>
        <span className="tabucard blocked">Leche <b>tabú 3</b></span>
        <span className="tabucard blocked">Huevos <b>tabú 2</b></span>
        <span className="tabucard ok">Pan <b>libre</b></span>
      </div>
      <div className="tabuarrow">↷ El producto bloqueado se salta… <b>salvo que sea una compra mejor que todas</b> (aspiración).</div>
    </div>
  );
}

function DifferentialPicture() {
  return (
    <div className="illustration">
      <div className="visualhead"><span>LA DIFERENCIA MARCA LA DIRECCIÓN</span><span>F escala el salto</span></div>
      <div className="depicture">
        {[
          { h: 28, label: "A", tone: "plain" },
          { h: 46, label: "B", tone: "plain" },
          { h: 16, label: "C", tone: "plain" },
        ].map((item, i) => (
          <div className="demini" key={item.label}>
            <svg viewBox="0 0 70 55">
              <line x1="5" y1="48" x2="65" y2="48" stroke="#cbd3e4" strokeWidth="2" />
              <path d={`M 8 46 Q 35 ${46 - item.h} 62 46`} fill="none" stroke="#8e9bd0" strokeWidth="3" />
            </svg>
            <b>{item.label}</b>
            {i < 2 && <span className="deop">{i === 0 ? "+" : "−"}</span>}
          </div>
        ))}
        <span className="deop">→</span>
        <div className="demini winner">
          <svg viewBox="0 0 70 55">
            <line x1="5" y1="48" x2="65" y2="48" stroke="#cbd3e4" strokeWidth="2" />
            <path d="M 8 46 Q 35 8 62 46" fill="none" stroke="#19a879" strokeWidth="3" />
          </svg>
          <b>nuevo</b>
        </div>
      </div>
      <div className="formula">nuevo = A + F · (B − C)</div>
    </div>
  );
}

export function Illustration({ slug }: { slug: string }) {
  switch (slug) {
    case "geneticos":
      return <GeneticPicture />;
    case "recocido":
      return <AnnealingPicture />;
    case "enjambre":
      return <SwarmPicture />;
    case "tabu":
      return <TabuPicture />;
    case "diferencial":
      return <DifferentialPicture />;
    default:
      return null;
  }
}
