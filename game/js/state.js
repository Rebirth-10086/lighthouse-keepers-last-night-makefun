// state.js — the single source of truth for the night: flags, dialogue
// visit counts, inventory, the storm clock, and the keeper's logbook.
// Nothing here touches the DOM; engine.js owns rendering.

export const START_ROOM = 'dock';

export function createState() {
  return {
    room: START_ROOM,
    // Elias's position in the current room (SVG coordinates, 1280x720).
    x: 240,
    y: 600,
    facing: 1,
    // Story flags. Every dialogue condition and puzzle gate reads these.
    flags: {
      metWren: false,
      hasKey: false,
      cottageOpen: false,
      hasMatches: false,
      lanternLit: false,
      hasSketchbook: false,
      sketchbookReturned: false,
      hasShears: false,
      hasOil: false,
      hasWrench: false,
      cellarSeen: false,
      lampOiled: false,
      wickTrimmed: false,
      gearFixed: false,
      lampLit: false,
      readNotice: false,
      triedRowing: false,
      readLogbook: false,
      wrenAtLamp: false,
      won: false,
    },
    // How many times each dialogue node has been opened (Ink-style visits).
    visits: {},
    // Inventory: item ids in strip order. Elias starts with his hand lantern.
    inventory: ['lantern'],
    selectedItem: null,
    // The storm clock: 0 calm dusk, 3 the ship is nearly on the reef.
    // Atmosphere only — it never fails the player.
    storm: 0,
    startedAt: Date.now(),
    muted: false,
  };
}

// Bump a visit counter and return the new count.
export function visit(state, nodeId) {
  const n = (state.visits[nodeId] || 0) + 1;
  state.visits[nodeId] = n;
  return n;
}

export function setFlag(state, name, value = true) {
  state.flags[name] = value;
}

export function hasItem(state, itemId) {
  return state.inventory.includes(itemId);
}

export function giveItem(state, itemId) {
  if (!hasItem(state, itemId)) state.inventory.push(itemId);
}

export function takeItem(state, itemId) {
  const i = state.inventory.indexOf(itemId);
  if (i >= 0) state.inventory.splice(i, 1);
  if (state.selectedItem === itemId) state.selectedItem = null;
}

// The storm deepens at story beats, never on a timer.
export function raiseStorm(state) {
  if (state.storm < 3) state.storm += 1;
}

// Logbook entries: each has a flag-gate, so the book re-reads differently
// as the night unfolds. Entries whose gate is unmet show as locked lines.
export function logbookEntries(state) {
  const f = state.flags;
  return [
    { gate: null, title: 'Dusk — the last watch begins',
      text: 'Automation comes at dawn. Tonight I keep the light the old way: oil, wick, and a steady hand. The Meridian crosses the reef before first light.' },
    { gate: 'metWren', title: 'Wren is still here',
      text: 'My apprentice refuses to leave the rock. She says a lighthouse kept by a machine is just a lamp with no one to mind it. She may be right.' },
    { gate: 'readNotice', title: 'The notice board',
      text: 'Wren pinned one of her poems beside the shipping notices. "The light goes out, the light comes back — the sea forgets, the keeper does not." I will not tell her I read it twice.' },
    { gate: 'hasSketchbook', title: 'Her sketchbook',
      text: 'Found Wren\u2019s sketchbook on the cottage table — every page the tower, drawn over and over, as if she is trying to memorise it before it stops being hers.' },
    { gate: 'sketchbookReturned', title: 'Shears, given freely',
      text: 'Returned the sketchbook. Wren pressed her trimming shears into my hand and would hear no thanks. "A wick cut true burns true," she said, like her mother before her.' },
    { gate: 'cellarSeen', title: 'The cellar',
      text: 'Down in the dark with the oil and the tools. The barrel still holds enough for one good night. It will have to be enough.' },
    { gate: 'lampOiled', title: 'Oil in the lamp',
      text: 'The reservoir is full. Now the wick, the gear, and a flame.' },
    { gate: 'gearFixed', title: 'The gear turns',
      text: 'The rotation gear moves again under the wrench. It will sweep the beam the way it should — slow, patient, the way the sea expects.' },
    { gate: 'lampLit', title: 'The lamp is lit',
      text: 'Light on the water. The Meridian will see the reef in time. Whatever comes at dawn, tonight the light was kept by hand.' },
  ];
}
