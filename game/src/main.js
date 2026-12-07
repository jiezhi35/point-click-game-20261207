// The Last Lighthouse — bootstrap. ?shot=start|play|puzzle|end stages a
// deterministic scene for screenshots; otherwise the game runs live.

import { createGame } from './game.js';
import { createRenderer } from './render.js';
import { createInput } from './input.js';
import { createSound } from './sound.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const doc = window.document;

const game = createGame();
const renderer = createRenderer(doc);
const sound = createSound();
window.__lighthouse = { game };

function wireSounds() {
  // Play a small cue for the kind of move just made.
  let before = snapshot();
  game.onChange(() => {
    const after = snapshot();
    if (after.lampLit && !before.lampLit) sound.light();
    else if (after.chestOpen && !before.chestOpen) sound.unlock();
    else if (after.inventory.length > before.inventory.length) sound.pickup();
    before = after;
  });
}

function snapshot() {
  return {
    lampLit: game.lampLit,
    chestOpen: game.chestOpen,
    inventory: [...game.inventory],
    line: game.line,
  };
}

function runShot(name) {
  stageShot(name, game);
  renderer.buildHotspots(() => {});
  let painted = 0;
  function paint() {
    renderer.render(game);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  renderer.buildHotspots((id) => game.clickHotspot(id));
  renderer.render(game);
  game.onChange(() => renderer.render(game));
  createInput(doc, game);
  wireSounds();
  doc.getElementById('btn-begin').addEventListener('click', () => game.start());
  doc.getElementById('btn-again').addEventListener('click', () => game.restart());
}

if (shot) runShot(shot);
else runGame();
