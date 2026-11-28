"use client";

import { GeneticLab } from "./labs/GeneticLab";
import { AnnealingLab } from "./labs/AnnealingLab";
import { SwarmLab } from "./labs/SwarmLab";
import { TabuLab } from "./labs/TabuLab";
import { DifferentialLab } from "./labs/DifferentialLab";

export function Lab({ slug }: { slug: string }) {
  switch (slug) {
    case "geneticos":
      return <GeneticLab />;
    case "recocido":
      return <AnnealingLab />;
    case "enjambre":
      return <SwarmLab />;
    case "tabu":
      return <TabuLab />;
    case "diferencial":
      return <DifferentialLab />;
    default:
      return null;
  }
}
