import React from "react";
import { Braces, Database, Layers, MonitorSmartphone, Server, Terminal } from "lucide-react";

export function CategoryIcon({ name, size = 28 }: { name: string; size?: number }) {
  const n = name.toLowerCase();
  const Icon = n.includes("c#") ? Braces
    : n.includes("api") || n.includes("asp") ? Server
    : n.includes("sql") || n.includes("entity") || n.includes("database") || /\bef\b/.test(n) ? Database
    : n.includes("arch") || n.includes("system") ? Layers
    : n.includes("front") || n.includes("javascript") ? MonitorSmartphone
    : Terminal;
  return <Icon size={size} aria-hidden />;
}

/** Identity colour for a category, stable across pages. */
export const categoryTone = (id: number | string) => `tone-${Math.abs(Number(id) - 1) % 4 || 0}`;
