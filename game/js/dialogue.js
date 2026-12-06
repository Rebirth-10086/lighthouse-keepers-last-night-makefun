// dialogue.js — the dialogue runner: one line at a time in the bottom bar,
// click (or Space) to advance, choices as clickable lines. A line is shown
// whole at once — the game never leaves the player waiting on a typewriter.
// Conditions are tested by the tiny flag language in engine.js (no eval).

import { visit, setFlag, giveItem, takeItem, raiseStorm } from './state.js';
import { playClick, playChime } from './audio.js';

export function createDialogue(els, testCond, hooks) {
  return {
    els,
    testCond,
    hooks, // { runScript(id), openNode(id) } — supplied by engine.js
    open: false,
    advanceResolve: null,
    choiceResolve: null,
    busy: false,
  };
}

function applyLineEffects(d, state, line) {
  if (line.set) {
    for (const [k, v] of Object.entries(line.set)) setFlag(state, k, v);
  }
  if (line.give) giveItem(state, line.give);
  if (line.take) takeItem(state, line.take);
  if (line.raiseStorm) raiseStorm(state);
  if (line.sfx === 'chime') playChime();
}

// Show one line and wait for the player to advance it.
export function sayLine(d, state, speaker, text) {
  return new Promise((resolve) => {
    d.open = true;
    d.els.box.classList.remove('hidden');
    d.els.choices.innerHTML = '';
    d.els.speaker.textContent = speaker || '';
    d.els.speaker.classList.toggle('narrator', !speaker);
    d.els.text.textContent = text;
    d.els.hint.style.display = '';
    d.advanceResolve = resolve;
  });
}

function pickLine(d, state, step) {
  for (const line of step.lines) {
    if (!line.if || d.testCond(state, line.if)) return line;
  }
  return null;
}

// Play a whole dialogue node: steps in order, then its choices (if any).
// Resolves when the conversation closes (a choice with no node/script).
export async function openNode(d, state, node) {
  visit(state, node.id || 'node');
  d.open = true;
  for (const step of node.steps || []) {
    const line = pickLine(d, state, step);
    if (!line) continue;
    applyLineEffects(d, state, line);
    d.hooks.onStateChanged();
    await sayLine(d, state, line.speaker ?? node.speaker ?? '', line.text);
  }
  const choices = (node.choices || []).filter(
    (c) => !c.if || d.testCond(state, c.if),
  );
  if (choices.length === 0) {
    closeDialogue(d);
    return;
  }
  d.els.hint.style.display = 'none';
  d.els.choices.innerHTML = '';
  const picked = await new Promise((resolve) => {
    d.choiceResolve = resolve;
    for (const choice of choices) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = choice.text;
      btn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        playClick();
        resolve(choice);
      });
      d.els.choices.appendChild(btn);
    }
  });
  d.els.choices.innerHTML = '';
  if (picked.node) {
    const next = d.hooks.getNode(picked.node);
    if (next) {
      await openNode(d, state, next);
      return;
    }
  }
  if (picked.script) {
    closeDialogue(d);
    await d.hooks.runScript(picked.script);
    return;
  }
  closeDialogue(d);
}

export function closeDialogue(d) {
  d.open = false;
  d.advanceResolve = null;
  d.choiceResolve = null;
  d.els.box.classList.add('hidden');
  d.els.choices.innerHTML = '';
}

// Advance the current line (click on the bar, or Space). Returns true if a
// line was showing.
export function advanceDialogue(d) {
  if (!d.open || !d.advanceResolve) return false;
  const r = d.advanceResolve;
  d.advanceResolve = null;
  playClick();
  r();
  return true;
}

export function isDialogueOpen(d) {
  return d.open;
}
