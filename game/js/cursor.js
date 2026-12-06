// cursor.js — the smart cursor: it names the target and previews the action
// before the player commits ("Talk › Wren", "Use oil on The great lamp").
// Left-click is the context action; right-click is always Look. The label is
// a DOM element that follows the mouse over the stage.

const VERBS = {
  talk: 'Talk to',
  use: 'Use',
  look: 'Look at',
  exit: 'Go to',
  walk: 'Walk here',
};

const ICONS = {
  talk: '\u201C', // opening quote mark — a voice
  use: '\u2726', // a small star — a hand at work
  look: '\u25CE', // an eye-ish ring
  exit: '\u2192',
  walk: '\u00B7',
};

export function createCursor(labelEl, iconEl, textEl) {
  return {
    labelEl,
    iconEl,
    textEl,
    visible: false,
    x: 0,
    y: 0,
  };
}

export function moveCursor(c, clientX, clientY, stageRect) {
  c.x = clientX - stageRect.left;
  c.y = clientY - stageRect.top;
  c.labelEl.style.left = `${c.x}px`;
  c.labelEl.style.top = `${c.y}px`;
}

export function showCursorLabel(c, verb, target) {
  c.iconEl.textContent = ICONS[verb] ?? '';
  c.textEl.textContent = target ? `${VERBS[verb] ?? verb} ${target}` : VERBS[verb] ?? verb;
  c.labelEl.classList.remove('hidden');
  c.visible = true;
}

export function showUseLabel(c, itemName, targetLabel) {
  c.iconEl.textContent = ICONS.use;
  c.textEl.textContent = `Use ${itemName} on ${targetLabel}`;
  c.labelEl.classList.remove('hidden');
  c.visible = true;
}

export function hideCursorLabel(c) {
  c.labelEl.classList.add('hidden');
  c.visible = false;
}

// The label for hovering a hotspot with nothing selected.
export function hotspotVerb(hotspot) {
  return hotspot.cursor || 'use';
}
