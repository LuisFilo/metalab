"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, Dna, Thermometer, Orbit, Search, GitBranch, LayoutDashboard, FlaskConical } from "lucide-react";

const items = [
  { href: "/", label: "Inicio", Icon: LayoutDashboard },
  { href: "/guia", label: "Guía visual", Icon: BookOpen },
  { href: "/geneticos", label: "Algoritmos genéticos", Icon: Dna },
  { href: "/recocido", label: "Recocido simulado", Icon: Thermometer },
  { href: "/enjambre", label: "Enjambre de partículas", Icon: Orbit },
  { href: "/tabu", label: "Búsqueda tabú", Icon: Search },
  { href: "/diferencial", label: "Evolución diferencial", Icon: GitBranch },
];

export function Shell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  return (
    <div className="app">
      <aside className="sidebar">
        <Link href="/" className="brand" style={{ textDecoration: "none", color: "inherit" }}>
          <div className="brandmark"><FlaskConical size={19} /></div>
          <span>MetaLab</span>
        </Link>
        <div className="navlabel">MENÚ PRINCIPAL</div>
        {items.map(({ href, label, Icon }) => (
          <Link key={href} href={href} className={"navlink " + (path === href ? "active" : "")}>
            <Icon size={17} />
            <span>{label}</span>
          </Link>
        ))}
        <div style={{ position: "absolute", bottom: 24, left: 20, right: 20, fontSize: 10, color: "#a0a9b8", lineHeight: 1.6 }}>
          Un espacio para comprender la optimización experimentando.
        </div>
      </aside>
      <main className="main">{children}</main>
    </div>
  );
}
