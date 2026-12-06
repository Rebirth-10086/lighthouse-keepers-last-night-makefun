// data/dialogues.js — every conversation as data. A node is a list of steps;
// each step plays the first line whose `if` condition holds, so the same
// conversation remembers what the player has already done. `set` applies
// flags when a line plays; `choices` at the end open another node or run a
// script. Conditions use the tiny flag language in engine.js (no eval).
//
// The hint system (fused from the genre's own postmortems — Machinarium's
// tiered hint book, the Lacuna team's "hints available for the asking, from
// an NPC who would know"): Wren answers "What should I do next?" with the
// next unsolved step of the night, read off the same flags the puzzles use.
// One line, diegetic, never the whole solution at once.

// The hint ladder: one step, the next unsolved one, in story order. Shared
// by the dock and lamp-room hint nodes (they differ only in where Back goes).
const HINT_STEPS = [
  { lines: [
    { if: '!flags.hasKey',
      text: 'First, the cottage key — it hangs on the hook by the cottage door. You cannot do anything until you can get inside.' },
    { if: '!flags.hasMatches',
      text: 'Matches are on the cottage mantel. You will need them before anything else — the cellar is pitch black.' },
    { if: '!flags.lanternLit',
      text: 'Light your hand lantern with the matches. Then you can go down into the cellar without breaking your neck.' },
    { if: '!flags.hasSketchbook',
      text: 'My sketchbook is on the cottage table, if you happen to see it. The lamp comes first — but I would be glad of it back.' },
    { if: '!flags.sketchbookReturned',
      text: 'That is my sketchbook you are carrying. Give it back and I will give you my trimming shears — and I will come up to the lamp room to help.' },
    { if: '!flags.hasOil',
      text: 'The oil is down in the cellar barrel. Take a can of it — the lamp drinks a lot on a night like this.' },
    { if: '!flags.hasWrench',
      text: 'The wrench is in the cellar toolbox. The gear will not turn without it.' },
    { if: '!flags.lampOiled',
      text: 'Oil first, Elias. The reservoir is empty — pour the oil in before anything else.' },
    { if: '!flags.wickTrimmed',
      text: 'The wick is ragged. Trim it with my shears — one clean cut, flat across — or it will smoke and die.' },
    { if: '!flags.gearFixed',
      text: 'The rotation gear is still jammed. The wrench from the cellar will turn it — mind your knuckles.' },
    { if: '!flags.lampLit',
      text: 'Only a flame is missing now. Touch your lit lantern to the lamp and watch her wake.' },
    { text: 'The lamp is lit, Elias. Go and watch her sweep — you have done the night\u2019s work.' },
  ]},
];

