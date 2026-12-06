// data/items.js — every item Elias can carry, and what happens when items
// meet each other or the wrong target. Combines are few and story-obvious;
// every other pairing gets a specific written refusal, never a generic one.

export const ITEMS = {
  lantern: {
    name: 'Hand lantern',
    desc: 'Elias\u2019s hand lantern. Cold and dark until it is lit.',
  },
  key: {
    name: 'Brass key',
    desc: 'The cottage key, heavy and warm from the hook by the door.',
  },
  matches: {
    name: 'Matches',
    desc: 'A box of matches from the cottage mantel, dry as old paper.',
  },
  sketchbook: {
    name: 'Wren\u2019s sketchbook',
    desc: 'Every page the tower, drawn over and over. She must be missing it.',
  },
  shears: {
    name: 'Trimming shears',
    desc: 'Wren\u2019s shears, kept sharp enough to cut a wick true.',
  },
  oil: {
    name: 'Lamp oil',
    desc: 'A can of lamp oil from the cellar barrel. Enough for one good night.',
  },
  wrench: {
    name: 'Wrench',
    desc: 'A heavy wrench from the cellar toolbox. It has freed worse jams.',
  },
};

// Item-on-item combines. The value is the script that runs when the player
// uses one on the other (either order).
export const COMBINES = {
  'lantern+matches': 'lightLantern',
  'matches+lantern': 'lightLantern',
};

// Specific refusals for item-on-hotspot and item-on-item uses that do not
// solve anything. Keyed "item:target" (target is a hotspot id or item id).
export const REFUSALS = {
  'oil:gear': 'Oil will not free a jammed gear. That needs the wrench, and a steady hand.',
  'oil:wick': 'Oil on a ragged wick would only smoke. Trim it first, then oil the lamp.',
  'wrench:lamp': 'The lamp needs no force. It needs oil, a trimmed wick, and a flame.',
  'wrench:wick': 'The wick is ragged, not stuck. It needs shears, not a wrench.',
  'shears:gear': 'Shears will not turn a jammed gear. The wrench is the tool for that.',
  'shears:lamp': 'The lamp itself is sound. It is the wick that needs trimming.',
  'key:hatch': 'The hatch is not locked — it is dark. I need light before I go down there.',
  'key:gear': 'The gear is jammed, not locked. A key will not turn it.',
  'key:lamp': 'The lamp has no lock. It has an empty reservoir and a ragged wick.',
  'matches:oil': 'No. One spark near the oil barrel and the whole cellar goes up.',
  'matches:wick': 'The wick is ragged — it would smoke and die in a minute. Trim it first.',
  'matches:gear': 'A match will not unjam a gear. It would only burn my fingers.',
  'lantern:lamp': 'The lamp needs a lit flame, not a cold lantern. Light mine first.',
  'lantern:gear': 'Waving a dark lantern at the gear will not fix it.',
  'sketchbook:lamp': 'The sketchbook belongs to Wren, not the lamp.',
  'sketchbook:gear': 'The sketchbook belongs to Wren, not the gear.',
  'matches:matches': 'One box is plenty.',
  'lantern:lantern': 'It is already mine.',
  'key:key': 'One key opens the cottage. That is enough.',
  'oil:oil': 'It is already full of oil.',
  'wrench:wrench': 'One wrench is enough for any gear.',
  'shears:shears': 'They are already sharp.',
  'sketchbook:sketchbook': 'It is Wren\u2019s. I should give it back to her.',
};

export function refusalFor(itemId, targetId) {
  return (
    REFUSALS[`${itemId}:${targetId}`] ||
    REFUSALS[`${itemId}:${itemId}`] ||
    `That will not work on the ${targetId}.`
  );
}
