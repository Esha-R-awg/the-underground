import { useState } from 'react';
import type { World } from '@the-underground/engine';
import { CHARACTER_COLOURS } from '../canvas/renderer';

const EVENTS: { id: string; label: string }[] = [
  { id: 'evt_missing_bell', label: 'Bell' },
  { id: 'evt_stranger_arrives', label: 'Stranger' },
  { id: 'evt_blackout', label: 'Blackout' },
];

interface Node {
  id: string;
  name: string;
  depth: number;
  from: string | null;
  confidence: number;
}

/** Work out who told whom for one event, and how many retellings deep each villager is. */
function buildNodes(world: World, eventId: string): Node[] {
  const info = new Map<string, { from: string | null; confidence: number }>();
  for (const c of world.characters) {
    const m = c.memories.find((x) => x.eventId === eventId);
    if (m) info.set(c.id, { from: m.heardFrom === 'witnessed' ? null : m.heardFrom, confidence: m.confidence });
  }
  const depthOf = (id: string, guard = 0): number => {
    const entry = info.get(id);
    if (!entry || entry.from === null || guard > 8) return 0;
    return 1 + depthOf(entry.from, guard + 1);
  };
  return world.characters
    .filter((c) => info.has(c.id))
    .map((c) => {
      const entry = info.get(c.id)!;
      return { id: c.id, name: c.name, depth: depthOf(c.id), from: entry.from, confidence: entry.confidence };
    });
}

export function RumourTree({ world, preferred }: { world: World; preferred?: string }) {
  const present = EVENTS.filter((e) => world.characters.some((c) => c.memories.some((m) => m.eventId === e.id)));
  const [picked, setPicked] = useState<string | null>(null);
  const fallback = preferred && present.some((e) => e.id === preferred) ? preferred : present[0]?.id;
  const active = picked && present.some((e) => e.id === picked) ? picked : fallback;

  if (!active) {
    return (
      <div className="tree-card">
        <h3>Rumour trail</h3>
        <p className="tree-empty">Nothing has happened yet. Haunt something and watch the whispers branch out here.</p>
      </div>
    );
  }

  const nodes = buildNodes(world, active);
  const maxDepth = Math.max(0, ...nodes.map((n) => n.depth));
  const cols = new Map<number, Node[]>();
  for (const n of nodes) cols.set(n.depth, [...(cols.get(n.depth) ?? []), n]);
  const maxRows = Math.max(1, ...[...cols.values()].map((c) => c.length));

  const W = 280;
  const pos = new Map<string, { x: number; y: number }>();
  let H: number;
  if (maxDepth === 0) {
    // Everyone saw it first-hand (like a blackout): lay them out in a single row.
    const n = nodes.length;
    nodes.forEach((node, i) => {
      pos.set(node.id, { x: n === 1 ? W / 2 : 24 + (i * (W - 48)) / (n - 1), y: 26 });
    });
    H = 62;
  } else {
    const colW = (W - 70) / maxDepth;
    const rowH = 44;
    H = maxRows * rowH + 18;
    for (const [d, list] of cols) {
      list.forEach((node, i) => {
        pos.set(node.id, {
          x: 35 + d * colW,
          y: 18 + (i + (maxRows - list.length) / 2) * rowH + rowH / 2 - 8,
        });
      });
    }
  }

  return (
    <div className="tree-card">
      <h3>Rumour trail</h3>
      <div className="tree-tabs">
        {present.map((e) => (
          <button key={e.id} className={e.id === active ? 'on' : ''} onClick={() => setPicked(e.id)}>
            {e.label}
          </button>
        ))}
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label="Who told whom about this event">
        <defs>
          <marker id="arr" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M0 0L8 4L0 8z" fill="#8ec8ff" />
          </marker>
        </defs>
        {nodes.map((n) => {
          if (!n.from) return null;
          const a = pos.get(n.from);
          const b = pos.get(n.id);
          if (!a || !b) return null;
          return (
            <line key={`e-${n.id}`} x1={a.x + 13} y1={a.y} x2={b.x - 15} y2={b.y} stroke="#8ec8ff" strokeWidth="1.6" markerEnd="url(#arr)" opacity="0.8" />
          );
        })}
        {nodes.map((n) => {
          const p = pos.get(n.id);
          if (!p) return null;
          const colour = CHARACTER_COLOURS[n.id] ?? '#fff';
          return (
            <g key={n.id}>
              <circle cx={p.x} cy={p.y} r="13" fill={colour} stroke={n.from ? '#8ec8ff' : '#f2c46d'} strokeWidth="2.5" />
              <text x={p.x} y={p.y + 4.5} textAnchor="middle" fontSize="13" fontWeight="700" fontFamily="Georgia,serif" fill="#150f26">
                {n.name.charAt(0)}
              </text>
              <text x={p.x} y={p.y + 27} textAnchor="middle" fontSize="10.5" fontFamily="Georgia,serif" fill="#cfc6ee">
                {Math.round(n.confidence * 100)}%
              </text>
            </g>
          );
        })}
      </svg>
      <p className="tree-note">Gold ring: saw it. Blue ring: heard it. Each retelling loses a little certainty.</p>
    </div>
  );
}
