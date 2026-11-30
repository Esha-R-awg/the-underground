import { describe, it, expect } from 'vitest';
import { createWorld, tick, mulberry32 } from '@the-underground/engine';
import type { World } from '@the-underground/engine';
import { MISSIONS, starsFor, knowers, maxHops, scaredBelow, EVENT_IDS } from './missions';
import type { EventKind, Mission } from './missions';

const LOCATION: Record<EventKind, string> = {
  blackout: 'inn',
  missing_bell: 'church',
  stranger_arrives: 'square',
};

interface Plan {
  t: number;
  kind: EventKind;
}

/** Play a mission the way the game does and return the tick it was won on (or null). */
function play(m: Mission, plan: Plan[]): number | null {
  const world = createWorld(m.seed);
  const rng = mulberry32(m.seed);
  let next = 0;
  const done = () => {
    const p = m.progress(world);
    return p.value >= p.target;
  };
  while (world.tick < m.tickLimit) {
    while (next < plan.length && plan[next]!.t === world.tick) {
      world.pendingEvent = { kind: plan[next]!.kind, location: LOCATION[plan[next]!.kind] };
      next++;
      tick(world, rng);
      if (done()) return world.tick;
      if (world.tick >= m.tickLimit) return null;
    }
    tick(world, rng);
    if (done()) return world.tick;
  }
  return null;
}

// A known good plan for every night (found by brute-force search over timings).
const WINNING_PLANS: Record<string, Plan[]> = {
  'vanishing-bell': [{ t: 0, kind: 'missing_bell' }],
  'double-fright': [{ t: 3, kind: 'blackout' }, { t: 5, kind: 'missing_bell' }],
  'chinese-whispers': [{ t: 4, kind: 'missing_bell' }],
  'strangers-secret': [{ t: 4, kind: 'stranger_arrives' }],
  'total-haunting': [{ t: 0, kind: 'missing_bell' }, { t: 4, kind: 'stranger_arrives' }],
};

describe('missions', () => {
  it('there are five nights with unique ids and sane limits', () => {
    expect(MISSIONS).toHaveLength(5);
    expect(new Set(MISSIONS.map((m) => m.id)).size).toBe(5);
    for (const m of MISSIONS) {
      expect(m.eventLimit).toBeGreaterThanOrEqual(1);
      expect(m.tickLimit).toBeGreaterThan(m.starTicks[1]);
      expect(m.starTicks[0]).toBeLessThan(m.starTicks[1]);
    }
  });

  for (const m of MISSIONS) {
    it(`${m.title}: cannot be won by doing nothing`, () => {
      expect(play(m, [])).toBeNull();
    });

    it(`${m.title}: is winnable within its limits, with three stars possible`, () => {
      const plan = WINNING_PLANS[m.id]!;
      expect(plan.length).toBeLessThanOrEqual(m.eventLimit);
      const won = play(m, plan);
      expect(won).not.toBeNull();
      expect(starsFor(m, won!)).toBe(3);
    });
  }
});

describe('mission helpers', () => {
  const world = (): World => createWorld(1);

  it('knowers counts villagers holding a memory of the event', () => {
    const w = world();
    expect(knowers(w, EVENT_IDS.missing_bell)).toBe(0);
    w.characters[0]!.memories.push({ eventId: EVENT_IDS.missing_bell, tick: 1, heardFrom: 'witnessed', text: '', confidence: 1 });
    expect(knowers(w, EVENT_IDS.missing_bell)).toBe(1);
  });

  it('maxHops reads retellings from confidence (0.9 per retelling)', () => {
    const w = world();
    w.characters[0]!.memories.push({ eventId: EVENT_IDS.missing_bell, tick: 1, heardFrom: 'witnessed', text: '', confidence: 1 });
    w.characters[1]!.memories.push({ eventId: EVENT_IDS.missing_bell, tick: 2, heardFrom: 'mara', text: '', confidence: 0.9 * 0.9 * 0.9 });
    expect(maxHops(w, EVENT_IDS.missing_bell)).toBe(3);
  });

  it('scaredBelow counts villagers at or below a mood level', () => {
    const w = world();
    w.characters[0]!.mood = -0.5;
    w.characters[1]!.mood = -0.2;
    expect(scaredBelow(w, -0.35)).toBe(1);
  });

  it('starsFor gives fewer stars the longer it takes', () => {
    const m = MISSIONS[0]!;
    expect(starsFor(m, m.starTicks[0])).toBe(3);
    expect(starsFor(m, m.starTicks[1])).toBe(2);
    expect(starsFor(m, m.starTicks[1] + 1)).toBe(1);
  });
});
