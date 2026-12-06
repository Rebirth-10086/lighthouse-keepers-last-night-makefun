// inventory.js — the strip that is always visible: click an item to select
// it (it glows amber), click it again to put it away, click another item to
// try combining them, click a hotspot to use it there. Eight slots; empty
// ones stay dim so the strip reads at a glance in screenshots.

import { ITEMS, COMBINES } from './data/items.js';
import { itemIcon } from './art.js';
import { hasItem } from './state.js';
import { playClick } from './audio.js';

const SLOTS = 8;

export function createInventory(el, state, hooks) {
  return { el, state, hooks }; // hooks: { onSelect(id), onCombine(a, b) }
}

export function renderInventory(inv) {
  const { el, state } = inv;
  el.innerHTML = '';
  for (let i = 0; i < SLOTS; i++) {
    const slot = document.createElement('div');
    const itemId = state.inventory[i];
    slot.className = 'inv-slot' + (itemId ? '' : ' empty');
    if (itemId) {
      const item = ITEMS[itemId];
      slot.innerHTML = itemIcon(itemId);
      if (itemId === 'lantern' && state.flags.lanternLit) {
        slot.style.boxShadow = '0 0 14px rgba(242, 165, 65, 0.65)';
      }
      const name = document.createElement('span');
      name.className = 'inv-name';
      name.textContent = state.flags.lanternLit && itemId === 'lantern'
        ? 'Hand lantern (lit)'
        : item.name;
      slot.appendChild(name);
      if (state.selectedItem === itemId) slot.classList.add('selected');
      slot.title = item.name;
      slot.addEventListener('click', (ev) => {
        ev.stopPropagation();
        playClick();
        clickInventoryItem(inv, itemId);
      });
    }
    el.appendChild(slot);
  }
}

function clickInventoryItem(inv, itemId) {
  const { state, hooks } = inv;
  if (state.selectedItem && state.selectedItem !== itemId) {
    // A selected item + another item = try to combine them.
    const a = state.selectedItem;
    const b = itemId;
    const script = COMBINES[`${a}+${b}`] || COMBINES[`${b}+${a}`];
    state.selectedItem = null;
    renderInventory(inv);
    if (script) {
      hooks.runScript(script);
    } else {
      hooks.refuseCombine(a, b);
    }
    return;
  }
  state.selectedItem = state.selectedItem === itemId ? null : itemId;
  renderInventory(inv);
  hooks.onSelect(state.selectedItem);
}

export function clearSelection(inv) {
  if (inv.state.selectedItem) {
    inv.state.selectedItem = null;
    renderInventory(inv);
  }
}

export function hasSelectedItem(inv) {
  return inv.state.selectedItem;
}
