// data/dialogues.js — every conversation as data. A node is a list of steps;
// each step plays the first line whose `if` condition holds, so the same
// conversation remembers what the player has already done. `set` applies
// flags when a line plays; `choices` at the end open another node or run a
// script. Conditions use the tiny flag language in engine.js (no eval).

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
      { text: 'Ask about the lamp', node: 'wrenLamp' },
      { text: 'Ask about the sketchbook', if: '!flags.sketchbookReturned', node: 'wrenSketch' },
      { text: 'Ask about the ship', node: 'wrenShip' },
      { text: 'I should get to work.', node: null },
    ],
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
