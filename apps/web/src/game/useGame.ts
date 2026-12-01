import { useCallback, useEffect, useRef, useState } from 'react';
import type { World, EventKind } from '@the-underground/engine';
import { useSimulation, DEFAULT_SEED } from '../engine/useSimulation';
import { MISSIONS, starsFor } from './missions';
import type { Mission, Progress } from './missions';
import * as sfx from './audio';
import { WISP_MUSINGS, EPILOGUE } from './story';

export type Mode = 'title' | 'briefing' | 'playing' | 'result' | 'epilogue' | 'sandbox';

export interface GameResult {
  won: boolean;
  stars: 0 | 1 | 2 | 3;
  ticksUsed: number;
  eventsUsed: number;
}

export interface GhostLine {
  id: number;
  text: string;
}

const EVENT_LOCATION = {
  blackout: 'inn',
  missing_bell: 'church',
  stranger_arrives: 'square',
} as const;

const GHOST_QUIPS = {
  blackout: ['Lights out! Bwahaha.', 'Who needs candles anyway?', 'Ooh, the dark. My favourite.'],
  missing_bell: ['The bell is gone! Who will tell whom?', 'Ding... dong... nothing. Perfect.', 'A church with no bell. How awkward.'],
  stranger_arrives: ['A stranger in the square. How mysterious.', 'Hooded, silent, suspicious. Chef\u2019s kiss.', 'Nobody invited him. That is the best part.'],
} as const;

const IDLE_JOKES = [
  'Psst. The living are very patient. I am not.',
  'I would knock something over, but I have no hands.',
  'Is it me, or is it getting spooky in here?',
  ...WISP_MUSINGS,
];

const STORE_KEY = 'underground.stars';

function loadStars(): Record<string, number> {
  try {
    const raw = window.localStorage.getItem(STORE_KEY);
    return raw ? (JSON.parse(raw) as Record<string, number>) : {};
  } catch {
    return {};
  }
}

function saveStars(stars: Record<string, number>): void {
  try {
    window.localStorage.setItem(STORE_KEY, JSON.stringify(stars));
  } catch {
    // Storage can be unavailable; progress just will not persist.
  }
}

