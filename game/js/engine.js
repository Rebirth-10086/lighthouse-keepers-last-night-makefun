// engine.js — input routing, the game loop, room switching and the script
// queue interpreter. The game itself is data (data/*.js); this file only
// knows how to walk, look, talk, use things, and play a queue of commands.
//
// No eval anywhere: conditions are a tiny hand-written language — atoms are
// `flags.name` or `!flags.name`, joined by `&&` and `||` (no nesting).

import { createState, setFlag, giveItem, takeItem, raiseStorm, logbookEntries } from './state.js';
import { ROOMS } from './data/rooms.js';
import { DIALOGUES } from './data/dialogues.js';
import { SCRIPTS } from './data/scripts.js';
import { ITEMS, COMBINES, refusalFor } from './data/items.js';
import { paintRoom, eliasRig, wrenRig, hotspotShape } from './art.js';
import { createWalker, attachWalker, placeWalker, walkTo, stopWalker, updateWalker, depthScale, setWalkerScale } from './walker.js';
import { createCursor, moveCursor, showCursorLabel, showUseLabel, hideCursorLabel, hotspotVerb } from './cursor.js';
import { createDialogue, openNode, sayLine, advanceDialogue, closeDialogue, isDialogueOpen } from './dialogue.js';
import { createInventory, renderInventory, clearSelection } from './inventory.js';
import { initAudio, setMuted, setStormLevel, playHorn, playBell, playChime, playClick } from './audio.js';

// --- the tiny condition language --------------------------------------------

export function testCond(state, cond) {
  if (!cond) return true;
  const orGroups = String(cond).split('||');
  for (const group of orGroups) {
    const atoms = group.split('&&');
    let ok = true;
    for (let atom of atoms) {
      atom = atom.trim();
      if (!atom) continue;
      const neg = atom.startsWith('!');
      const name = neg ? atom.slice(1) : atom;
      const value = name.startsWith('flags.')
        ? !!state.flags[name.slice(6)]
        : false;
      if (neg ? value : !value) {
        ok = false;
        break;
      }
    }
    if (ok) return true;
  }
  return false;
}

function pickLook(state, look) {
  if (typeof look === 'string') return look;
  for (const entry of look) {
    if (!entry.if || testCond(state, entry.if)) return entry.text;
  }
  return '';
}

// --- boot --------------------------------------------------------------------

