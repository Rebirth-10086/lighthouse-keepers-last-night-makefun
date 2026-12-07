// walker.js — walk-to-point movement with depth scaling (the engge lesson:
// an actor's scale follows its Y, so the ground reads as deep). No navmesh:
// rooms keep convex walk areas and straight lines, so a click always has a
// short, honest path. Double-clicking an exit skips the walk (see engine.js).

import { playStep } from './audio.js';

const SPEED = 470; // px per second on the 1280x720 stage
const ARRIVE = 6;

export function createWalker() {
  return {
    el: null,
    x: 0,
    y: 0,
    target: null,
    resolve: null,
    stepAt: 0,
    walking: false,
    facing: 1,
  };
}

export function attachWalker(w, el) {
  w.el = el;
}

export function placeWalker(w, x, y) {
  w.x = x;
  w.y = y;
  w.target = null;
  w.walking = false;
  applyTransform(w);
}

// Scale by depth: smaller and higher up the ground, larger near the front.
export function depthScale(y, walk) {
  const t = (y - walk.minY) / Math.max(1, walk.maxY - walk.minY);
  return 0.72 + 0.42 * Math.min(1, Math.max(0, t));
}

function applyTransform(w) {
  if (!w.el) return;
  const s = w.scale ?? 1;
  w.el.setAttribute(
    'transform',
    `translate(${w.x.toFixed(1)} ${w.y.toFixed(1)}) scale(${w.facing * s} ${s})`,
  );
  w.el.classList.toggle('walking', w.walking);
}

export function setWalkerScale(w, scale) {
  w.scale = scale;
  applyTransform(w);
}

// Walk to a point; resolves when Elias arrives (or at once if already there).
export function walkTo(w, x, y) {
  return new Promise((resolve) => {
    const dx = x - w.x;
    const dy = y - w.y;
    if (Math.hypot(dx, dy) < ARRIVE) {
      resolve();
      return;
    }
    if (w.resolve) w.resolve(); // a new order cancels the old one
    w.target = { x, y };
    w.facing = dx < 0 ? -1 : 1;
    w.walking = true;
    w.resolve = resolve;
    applyTransform(w);
  });
}

export function stopWalker(w) {
  w.target = null;
  w.walking = false;
  if (w.resolve) {
    const r = w.resolve;
    w.resolve = null;
    r();
  }
  applyTransform(w);
}

// Advance one frame. Returns true while still walking.
export function updateWalker(w, dt, walk) {
  if (!w.target) return false;
  const dx = w.target.x - w.x;
  const dy = w.target.y - w.y;
  const dist = Math.hypot(dx, dy);
  const step = SPEED * dt;
  if (dist <= Math.max(ARRIVE, step)) {
    w.x = w.target.x;
    w.y = w.target.y;
    w.target = null;
    w.walking = false;
    if (w.resolve) {
      const r = w.resolve;
      w.resolve = null;
      r();
    }
    applyTransform(w);
    return false;
  }
  w.x += (dx / dist) * step;
  w.y += (dy / dist) * step;
  w.facing = dx < 0 ? -1 : 1;
  const now = performance.now();
  if (now - w.stepAt > 340) {
    w.stepAt = now;
    playStep();
  }
  setWalkerScale(w, depthScale(w.y, walk));
  return true;
}
