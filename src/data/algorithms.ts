import { Dna, Thermometer, Orbit, Search, GitBranch } from "lucide-react";

export const algorithms = [
  {
    slug: "geneticos",
    number: "01",
    name: "Algoritmos genéticos",
    short: "GA",
    theme: "Equipo de fútbol",
    desc: "La selección natural inspira la búsqueda de un once competitivo sin superar el presupuesto.",
    detail: "Una población de equipos evoluciona mediante selección, cruces y mutaciones.",
    idea:
      "Cada equipo es un «individuo». Los mejores se reproducen, se mezclan y mutan para formar la siguiente generación. El presupuesto castiga a los equipos caros.",
    steps: [
      "Evaluar cada equipo: habilidad menos penalización si se pasa del presupuesto.",
      "Elegir padres entre los mejores (selección por torneo).",
      "Cruzar posiciones y mutar algunos jugadores al azar.",
      "Conservar al campeón (elitismo) y repetir.",
    ],
    icon: Dna,
    goal: "Maximizar la habilidad del once respetando el presupuesto.",
  },
  {
    slug: "recocido",
    number: "02",
    name: "Recocido simulado",
    short: "SA",
    theme: "Ruta de domicilios",
    desc: "Encuentra recorridos cortos aceptando ocasionalmente caminos peores mientras se enfría.",
    detail: "La temperatura controla la probabilidad de aceptar una solución peor.",
    idea:
      "Igual que el metal al enfriarse: al inicio se permiten movimientos que empeoran la ruta para salir de un mínimo local; al bajar la temperatura la búsqueda se vuelve cuidadosa.",
    steps: [
      "Proponer un cambio pequeño: intercambiar dos domicilios de la ruta.",
      "Calcular cuánto cambia la distancia (Δ).",
      "Aceptar siempre las mejoras; aceptar las peores con probabilidad e^(−Δ/T).",
      "Reducir la temperatura y repetir.",
    ],
    icon: Thermometer,
    goal: "Reducir la distancia total de la ruta de entregas.",
  },
  {
    slug: "enjambre",
    number: "03",
    name: "Enjambre de partículas",
    short: "PSO",
    theme: "Antena WiFi",
    desc: "Un grupo de partículas explora ubicaciones y aprende de sus mejores posiciones.",
    detail: "Cada partícula combina su experiencia con la mejor posición conocida por el grupo.",
    idea:
      "Cada partícula es una posible ubicación de la antena. Se mueve por la casa guiada por tres fuerzas: su inercia, su mejor punto personal y el mejor punto que encontró todo el grupo.",
    steps: [
      "Situamos partículas al azar y medimos la cobertura de cada una.",
      "Cada partícula recuerda su mejor posición personal.",
      "El grupo comparte su mejor posición global.",
      "Actualizamos velocidad con esas tres fuerzas y volamos hacia una nueva posición.",
    ],
    icon: Orbit,
    goal: "Encontrar una ubicación con buena cobertura de señal.",
  },
  {
    slug: "tabu",
    number: "04",
    name: "Búsqueda tabú",
    short: "TS",
    theme: "Compras del mercado",
    desc: "Explora combinaciones de productos y usa memoria para evitar repetir movimientos.",
    detail: "La lista tabú restringe temporalmente movimientos recientes.",
    idea:
      "La memoria evita dar vueltas en círculos. Un producto recién movido queda «bloqueado» por unas iteraciones, salvo que permita una compra mejor que la mejor conocida.",
    steps: [
      "Probar añadir o quitar un producto sin exceder el presupuesto.",
      "Elegir el movimiento que más mejora el valor de la compra.",
      "Ignorar los movimientos recientes en la lista tabú.",
      "Permitir un movimiento tabú solo por aspiración: supera al mejor global.",
    ],
    icon: Search,
    goal: "Maximizar el valor de la compra sin exceder el dinero.",
  },
  {
    slug: "diferencial",
    number: "05",
    name: "Evolución diferencial",
    short: "DE",
    theme: "Puente de papel",
    desc: "Mejora diseños combinando diferencias entre soluciones candidatas.",
    detail: "La mutación diferencial genera candidatos que compiten con sus diseños originales.",
    idea:
      "En vez de mutar al azar, se toman tres diseños y se usa la diferencia entre dos de ellos para proponer otro. El nuevo diseño solo reemplaza al anterior si aguanta más peso.",
    steps: [
      "Elegir un diseño objetivo y otros tres al azar.",
      "Crear un mutante: A + F · (B − C).",
      "Mesclar sus dimensiones con el objetivo según la probabilidad de cruce CR.",
      "Comparar resistencias: gana quien aguante más peso.",
    ],
    icon: GitBranch,
    goal: "Encontrar largo y alto que maximicen la resistencia estimada.",
  },
] as const;
