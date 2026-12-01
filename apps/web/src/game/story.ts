/**
 * The story of The Haunting, kept apart from the rules so it can be edited
 * (and tested) without touching any game logic.
 *
 * The secret: Wisp is Aldous Finch, the village's last bell-ringer. The
 * village forgot him, and a village that stops retelling you forgets you.
 * Every rumour the player spreads is a retelling, and a retelling is memory.
 */

export type StoryEvent = 'evt_blackout' | 'evt_missing_bell' | 'evt_stranger_arrives';

export interface Voice {
  /** What they blurt out when they see it happen themselves. */
  witness: Record<StoryEvent, string>;
  /** What they say when they pass the rumour on. */
  tell: Record<StoryEvent, string>;
}

// Keep every line short: it has to fit in a canvas speech bubble.
export const VOICES: Record<string, Voice> = {
  // Mara runs the inn. Warm, chatty, always thinking of business.
  mara: {
    witness: {
      evt_missing_bell: 'The bell! Sweet saints!',
      evt_blackout: 'Who blew out my lamps?!',
      evt_stranger_arrives: 'Mind the door, friend!',
    },
    tell: {
      evt_missing_bell: 'Dear, the church bell is gone!',
      evt_blackout: 'Pitch black! Bad for business!',
      evt_stranger_arrives: 'He did not even order a drink!',
    },
  },
  // Father Edwin: solemn, speaks in blessings and warnings.
  father_edwin: {
    witness: {
      evt_missing_bell: 'Lord, the bell is gone!',
      evt_blackout: 'Light, O Lord, light!',
      evt_stranger_arrives: 'Who goes there, in God’s name?',
    },
    tell: {
      evt_missing_bell: 'The bell has been taken from us.',
      evt_blackout: 'Darkness fell upon the village.',
      evt_stranger_arrives: 'A hooded figure walks among us.',
    },
  },
  // Tobias the miller: suspicious of everyone.
  tobias: {
    witness: {
      evt_missing_bell: 'Bell’s gone. Thieves!',
      evt_blackout: 'Somebody is up to no good!',
      evt_stranger_arrives: 'I do not like his look.',
    },
    tell: {
      evt_missing_bell: 'Mark me: someone stole the bell.',
      evt_blackout: 'Lights out. Mark my words.',
      evt_stranger_arrives: 'A stranger in the square. Trouble.',
    },
  },
  // Wren the gravedigger: quiet, unbothered by the dead, bothered by the living.
  wren: {
    witness: {
      evt_missing_bell: 'The bell... it is gone.',
      evt_blackout: 'The dead are restless.',
      evt_stranger_arrives: '...who are you?',
    },
    tell: {
      evt_missing_bell: 'They say the bell has gone quiet.',
      evt_blackout: 'The dark came for us.',
      evt_stranger_arrives: 'A stranger. He looked lost.',
    },
  },
  // Odalys: everything is an omen, and a thrill.
  odalys: {
    witness: {
      evt_missing_bell: 'The bell! An omen!',
      evt_blackout: 'The stars have gone out!',
      evt_stranger_arrives: 'A stranger. How thrilling!',
    },
    tell: {
      evt_missing_bell: 'Darling, the bell! An omen!',
      evt_blackout: 'All went black. Dreadful!',
      evt_stranger_arrives: 'A mysterious hooded man!',
    },
  },
  // Alder the night watchman: reports everything like a duty roster.
  alder: {
    witness: {
      evt_missing_bell: 'Bell missing. Securing church.',
      evt_blackout: 'Stay calm! Stay where you are!',
      evt_stranger_arrives: 'Halt! State your business.',
    },
    tell: {
      evt_missing_bell: 'Report: the church bell is missing.',
      evt_blackout: 'Report: blackout in the village.',
      evt_stranger_arrives: 'Report: unknown hooded person.',
    },
  },
};

export function witnessLine(charId: string, eventId: string): string | undefined {
  return VOICES[charId]?.witness[eventId as StoryEvent];
}

export function tellLine(charId: string, eventId: string): string | undefined {
  return VOICES[charId]?.tell[eventId as StoryEvent];
}

// Wisp's extra remarks while the player dawdles. They hint at the secret
// without giving it away.
export const WISP_MUSINGS = [
  'Bells used to mean something here.',
  'Every house has a story. Mine is a little short.',
  'I used to know everyone in this village by their footsteps.',
];

export const EPILOGUE = {
  kicker: 'Dawn, the fifth day',
  title: 'His name was Aldous',
  paragraphs: [
    'Aldous Finch rang the church bell every morning for forty years. When he died, nobody took up the rope. Nobody noticed the silence, and in time nobody could say who had rung it.',
    'A village remembers whatever it keeps retelling. Aldous was never retold, so he faded, and the faded stay behind as ghosts called Wisp.',
    'You never really haunted anyone. You gave the village a story to pass from mouth to mouth, and every retelling was a little act of remembering.',
    'At dawn Father Edwin climbs the tower and rings the bell. This time, everyone hears whose hands it is.',
  ],
  closing: 'Thank you for the haunting.',
  wisp: 'Aldous. Yes. That was my name.',
};
