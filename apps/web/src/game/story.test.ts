import { describe, it, expect } from 'vitest';
import { createWorld } from '@the-underground/engine';
import { VOICES, witnessLine, tellLine, EPILOGUE } from './story';
import { MISSIONS, EVENT_IDS } from './missions';

const EVENTS = Object.values(EVENT_IDS);

describe('story', () => {
  it('every villager in the engine has a voice for every event', () => {
    for (const c of createWorld(6).characters) {
      for (const e of EVENTS) {
        expect(witnessLine(c.id, e), `${c.id} witness ${e}`).toBeTruthy();
        expect(tellLine(c.id, e), `${c.id} tell ${e}`).toBeTruthy();
      }
    }
  });

  it('speech bubble lines are short enough to fit', () => {
    for (const v of Object.values(VOICES)) {
      for (const line of [...Object.values(v.witness), ...Object.values(v.tell)]) {
        expect(line.length).toBeLessThanOrEqual(40);
      }
    }
  });

  it('villagers do not all sound the same', () => {
    const lines = Object.values(VOICES).map((v) => v.witness.evt_missing_bell);
    expect(new Set(lines).size).toBe(lines.length);
  });

  it('every night has an ending beat and a Wisp line', () => {
    for (const m of MISSIONS) {
      expect(m.beat.length).toBeGreaterThan(10);
      expect(m.wispWin.length).toBeGreaterThan(5);
    }
  });

  it('the epilogue names the ghost', () => {
    expect(EPILOGUE.title).toContain('Aldous');
    expect(EPILOGUE.paragraphs.length).toBeGreaterThanOrEqual(3);
  });
});
