// The Last Lighthouse — turns game state into DOM: the painted SVG scene,
// hotspot buttons over it, the dialogue line and the inventory strip.

import { HOTSPOTS, ITEMS, itemGlyph, paintScene } from './scene.js';

export function createRenderer(doc) {
  const scene = doc.getElementById('scene');
  const hotspotsEl = doc.getElementById('hotspots');
  const speakerEl = doc.getElementById('speaker');
  const lineEl = doc.getElementById('line');
  const slotsEl = doc.getElementById('slots');
  const titleEl = doc.getElementById('title-screen');
  const winEl = doc.getElementById('win-screen');
  const winStatsEl = doc.getElementById('win-stats');
  const beamEl = doc.getElementById('beam');
  const statusEl = doc.getElementById('status');

  let buttons = new Map();
  let lastSvg = '';

  function buildHotspots(onClick) {
    hotspotsEl.innerHTML = '';
    buttons = new Map();
    for (const h of HOTSPOTS) {
      const b = doc.createElement('button');
      b.type = 'button';
      b.className = 'hotspot';
      b.dataset.hotspot = h.id;
      b.setAttribute('aria-label', h.label);
      // Scene is 1280x640; positions are percentages so the stage scales.
      b.style.left = `${(h.x / 1280) * 100}%`;
      b.style.top = `${(h.y / 640) * 100}%`;
      b.style.width = `${(h.w / 1280) * 100}%`;
      b.style.height = `${(h.h / 640) * 100}%`;
      const tag = doc.createElement('span');
      tag.className = 'tag';
      tag.textContent = h.label;
      b.appendChild(tag);
      b.addEventListener('click', () => onClick(h.id));
      hotspotsEl.appendChild(b);
      buttons.set(h.id, b);
    }
  }

  function render(game) {
    const svg = paintScene(game);
    if (svg !== lastSvg) {
      scene.innerHTML = svg;
      lastSvg = svg;
    }
    speakerEl.textContent = game.speaker;
    lineEl.textContent = game.line;
    statusEl.textContent = `${game.speaker}: ${game.line}`;

    titleEl.hidden = game.screen !== 'title';
    winEl.hidden = game.screen !== 'win';
    beamEl.classList.toggle('lit', game.lampLit);
    if (game.screen === 'win') {
      winStatsEl.textContent = `Lit in ${game.winSeconds()} seconds, ${game.steps} moves, `
        + `${game.catPats === 0 ? 'without once petting the cat' : `with ${game.catPats} pat${game.catPats === 1 ? '' : 's'} for Momo`}.`;
    }

    // Inventory: one slot per item, three empty slots at most, filled in order.
    slotsEl.innerHTML = '';
    const slots = Math.max(3, game.inventory.length);
    for (let i = 0; i < slots; i++) {
      const itemId = game.inventory[i];
      const slot = doc.createElement('button');
      slot.type = 'button';
      slot.className = 'slot' + (itemId ? ' filled' : '');
      if (itemId) {
        const item = ITEMS[itemId];
        slot.classList.toggle('selected', game.selected === itemId);
        slot.setAttribute('aria-label', `${item.name} — click to select, then click where it goes`);
        slot.innerHTML = `<span class="glyph">${itemGlyph(item.glyph)}</span><span>${item.name}</span>`
          + `<span class="key-hint">${i + 1}</span>`;
        slot.addEventListener('click', () => game.select(itemId));
      } else {
        slot.setAttribute('aria-label', 'Empty satchel slot');
        slot.innerHTML = '<span>&middot;</span>';
        slot.disabled = true;
      }
      slotsEl.appendChild(slot);
    }
  }

  return { buildHotspots, render };
}
