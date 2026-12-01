import type { World } from '@the-underground/engine';

/**
 * The Haunting: a game layer on top of the Kiro-built simulation engine.
 * Missions only READ the world (they never change engine rules), so the engine
 * stays the single source of truth.
 */

export type EventKind = 'blackout' | 'missing_bell' | 'stranger_arrives';

export const EVENT_IDS: Record<EventKind, string> = {
  blackout: 'evt_blackout',
  missing_bell: 'evt_missing_bell',
  stranger_arrives: 'evt_stranger_arrives',
};

export interface Progress {
  value: number;
  target: number;
  label: string;
}

export interface Mission {
  id: string;
  night: number;
  title: string;
  story: string;
  /** One line of story shown when the night is won. */
  beat: string;
  /** What Wisp says out loud when the night is won. */
  wispWin: string;
  goal: string;
  /** Which event the rumour trail should show first. */
  focus: string;
  seed: number;
  tickLimit: number;
  eventLimit: number;
  /** Finish within this many ticks for three stars / two stars. */
  starTicks: [number, number];
  progress: (w: World) => Progress;
  hints: string[];
}

// ── Helpers that read the world ──────────────────────────────────────────────

export function knowers(w: World, eventId: string): number {
  return w.characters.filter((c) => c.memories.some((m) => m.eventId === eventId)).length;
}

/** How many times the most-retold copy of a rumour has been passed on. */
export function maxHops(w: World, eventId: string): number {
  let best = 0;
  for (const c of w.characters) {
    for (const m of c.memories) {
      if (m.eventId !== eventId || m.confidence <= 0) continue;
      const hops = Math.round(Math.log(m.confidence) / Math.log(0.9));
      if (hops > best) best = hops;
    }
  }
  return best;
}

/** Villagers whose mood is at or below the given level (more negative = more scared). */
export function scaredBelow(w: World, level: number): number {
  return w.characters.filter((c) => c.mood <= level).length;
}

// ── The five nights ──────────────────────────────────────────────────────────

export const MISSIONS: Mission[] = [
  {
    id: 'vanishing-bell',
    night: 1,
    title: 'The Vanishing Bell',
    story: 'Nobody has rung the church bell since the old ringer died. Nobody noticed, either. Make them notice.',
    beat: 'In the church the bell rope still sways. Somewhere in the dark, a ghost remembers the weight of it.',
    wispWin: 'That rope... my hands knew it once.',
    goal: 'Make 4 villagers know the church bell has vanished.',
    focus: EVENT_IDS.missing_bell,
    seed: 6,
    tickLimit: 30,
    eventLimit: 1,
    starTicks: [14, 22],
    progress: (w) => ({
      value: knowers(w, EVENT_IDS.missing_bell),
      target: 4,
      label: 'villagers who know about the bell',
    }),
    hints: [
      'The bell hangs in the church. Somebody has to be standing there when it vanishes.',
      'Gossip needs two villagers in the same place. Watch who walks where.',
      'You only get one haunt tonight. Choose your moment.',
    ],
  },
  {
    id: 'double-fright',
    night: 2,
    title: 'Double Fright',
    story: 'One scare is a story. Two scares at once is a nightmare. Wisp hums an old hymn while you plan.',
    beat: 'Two villagers lie awake. One of them hums a tune and cannot say where she learned it.',
    wispWin: 'Ha! They hummed my song.',
    goal: 'Badly frighten 2 villagers at the same time.',
    focus: EVENT_IDS.missing_bell,
    seed: 11,
    tickLimit: 24,
    eventLimit: 2,
    starTicks: [10, 16],
    progress: (w) => ({
      value: scaredBelow(w, -0.35),
      target: 2,
      label: 'villagers badly frightened',
    }),
    hints: [
      'Fear fades quickly, so your scares have to land close together.',
      'Only villagers standing in the church lose their nerve when the bell vanishes.',
      'The blackout scares everyone a little. Pair it with the bell for a real fright.',
      'Tip: pause, then step one tick at a time to line up your scares.',
    ],
  },
  {
    id: 'chinese-whispers',
    night: 3,
    title: 'Chinese Whispers',
    story: 'A rumour is only truly haunted when nobody remembers where it started. Wisp knows how that feels.',
    beat: 'By the fourth retelling the bell had never rung, or had rung forever. Names get lost the same way.',
    wispWin: 'Four retellings and nobody knows who started it. Sound familiar?',
    goal: 'Get a villager to hear the bell rumour fourth-hand.',
    focus: EVENT_IDS.missing_bell,
    seed: 23,
    tickLimit: 40,
    eventLimit: 1,
    starTicks: [22, 30],
    progress: (w) => ({
      value: maxHops(w, EVENT_IDS.missing_bell),
      target: 4,
      label: 'retellings of the bell rumour',
    }),
    hints: [
      'Every retelling makes the story less certain. You need a long chain of whispers.',
      'Start early, then let the village do the work.',
      'The rumour tree on the right shows who told whom.',
    ],
  },
  {
    id: 'strangers-secret',
    night: 4,
    title: 'The Stranger\u2019s Secret',
    story: 'A hooded figure wanders into the square. Everyone must hear about it. Wisp has gone strangely quiet.',
    beat: 'The stranger left no footprints. Odalys swears he walked like the old bell-ringer. Nobody asks how she knows.',
    wispWin: 'A stranger everyone talks about. Funny how that works.',
    goal: 'Make all 6 villagers know about the hooded stranger.',
    focus: EVENT_IDS.stranger_arrives,
    seed: 31,
    tickLimit: 36,
    eventLimit: 2,
    starTicks: [22, 28],
    progress: (w) => ({
      value: knowers(w, EVENT_IDS.stranger_arrives),
      target: 6,
      label: 'villagers who know about the stranger',
    }),
    hints: [
      'The stranger appears in the square. Find out when it is busy.',
      'Two strangers are allowed. Use the second one to reach someone who was missed.',
      'The night watchman visits every place. Talkative villagers help too.',
    ],
  },
  {
    id: 'total-haunting',
    night: 5,
    title: 'The Total Haunting',
    story: 'The final night. Wisp asks one favour: make the whole village talk. Both secrets. Everyone.',
    beat: 'Every window is lit. Every mouth is busy. In the church tower, something stirs.',
    wispWin: 'You... are terrifyingly good at this.',
    goal: 'Make all 6 villagers know about the bell AND the stranger.',
    focus: EVENT_IDS.missing_bell,
    seed: 47,
    tickLimit: 40,
    eventLimit: 3,
    starTicks: [30, 36],
    progress: (w) => ({
      value: Math.min(
        knowers(w, EVENT_IDS.missing_bell),
        knowers(w, EVENT_IDS.stranger_arrives),
      ),
      target: 6,
      label: 'villagers who know both secrets',
    }),
    hints: [
      'The progress bar tracks whichever secret is spreading slowest.',
      'You can repeat an event if different villagers are standing in the right place.',
      'Remember the blackout: it reaches everybody, but it is not one of the secrets.',
    ],
  },
];

export function starsFor(mission: Mission, ticksUsed: number): 1 | 2 | 3 {
  if (ticksUsed <= mission.starTicks[0]) return 3;
  if (ticksUsed <= mission.starTicks[1]) return 2;
  return 1;
}