export const DIALOGUES = {
  wren: {
    speaker: 'Wren',
    steps: [
      { lines: [
        { if: '!flags.metWren', set: { metWren: true }, raiseStorm: true,
          text: 'Elias! You came back up the cliff. I thought the storm had kept you in the village.' },
        { if: 'flags.sketchbookReturned',
          text: 'The lamp is waiting, Elias. Oil, wick, gear, flame — in that order, like you taught me.' },
        { text: 'Still here, still worrying. The horn sounds closer every time, doesn\u2019t it?' },
      ]},
      { lines: [
        { if: '!flags.wrenExplained', set: { wrenExplained: true },
          text: 'The lamp is dark, Elias. The wick is ragged, the gear is jammed solid, and the oil is down in the cellar. And the Meridian crosses the reef at dawn.' },
      ]},
      { lines: [
        { if: 'flags.hasSketchbook && !flags.sketchbookReturned',
          text: 'Wait — is that my sketchbook? I left it on the cottage table this morning. Elias, is that mine?' },
        { if: '!flags.sketchbookReturned && !flags.wrenMentionedSketch', set: { wrenMentionedSketch: true },
          text: 'I left my sketchbook in the cottage this morning. If you find it, Elias… never mind. The lamp comes first. It always comes first.' },
      ]},
      { lines: [
        { if: '!flags.cottageOpen && !flags.hasKey',
          text: 'The cottage key hangs on the hook by the door. You know that — you have only used it a thousand times.' },
        { if: '!flags.lampLit',
          text: 'Oil, wick, gear, flame. In that order. I will be here when the light comes back.' },
      ]},
    ],
    choices: [
      { text: 'Give her the sketchbook', if: 'flags.hasSketchbook && !flags.sketchbookReturned', script: 'returnSketchbook' },
      { text: 'What should I do next?', node: 'wrenHint' },
      { text: 'Ask about the lamp', node: 'wrenLamp' },
      { text: 'Ask about the sketchbook', if: '!flags.sketchbookReturned', node: 'wrenSketch' },
      { text: 'Ask about the ship', node: 'wrenShip' },
      { text: 'I should get to work.', node: null },
    ],
  },

  // The hint ladder, asked at the dock. Back returns to Wren's main talk.
  wrenHint: {
    speaker: 'Wren',
    steps: HINT_STEPS,
    choices: [{ text: 'Back', node: 'wren' }],
  },

  // The same ladder, asked up in the lamp room. Back returns there.
  wrenHintLamp: {
    speaker: 'Wren',
    steps: HINT_STEPS,
    choices: [{ text: 'Back', node: 'wrenLampRoom' }],
  },

  wrenLamp: {
    speaker: 'Wren',
    steps: [
      { lines: [
        { text: 'The lamp has been dark since yesterday\u2019s gale. The reservoir is near empty, the wick is a ragged mess, and the rotation gear jammed when the wind shifted.' },
      ]},
      { lines: [
        { text: 'Oil is in the cellar barrel. The cellar is pitch black, mind — take a lit lantern, or you will break your neck on the stairs.' },
      ]},
    ],
    choices: [{ text: 'Back', node: 'wren' }],
  },

  wrenSketch: {
    speaker: 'Wren',
    steps: [
      { lines: [
        { text: 'I drew the tower every day since I was small. Every stone, every step. As if… as if drawing it would keep it mine.' },
      ]},
      { lines: [
        { text: 'When the machines take the light, the drawings are all I will have of the way it was. Silly, I know.' },
      ]},
    ],
    choices: [{ text: 'Back', node: 'wren' }],
  },

  wrenShip: {
    speaker: 'Wren',
    steps: [
      { lines: [
        { text: 'The Meridian crosses the reef just before dawn. If the lamp is dark, she will never see the rocks in this murk.' },
      ]},
      { lines: [
        { text: 'Listen — the horn. Closer every time. Don\u2019t let it rush you, Elias. A rushed keeper makes a dead lamp.' },
      ]},
    ],
    choices: [{ text: 'Back', node: 'wren' }],
  },

  wrenLampRoom: {
    speaker: 'Wren',
    steps: [
      { lines: [
        { if: 'flags.lampLit',
          text: 'You did it, Elias. Look at her sweep — the whole sea can see us now.' },
        { if: '!flags.wickTrimmed',
          text: 'There you are. Oil first, then the wick — cut it true, flat across. I will hold the lamp steady.' },
        { if: '!flags.gearFixed',
          text: 'The gear is next. The wrench from the cellar will turn it — mind your knuckles.' },
        { text: 'Nearly there now. A lit lantern is all she needs.' },
      ]},
    ],
    choices: [
      { text: 'What should I do next?', node: 'wrenHintLamp' },
      { text: 'Ask about the gear', if: '!flags.gearFixed', node: 'wrenGear' },
      { text: 'Leave her to it.', node: null },
    ],
  },

  wrenGear: {
    speaker: 'Wren',
    steps: [
      { lines: [
        { text: 'The gear jammed in the gale. The wrench from the cellar toolbox will turn it — and mind the teeth, they bite.' },
      ]},
    ],
    choices: [{ text: 'Back', node: 'wrenLampRoom' }],
  },
};
