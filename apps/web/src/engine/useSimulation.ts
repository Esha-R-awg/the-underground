import { useCallback, useEffect, useRef, useState } from 'react';
import { createWorld, mulberry32, tick } from '@the-underground/engine';
import type { World, EventKind, LocationId, Rng } from '@the-underground/engine';

const BASE_TICK_MS = 1000;

export interface FeedLine {
  id: number;
  tick: number;
  text: string;
  kind: 'gossip' | 'event';
}

const EVENT_TEXT: Record<EventKind, string> = {
  blackout: '🕯 Darkness falls over the whole village.',
  missing_bell: '🔔 The church bell has vanished!',
  stranger_arrives: '🧥 A hooded stranger walks into the square.',
};

// ── Module-level singleton ────────────────────────────────────────────────────
// Computed once when the module loads, never during render.

function readSeed(): number {
  const params = new URLSearchParams(window.location.search);
  const raw = params.get('seed');
  if (raw !== null) {
    const n = parseInt(raw, 10);
    if (!isNaN(n)) return n;
  }
  // Default seed chosen because news spreads well no matter when an event is
  // triggered (see docs/manual-changes.md). Use ?seed=N to try other villages.
  return 6;
}

export const DEFAULT_SEED: number = readSeed();
const initialRng: Rng = mulberry32(DEFAULT_SEED);
const initialWorld: World = createWorld(DEFAULT_SEED);

/**
 * Called after every tick. Return `true` to ask the simulation to pause
 * (for example when a mission has just been won or lost).
 */
export type TickHandler = (world: World, gossipCount: number) => boolean | void;

// ── Hook ─────────────────────────────────────────────────────────────────────

export function useSimulation(onTick?: TickHandler) {
  // rng and worldRef are mutation targets: never read during render.
  const rng = useRef<Rng>(initialRng);
  const worldRef = useRef<World>(initialWorld);
  const seedRef = useRef<number>(DEFAULT_SEED);
  const feedId = useRef(0);
  const onTickRef = useRef<TickHandler | undefined>(onTick);

  const [world, setWorld] = useState<World>(() => structuredClone(initialWorld));
  const [feed, setFeed] = useState<FeedLine[]>([]);
  const [paused, setPaused] = useState(false);
  const [speed, setSpeed] = useState<1 | 2>(1);

  useEffect(() => {
    onTickRef.current = onTick;
  }, [onTick]);

  const pushFeed = useCallback((lines: Omit<FeedLine, 'id'>[]) => {
    if (lines.length === 0) return;
    const stamped = lines.map((l) => ({ ...l, id: ++feedId.current }));
    setFeed((prev) => [...prev, ...stamped].slice(-200));
  }, []);

  const advance = useCallback(() => {
    const result = tick(worldRef.current, rng.current);
    setWorld(structuredClone(worldRef.current));
    const at = worldRef.current.tick;
    pushFeed(result.gossipLines.map((text) => ({ tick: at, text, kind: 'gossip' as const })));
    const stop = onTickRef.current?.(worldRef.current, result.gossipLines.length);
    if (stop === true) setPaused(true);
  }, [pushFeed]);

  const triggerEvent = useCallback((kind: EventKind, location: LocationId) => {
    worldRef.current.pendingEvent = { kind, location };
    pushFeed([{ tick: worldRef.current.tick + 1, text: EVENT_TEXT[kind], kind: 'event' }]);
    advance();
  }, [advance, pushFeed]);

  /** Start a fresh village from a seed (defaults to the current one). */
  const loadSeed = useCallback((seed?: number) => {
    const s = seed ?? seedRef.current;
    seedRef.current = s;
    rng.current = mulberry32(s);
    worldRef.current = createWorld(s);
    setWorld(structuredClone(worldRef.current));
    setFeed([]);
  }, []);

  useEffect(() => {
    if (paused) return;
    const id = window.setInterval(advance, BASE_TICK_MS / speed);
    return () => window.clearInterval(id);
  }, [advance, paused, speed]);

  const togglePause = useCallback(() => setPaused((p) => !p), []);
  const toggleSpeed = useCallback(() => setSpeed((s) => (s === 1 ? 2 : 1)), []);

  return {
    world,
    feed,
    paused,
    speed,
    setPaused,
    triggerEvent,
    step: advance,
    loadSeed,
    togglePause,
    toggleSpeed,
  };
}