export function useGame() {
  const [mode, setMode] = useState<Mode>('title');
  const [missionIndex, setMissionIndex] = useState(0);
  const [eventsUsed, setEventsUsed] = useState(0);
  const [result, setResult] = useState<GameResult | null>(null);
  const [ghost, setGhost] = useState<GhostLine | null>(null);
  const [muted, setMutedState] = useState(false);
  const [bestStars, setBestStars] = useState<Record<string, number>>(loadStars);

  // Values the tick handler needs without re-creating it every render
  const modeRef = useRef<Mode>('title');
  const missionRef = useRef<Mission>(MISSIONS[0] as Mission);
  const ghostId = useRef(0);
  const hintIndex = useRef(0);
  const heardGossip = useRef(false);
  const eventsUsedRef = useRef(0);

  const mission = MISSIONS[missionIndex] as Mission;

  const say = useCallback((text: string) => {
    setGhost({ id: ++ghostId.current, text });
  }, []);

  const handleTick = useCallback((w: World, gossipCount: number): boolean => {
    if (gossipCount > 0) {
      sfx.whisper();
      if (!heardGossip.current && modeRef.current === 'playing') {
        heardGossip.current = true;
        say('Psst... did you hear that? They are whispering about it!');
      }
    }
    if (modeRef.current !== 'playing') return false;
    const m = missionRef.current;
    const p = m.progress(w);
    const won = p.value >= p.target;
    const out = !won && w.tick >= m.tickLimit;
    if (!won && !out) return false;

    const stars = won ? starsFor(m, w.tick) : 0;
    modeRef.current = 'result';
    setMode('result');
    setResult({ won, stars, ticksUsed: w.tick, eventsUsed: eventsUsedRef.current });
    if (won) {
      sfx.chime();
      say(m.wispWin);
      setBestStars((prev) => {
        const next = { ...prev, [m.id]: Math.max(prev[m.id] ?? 0, stars) };
        saveStars(next);
        return next;
      });
    } else {
      sfx.sad();
      say('Even ghosts have off nights. Shall we try again?');
    }
    return true;
  }, [say]);

  const sim = useSimulation(handleTick);
  const { loadSeed, setPaused, triggerEvent } = sim;

  const goMode = useCallback((m: Mode) => {
    modeRef.current = m;
    setMode(m);
  }, []);

  const openBriefing = useCallback((index: number) => {
    const m = MISSIONS[index] as Mission;
    missionRef.current = m;
    setMissionIndex(index);
    eventsUsedRef.current = 0;
    setEventsUsed(0);
    setResult(null);
    heardGossip.current = false;
    hintIndex.current = 0;
    loadSeed(m.seed);
    setPaused(true);
    goMode('briefing');
    say(m.story);
  }, [goMode, loadSeed, setPaused, say]);

  const enter = useCallback(() => {
    sfx.initAudio();
    sfx.startAmbient();
    sfx.click();
    openBriefing(0);
    say('Ooooh, a visitor! I am Wisp, the village ghost. Let us cause some trouble.');
  }, [openBriefing, say]);

  const beginNight = useCallback(() => {
    sfx.click();
    loadSeed(missionRef.current.seed);
    eventsUsedRef.current = 0;
    setEventsUsed(0);
    setResult(null);
    heardGossip.current = false;
    hintIndex.current = 0;
    setPaused(false);
    goMode('playing');
    say(`Night ${missionRef.current.night}. ${missionRef.current.goal}`);
  }, [goMode, loadSeed, setPaused, say]);

  const haunt = useCallback((kind: EventKind) => {
    const playing = modeRef.current === 'playing';
    const free = modeRef.current === 'sandbox';
    if (!playing && !free) return;
    if (playing && eventsUsedRef.current >= missionRef.current.eventLimit) return;
    if (kind === 'missing_bell') sfx.toll();
    if (kind === 'blackout') sfx.blackout();
    if (kind === 'stranger_arrives') sfx.stranger();
    const quips = GHOST_QUIPS[kind];
    say(quips[Math.floor(Math.random() * quips.length)] as string);
    if (playing) {
      eventsUsedRef.current += 1;
      setEventsUsed(eventsUsedRef.current);
    }
    triggerEvent(kind, EVENT_LOCATION[kind]);
  }, [say, triggerEvent]);

  const openEpilogue = useCallback(() => {
    sfx.toll();
    setPaused(true);
    goMode('epilogue');
    say(EPILOGUE.wisp);
  }, [goMode, setPaused, say]);

  const retry = useCallback(() => {
    sfx.click();
    openBriefing(missionIndex);
  }, [openBriefing, missionIndex]);

  const nextNight = useCallback(() => {
    sfx.click();
    openBriefing(Math.min(missionIndex + 1, MISSIONS.length - 1));
  }, [openBriefing, missionIndex]);

  const selectNight = useCallback((index: number) => {
    sfx.click();
    openBriefing(index);
  }, [openBriefing]);

  const openSandbox = useCallback(() => {
    sfx.initAudio();
    sfx.startAmbient();
    sfx.click();
    loadSeed(DEFAULT_SEED);
    setPaused(false);
    setResult(null);
    goMode('sandbox');
    say('Free play! No rules, no limits. Be gentle. Or do not.');
  }, [goMode, loadSeed, setPaused, say]);

  const backToTitle = useCallback(() => {
    sfx.click();
    setPaused(true);
    setGhost(null);
    goMode('title');
  }, [goMode, setPaused]);

  const toggleMute = useCallback(() => {
    const next = !sfx.isMuted();
    sfx.setMuted(next);
    setMutedState(next);
  }, []);

  // Mischief: when the player dawdles, the ghost nudges them with hints and jokes.
  useEffect(() => {
    if (mode !== 'playing') return;
    const id = window.setTimeout(() => {
      const hints = missionRef.current.hints;
      const i = hintIndex.current++;
      const text = i % 4 === 3 ? (IDLE_JOKES[(i >> 2) % IDLE_JOKES.length] as string) : (hints[i % hints.length] as string);
      say(text);
    }, 13000);
    return () => window.clearTimeout(id);
  }, [mode, ghost, say]);

  const progress: Progress = mission.progress(sim.world);
  const eventsLeft = Math.max(0, mission.eventLimit - eventsUsed);

  return {
    mode,
    mission,
    missionIndex,
    missions: MISSIONS,
    bestStars,
    world: sim.world,
    feed: sim.feed,
    paused: sim.paused,
    speed: sim.speed,
    progress,
    eventsLeft,
    eventsUsed,
    result,
    ghost,
    muted,
    enter,
    beginNight,
    haunt,
    retry,
    nextNight,
    openEpilogue,
    selectNight,
    openSandbox,
    backToTitle,
    toggleMute,
    togglePause: sim.togglePause,
    toggleSpeed: sim.toggleSpeed,
    step: sim.step,
  };
}