export function boot() {
  const state = createState();
  const $ = (id) => document.getElementById(id);
  const els = {
    stage: $('stage'),
    scene: $('scene'),
    bg: $('bg'),
    fg: $('fg'),
    hotspots: $('hotspots'),
    actors: $('actors'),
    veil: $('storm-veil'),
    roomName: $('room-name'),
    dialogueBox: $('dialogue'),
    dlgSpeaker: $('dlg-speaker'),
    dlgText: $('dlg-text'),
    dlgHint: $('dlg-hint'),
    dlgChoices: $('dlg-choices'),
    inventory: $('inventory'),
    cursorLabel: $('cursor-label'),
    cursorIcon: $('cursor-icon'),
    cursorText: $('cursor-text'),
    titleCard: $('title-card'),
    logbook: $('logbook'),
    logbookEntries: $('logbook-entries'),
    ending: $('ending'),
    endingText: $('ending-text'),
    endingStats: $('ending-stats'),
  };

  const walker = createWalker();
  const cursor = createCursor(els.cursorLabel, els.cursorIcon, els.cursorText);

  let scriptBusy = false;
  let lastFrame = performance.now();

  const game = { state, version: 1 };

  // --- dialogue ------------------------------------------------------------
  const dialogue = createDialogue(
    {
      box: els.dialogueBox,
      speaker: els.dlgSpeaker,
      text: els.dlgText,
      hint: els.dlgHint,
      choices: els.dlgChoices,
    },
    testCond,
    {
      getNode: (id) => {
        const node = DIALOGUES[id];
        if (node) node.id = id;
        return node;
      },
      runScript: (id) => runScript(id),
      onStateChanged: () => refresh(),
    },
  );

  // --- inventory -----------------------------------------------------------
  const inventory = createInventory(els.inventory, state, {
    runScript: (id) => runScript(id),
    onSelect: () => {},
    refuseCombine: (a, b) => {
      sayNarrator(refusalFor(a, b));
    },
  });

  // --- actors ---------------------------------------------------------------
  const eliasEl = document.createElementNS('http://www.w3.org/2000/svg', 'g');
  eliasEl.setAttribute('id', 'elias');
  eliasEl.setAttribute('class', 'actor');
  const wrenEl = document.createElementNS('http://www.w3.org/2000/svg', 'g');
  wrenEl.setAttribute('id', 'wren');
  wrenEl.setAttribute('class', 'actor');
  els.actors.appendChild(eliasEl);
  els.actors.appendChild(wrenEl);
  attachWalker(walker, eliasEl);

  function renderActors() {
    eliasEl.innerHTML = eliasRig(state.flags.lanternLit);
    const room = ROOMS[state.room];
    const wrenHere =
      (state.room === 'dock') ||
      (state.room === 'lamp' && state.flags.wrenAtLamp);
    if (wrenHere) {
      const pos = state.room === 'dock' ? [880, 575] : [300, 580];
      const s = depthScale(pos[1], room.walk);
      wrenEl.innerHTML = wrenRig();
      wrenEl.setAttribute('transform', `translate(${pos[0]} ${pos[1]}) scale(${s} ${s})`);
      wrenEl.style.display = '';
    } else {
      wrenEl.style.display = 'none';
    }
    setWalkerScale(walker, depthScale(state.y, room.walk));
  }

  // --- rooms -----------------------------------------------------------------
  function visibleHotspots() {
    return ROOMS[state.room].hotspots.filter(
      (h) => !h.if || testCond(state, h.if),
    );
  }

  function renderRoom() {
    const room = ROOMS[state.room];
    paintBackground();
    els.hotspots.innerHTML = visibleHotspots()
      .map((h) => hotspotShape(h))
      .join('');
    renderActors();
    placeWalker(walker, state.x, state.y);
    const rn = els.roomName;
    rn.textContent = room.name;
    rn.classList.remove('hidden', 'fade');
    clearTimeout(renderRoom._t);
    renderRoom._t = setTimeout(() => rn.classList.add('fade'), 1800);
    setTimeout(() => rn.classList.add('hidden'), 2900);
  }

  function refresh() {
    // The background is re-painted only when the storm level changed (the
    // ship draws nearer, the sky darkens) — repainting it on every line
    // would replay the room-name toast and cost a layout for nothing.
    if (paintedStorm !== state.storm) paintBackground();
    els.hotspots.innerHTML = visibleHotspots()
      .map((h) => hotspotShape(h))
      .join('');
    renderInventory(inventory);
    renderActors();
    els.veil.setAttribute('opacity', String(state.storm * 0.07));
    setStormLevel(state.storm);
  }

  let paintedStorm = -1;
  function paintBackground() {
    const { bg, fg } = paintRoom(state.room, state);
    els.bg.innerHTML = bg;
    els.fg.innerHTML = fg;
    els.veil.setAttribute('opacity', String(state.storm * 0.07));
    setStormLevel(state.storm);
    paintedStorm = state.storm;
  }

  function changeRoom(id) {
    const room = ROOMS[id];
    if (!room) return;
    state.room = id;
    state.x = room.spawn[0];
    state.y = room.spawn[1];
    state.selectedItem = null;
    renderRoom();
    renderInventory(inventory);
    if (id === 'dock' && state.flags.metWren && !state.flags.won) playHorn();
    if (room.onEnter) {
      // Let the room paint before its entrance beat plays.
      setTimeout(() => runScript(room.onEnter), 350);
    }
  }

  // --- dialogue helpers -------------------------------------------------------
  function sayNarrator(text) {
    return sayLine(dialogue, state, '', text);
  }

  // --- the script interpreter --------------------------------------------------
  async function runCommands(commands) {
    for (const cmd of commands) {
      // A command may carry several keys at once (e.g. give + set + sfx):
      // each is applied in order, none is skipped by an else-if chain.
      if (cmd.set) {
        for (const [k, v] of Object.entries(cmd.set)) setFlag(state, k, v);
        refresh();
      }
      if (cmd.give) {
        giveItem(state, cmd.give);
        renderInventory(inventory);
      }
      if (cmd.take) {
        takeItem(state, cmd.take);
        renderInventory(inventory);
      }
      if (cmd.sfx === 'horn') playHorn();
      if (cmd.sfx === 'bell') playBell();
      if (cmd.sfx === 'chime') playChime();
      if (cmd.sfx === 'click') playClick();
      if (cmd.raiseStorm) {
        raiseStorm(state);
        refresh();
      }
      if (cmd.repaint) renderRoom();
      if (cmd.say) {
        const [speaker, text] = cmd.say;
        await sayLine(dialogue, state, speaker, text);
      }
      if (cmd.room) changeRoom(cmd.room);
      if (cmd.show === 'logbook') showLogbook();
      if (cmd.show === 'ending') showEnding();
      if (cmd.wait) {
        await new Promise((r) => setTimeout(r, cmd.wait));
      }
      if (cmd.cond) {
        const branch = testCond(state, cmd.cond) ? cmd.then : cmd.else;
        if (branch) await runCommands(branch);
      }
    }
  }

  async function runScript(id) {
    const script = SCRIPTS[id];
    if (!script || scriptBusy) return;
    scriptBusy = true;
    try {
      await runCommands(script);
    } finally {
      scriptBusy = false;
      // A script's last line has been read (the player advanced past it);
      // put the bar away so the scene is clean again.
      closeDialogue(dialogue);
      refresh();
    }
  }

  // --- acting on hotspots -------------------------------------------------------
  function findHotspot(id) {
    return ROOMS[state.room].hotspots.find((h) => h.id === id);
  }

  async function actOnHotspot(h) {
    if (isDialogueOpen(dialogue) || scriptBusy) return;
    const itemId = state.selectedItem;
    if (itemId) {
      const scriptId = h.useWith && h.useWith[itemId];
      clearSelection(inventory);
      if (scriptId) {
        await runScript(scriptId);
      } else {
        await sayNarrator(refusalFor(itemId, h.id));
      }
      return;
    }
    const action = h.action;
    if (!action || action === 'look') {
      await sayNarrator(pickLook(state, h.look));
      closeDialogue(dialogue);
    } else if (action.startsWith('dlg:')) {
      const node = DIALOGUES[action.slice(4)];
      if (node) {
        node.id = action.slice(4);
        await openNode(dialogue, state, node);
      }
    } else if (action.startsWith('script:')) {
      await runScript(action.slice(7));
    } else if (action.startsWith('room:')) {
      changeRoom(action.slice(5));
    }
  }

  async function lookAtHotspot(h) {
    if (isDialogueOpen(dialogue) || scriptBusy) return;
    await sayNarrator(pickLook(state, h.look));
    closeDialogue(dialogue);
  }

  async function walkThenAct(h) {
    const [tx, ty] = h.walkTo;
    const dist = Math.hypot(tx - walker.x, ty - walker.y);
    if (dist > 30) await walkTo(walker, tx, ty);
    await actOnHotspot(h);
  }

  // --- overlays: logbook and ending -------------------------------------------
  function showLogbook() {
    const entries = logbookEntries(state);
    els.logbookEntries.innerHTML = entries
      .map((e) => {
        if (e.gate && !state.flags[e.gate]) {
          return `<div class="entry locked"><b>${e.title}</b>This page is not yet written.</div>`;
        }
        return `<div class="entry"><b>${e.title}</b>${e.text}</div>`;
      })
      .join('');
    els.logbook.classList.remove('hidden');
  }

  function showEnding() {
    const f = state.flags;
    const parts = [
      'The Meridian passes safe, her lights sweeping past the reef and into the dark beyond. On the tower, the lamp turns — slow, patient, the way the sea expects.',
    ];
    if (f.sketchbookReturned) {
      parts.push('Wren stands beside you, her sketchbook safe in her coat, and for the first time all night she is only watching the light — not worrying over it.');
    }
    if (f.readNotice) {
      parts.push('You think of her poem, pinned crooked on the board: the light goes out, the light comes back — the sea forgets, the keeper does not.');
    }
    if (f.triedRowing) {
      parts.push('You are glad, in the end, that you stayed ashore and kept the light instead.');
    }
    parts.push('At dawn the machines come. But tonight, the light was kept by hand.');
    els.endingText.textContent = parts.join(' ');
    const seconds = Math.round((Date.now() - state.startedAt) / 1000);
    const mm = String(Math.floor(seconds / 60)).padStart(2, '0');
    const ss = String(seconds % 60).padStart(2, '0');
    const steps = ['lampOiled', 'wickTrimmed', 'gearFixed', 'lampLit'].filter(
      (k) => f[k],
    ).length;
    els.endingStats.textContent = `Time ${mm}:${ss}  ·  Lamp steps ${steps}/4  ·  Wren\u2019s sketchbook ${f.sketchbookReturned ? 'returned' : 'still lost'}`;
    els.ending.classList.remove('hidden');
  }

  // --- input --------------------------------------------------------------------
  function svgPoint(clientX, clientY) {
    const pt = els.scene.createSVGPoint();
    pt.x = clientX;
    pt.y = clientY;
    const m = els.scene.getScreenCTM();
    if (!m) return { x: 640, y: 600 };
    const p = pt.matrixTransform(m.inverse());
    return { x: p.x, y: p.y };
  }

  function hotspotFromEvent(ev) {
    const shape = ev.target.closest ? ev.target.closest('.hotspot') : null;
    if (!shape) return null;
    return findHotspot(shape.getAttribute('data-hs'));
  }

  els.stage.addEventListener('click', (ev) => {
    if (!els.titleCard.classList.contains('hidden')) return;
    if (isDialogueOpen(dialogue)) {
      advanceDialogue(dialogue);
      return;
    }
    if (scriptBusy) return;
    const h = hotspotFromEvent(ev);
    if (h) {
      playClick();
      walkThenAct(h);
      return;
    }
    const p = svgPoint(ev.clientX, ev.clientY);
    const walk = ROOMS[state.room].walk;
    const tx = Math.min(walk.maxX, Math.max(walk.minX, p.x));
    const ty = Math.min(walk.maxY, Math.max(walk.minY, p.y));
    clearSelection(inventory);
    walkTo(walker, tx, ty);
  });

  els.stage.addEventListener('dblclick', (ev) => {
    const h = hotspotFromEvent(ev);
    if (h && h.cursor === 'exit' && !isDialogueOpen(dialogue) && !scriptBusy) {
      stopWalker(walker);
      actOnHotspot(h);
    }
  });

  els.stage.addEventListener('contextmenu', (ev) => {
    ev.preventDefault();
    if (!els.titleCard.classList.contains('hidden')) return;
    const h = hotspotFromEvent(ev);
    if (h) lookAtHotspot(h);
  });

  els.stage.addEventListener('mousemove', (ev) => {
    const rect = els.stage.getBoundingClientRect();
    moveCursor(cursor, ev.clientX, ev.clientY, rect);
    if (isDialogueOpen(dialogue) || scriptBusy) {
      hideCursorLabel(cursor);
      return;
    }
    const h = hotspotFromEvent(ev);
    if (h) {
      if (state.selectedItem) {
        showUseLabel(cursor, ITEMS[state.selectedItem].name, h.label);
      } else {
        showCursorLabel(cursor, hotspotVerb(h), h.label);
      }
    } else {
      showCursorLabel(cursor, 'walk', '');
    }
  });

  els.stage.addEventListener('mouseleave', () => hideCursorLabel(cursor));

  els.dialogueBox.addEventListener('click', () => {
    advanceDialogue(dialogue);
  });

  document.addEventListener('keydown', (ev) => {
    if (ev.code === 'Space') {
      if (!els.titleCard.classList.contains('hidden')) return;
      ev.preventDefault();
      if (isDialogueOpen(dialogue)) {
        advanceDialogue(dialogue);
        return;
      }
      toggleHotspots();
    } else if (ev.code === 'KeyM') {
      toggleMute();
    } else if (ev.code === 'Escape') {
      els.logbook.classList.add('hidden');
    }
  });

  function toggleHotspots() {
    const on = els.stage.classList.toggle('show-hotspots');
    $('btn-hotspots').classList.toggle('on', on);
  }

  function toggleMute() {
    state.muted = !state.muted;
    setMuted(state.muted);
    const btn = $('btn-mute');
    btn.classList.toggle('on', !state.muted);
    btn.textContent = state.muted ? 'Muted' : 'Sound on';
  }

  $('btn-hotspots').addEventListener('click', () => {
    playClick();
    toggleHotspots();
  });
  $('btn-mute').addEventListener('click', () => {
    toggleMute();
    if (!state.muted) playClick();
  });
  $('btn-close-log').addEventListener('click', () => {
    playClick();
    els.logbook.classList.add('hidden');
  });
  $('btn-again').addEventListener('click', () => window.location.reload());
  $('btn-begin').addEventListener('click', () => {
    initAudio();
    playClick();
    els.titleCard.classList.add('hidden');
    runScript('intro');
  });

  // --- game loop --------------------------------------------------------------
  function frame(now) {
    const dt = Math.min(0.05, (now - lastFrame) / 1000);
    lastFrame = now;
    updateWalker(walker, dt, ROOMS[state.room].walk);
    state.x = walker.x;
    state.y = walker.y;
    requestAnimationFrame(frame);
  }

  // --- test hooks (driven by the screenshot / playthrough script) --------------
  game.clickHotspot = (id) => {
    const h = findHotspot(id);
    if (!h) return false;
    walkThenAct(h);
    return true;
  };
  game.hotspotRect = (id) => {
    const el = els.hotspots.querySelector(`[data-hs="${id}"]`);
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return { x: r.x + r.width / 2, y: r.y + r.height / 2, width: r.width, height: r.height };
  };
  game.selectItem = (id) => {
    state.selectedItem = state.selectedItem === id ? null : id;
    renderInventory(inventory);
  };
  game.runScript = runScript;
  game.openDialogue = (id) => {
    const node = DIALOGUES[id];
    if (node) {
      node.id = id;
      return openNode(dialogue, state, node);
    }
    return Promise.resolve();
  };
  game.changeRoom = changeRoom;
  game.showHotspots = (on) => {
    els.stage.classList.toggle('show-hotspots', on);
    $('btn-hotspots').classList.toggle('on', on);
  };
  game.room = () => state.room;
  game.dialogueOpen = () => isDialogueOpen(dialogue);
  game.scriptBusy = () => scriptBusy;
  game.inventory = () => [...state.inventory];
  game.begin = () => {
    initAudio();
    els.titleCard.classList.add('hidden');
    return runScript('intro');
  };
  window.__pnc = game;

  // --- first paint --------------------------------------------------------------
  renderRoom();
  renderInventory(inventory);
  requestAnimationFrame(frame);
  return game;
}
