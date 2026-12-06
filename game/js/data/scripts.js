// data/scripts.js — cutscenes and item-use sequences as queues of tiny
// commands (the Escoria lesson: say / walk / set / give / room, executed in
// order). The interpreter lives in engine.js. A `cond` command runs one
// branch or the other, so gates and puzzle logic stay data, not code.

export const SCRIPTS = {
  intro: [
    { say: ['', 'Dusk on Gull Rock. The lighthouse is being automated at dawn — tonight is my last watch.'] },
    { say: ['', 'The great lamp is dark, and the mail ship Meridian crosses the reef before first light.'] },
    { say: ['Elias', 'One lamp. One night. Let\u2019s get to work.'] },
  ],

  pickKey: [
    { give: 'key', set: { hasKey: true }, sfx: 'click' },
    { say: ['Elias', 'The cottage key. Heavy, and warm from the hook — as if the house has been waiting for me.'] },
  ],

  doorCottage: [
    { cond: 'flags.cottageOpen', then: [{ room: 'cottage' }], else: [
      { cond: 'flags.hasKey', then: [
        { say: ['Elias', 'The key turns on the first try. It always did — this door never locked against me.'] },
        { set: { cottageOpen: true }, sfx: 'click' },
        { room: 'cottage' },
      ], else: [
        { say: ['', 'Locked. The key hangs on the hook by the cottage door.'] },
      ] },
    ] },
  ],

  takeMatches: [
    { give: 'matches', set: { hasMatches: true }, sfx: 'click' },
    { say: ['Elias', 'Matches from the mantel, dry as old paper. With these, my lantern can burn.'] },
  ],

  takeSketchbook: [
    { give: 'sketchbook', set: { hasSketchbook: true }, sfx: 'click' },
    { say: ['Elias', 'Wren\u2019s sketchbook. Every page the tower, drawn over and over — as if she is trying to memorise it before it stops being hers.'] },
  ],

  openLogbook: [
    { set: { readLogbook: true } },
    { show: 'logbook' },
  ],

  lightLantern: [
    { set: { lanternLit: true }, sfx: 'chime', repaint: true },
    { say: ['Elias', 'The lantern catches. A small, steady flame — enough to see by, enough to go down into the dark with.'] },
  ],

  hatchCellar: [
    { cond: 'flags.lanternLit', then: [
      { set: { cellarSeen: true }, raiseStorm: true },
      { say: ['', 'Down the stairs, lantern first. The dark gives way a step at a time.'] },
      { room: 'cellar' },
    ], else: [
      { say: ['', 'Pitch black below. I need a lit lantern before I go down there — the stairs are steep and the dark is total.'] },
    ] },
  ],

  takeOil: [
    { give: 'oil', set: { hasOil: true }, sfx: 'click' },
    { say: ['Elias', 'A can of lamp oil, drawn from the barrel. Enough for one good night — it will have to be enough.'] },
  ],

  takeWrench: [
    { give: 'wrench', set: { hasWrench: true }, sfx: 'click' },
    { say: ['Elias', 'The heavy wrench. It has freed worse jams than a wind-stuck gear.'] },
  ],

  returnSketchbook: [
    { take: 'sketchbook', give: 'shears', set: { sketchbookReturned: true, hasShears: true, wrenAtLamp: true }, sfx: 'chime' },
    { say: ['Wren', 'My sketchbook! Oh — Elias. I thought I had lost it to the storm.'] },
    { say: ['Wren', 'Take my trimming shears. A wick cut true burns true — my mother taught me that, and I am teaching you.'] },
    { say: ['Wren', 'I will go up to the lamp room and wait for you there. Somebody should mind the light while you work.'] },
    { say: ['Elias', 'Thank you, Wren. Oil, wick, gear, flame — and I will see you at the top.'] },
  ],

  useOilLamp: [
    { cond: 'flags.lampOiled', then: [
      { say: ['Elias', 'The reservoir is already full. Oil is done — now the wick.'] },
    ], else: [
      { set: { lampOiled: true }, sfx: 'chime', repaint: true },
      { say: ['Elias', 'Oil into the reservoir, slow and steady. Full. Now the wick.'] },
    ] },
  ],

  useShearsWick: [
    { cond: 'flags.wickTrimmed', then: [
      { say: ['Elias', 'The wick is already cut true, flat across. It will burn clean.'] },
    ], else: [
      { set: { wickTrimmed: true }, sfx: 'chime', repaint: true },
      { say: ['Elias', 'One clean cut, flat across — the way Wren\u2019s mother taught her. The wick stands true now.'] },
    ] },
  ],

  useWrenchGear: [
    { cond: 'flags.gearFixed', then: [
      { say: ['Elias', 'The gear already turns smooth. No need to force it.'] },
    ], else: [
      { set: { gearFixed: true }, raiseStorm: true, sfx: 'bell', repaint: true },
      { say: ['Elias', 'The wrench bites, the gear gives — and turns. Slow, patient, the way the sea expects.'] },
    ] },
  ],

  lightLamp: [
    { cond: 'flags.lampOiled && flags.wickTrimmed && flags.gearFixed', then: [
      { set: { lampLit: true, won: true }, sfx: 'horn', repaint: true },
      { say: ['Elias', 'The flame takes. The wick holds, the gear turns, and the light — oh, the light comes back.'] },
      { say: ['Wren', 'There she is! Elias, look at her sweep — the whole sea can see us now!'] },
      { say: ['', 'Out on the water, the Meridian answers with her horn, and turns away from the reef toward the light.'] },
      { show: 'ending' },
    ], else: [
      { cond: '!flags.lampOiled', then: [
        { say: ['Elias', 'Not yet. The reservoir is empty — she needs oil first.'] },
      ], else: [
        { cond: '!flags.wickTrimmed', then: [
          { say: ['Elias', 'Not yet. The wick is ragged — it would smoke and die. Trim it with the shears first.'] },
        ], else: [
          { say: ['Elias', 'Not yet. The rotation gear is still jammed — the beam would burn in one place. Free it with the wrench first.'] },
        ] },
      ] },
    ] },
  ],

  tryRow: [
    { set: { triedRowing: true } },
    { say: ['Elias', 'Row out in this? The tide runs straight onto the reef. I would be wreckage before I was help.'] },
    { say: ['', 'The lamp is the only boat the Meridian needs tonight.'] },
  ],

  readNotice: [
    { set: { readNotice: true } },
    { say: ['', 'Shipping notices, tide tables — and pinned crooked over them all, one of Wren\u2019s poems:'] },
    { say: ['Wren', '\u201CThe light goes out, the light comes back — the sea forgets, the keeper does not.\u201D'] },
    { say: ['Elias', 'Hmph. She has a good hand for words, that girl. I will not tell her I read it twice.'] },
  ],

  lookShip: [
    { say: ['', 'The Meridian, out in the murk. Her lights are closer than they were — and the reef is between her and the dawn.'] },
  ],

  lampEnter: [
    { cond: 'flags.wrenAtLamp && !flags.wrenGreetedLamp', then: [
      { set: { wrenGreetedLamp: true } },
      { say: ['Wren', 'I came up ahead of you. The lamp is waiting, Elias — oil, wick, gear, flame.'] },
    ] },
  ],

  gotoLamp: [
    { room: 'lamp' },
  ],
};
