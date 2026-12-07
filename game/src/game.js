// The Last Lighthouse — the rules: one puzzle chain, an NPC who remembers,
// and a cat with opinions. Pure logic, no DOM here.

import { ITEMS } from './scene.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_WIN = 'win';

const DIALOGUE = {
  intro: ['Mara', 'The lamp is dark, and the storm is already on the water. I have to light it tonight.'],
  window: ['Mara', 'Three ships out there, waiting for a light that isn\u2019t burning. The storm won\u2019t wait for them.'],
  bay: ['Mara', 'My lighthouse stands dark across the bay. Tonight it is only a shape against the clouds.'],
  bayLit: ['Mara', 'There she is. The beam is out, and the ships are turning for home.'],
  keyLook: ['Mara', 'The brass key, where it always hangs. The chest hasn\u2019t been opened since my grandmother\u2019s time.'],
  keyTake: ['Mara', 'Brass key taken. It is warm from the fire, somehow.'],
  chestLocked: ['Mara', 'Locked tight. The keyhole is shaped like a gull in flight.'],
  chestUnlock: ['Mara', 'The key turns like it remembers. Inside, wrapped in oilcloth \u2014 the great lens.'],
  chestOpen: ['Mara', 'The chest is empty now, except for a smell of cedar and old summers.'],
  lensTake: ['Mara', 'Glass lens taken. It catches the last of the dusk and holds it.'],
  oilLook: ['Oil can', 'The oil can, still half full. It smells of whale oil and rain.'],
  oilTake: ['Mara', 'Oil can taken. Half full is enough \u2014 the lamp sips, it doesn\u2019t gulp.'],
  lampDry: ['Mara', 'The lamp\u2019s wick is dry as old rope. It needs oil before it will burn.'],
  lampOiled: ['Mara', 'The wick drinks the oil. Now it only needs its lens, and a flame.'],
  lampNoLens: ['Mara', 'The wick is oiled, but the lens is gone \u2014 without it the light would scatter over the sea like spilled coins.'],
  lampLit: ['Mara', 'There. The flame catches, the lens gathers it, and the light goes out to sea.'],
  cat1: ['Momo', '\u2018Mrrp.\u2019 Translation: hurry up, the ships are waiting.'],
  cat2: ['Momo', 'Momo kneads the windowsill. She has decided the storm is my problem, not hers.'],
  catChest: ['Momo', 'Momo climbs into the open chest and falls asleep at once. It is hers now.'],
  mara: ['Mara', 'One evening, one lamp. Grandmother kept it burning through worse storms than this.'],
  maraLens: ['Mara', 'Grandmother used to say the lens was the lighthouse\u2019s eye. It sees further than I ever will.'],
  wrongUse: ['Mara', 'That doesn\u2019t belong there.'],
  keyOnLamp: ['Mara', 'The lamp needs no key \u2014 it needs oil, and its lens.'],
  oilOnChest: ['Mara', 'The chest wants a key, not oil.'],
  lensOnChest: ['Mara', 'The lens already came out of the chest. It belongs in the lamp now.'],
  noItem: ['Mara', 'I should take it first, before I try to use it somewhere.'],
};

export function createGame() {
  const game = {
    screen: SCREEN_TITLE,
    keyTaken: false,
    chestOpen: false,
    lensTaken: false,
    oilTaken: false,
    lampOiled: false,
    lampLit: false,
    inventory: [],
    selected: null,
    speaker: DIALOGUE.intro[0],
    line: DIALOGUE.intro[1],
    steps: 0,
    catPats: 0,
    startedAt: 0,
    wonAt: 0,
    listeners: new Set(),
  };

  function say(key) {
    const [speaker, line] = DIALOGUE[key];
    game.speaker = speaker;
    game.line = line;
  }
  function onChange(fn) { game.listeners.add(fn); }
  function emit() { for (const fn of game.listeners) fn(game); }
  function has(item) { return game.inventory.includes(item); }
  function take(item) {
    if (!has(item)) game.inventory.push(item);
  }
  function countStep() { game.steps += 1; }

  function start() {
    game.screen = SCREEN_PLAY;
    game.startedAt = Date.now();
    say('intro');
    emit();
  }

  function restart() {
    game.screen = SCREEN_PLAY;
    game.keyTaken = false;
    game.chestOpen = false;
    game.lensTaken = false;
    game.oilTaken = false;
    game.lampOiled = false;
    game.lampLit = false;
    game.inventory = [];
    game.selected = null;
    game.steps = 0;
    game.catPats = 0;
    game.startedAt = Date.now();
    game.wonAt = 0;
    say('intro');
    emit();
  }

  function hint() {
    if (!game.keyTaken) say('keyLook');
    else if (!game.chestOpen) say('chestLocked');
    else if (!game.lensTaken) say('chestUnlock');
    else if (!game.oilTaken) say('oilLook');
    else if (!game.lampOiled) say('lampDry');
    else if (!game.lampLit) say('lampNoLens');
    else say('bayLit');
    countStep();
    emit();
  }

  function select(itemId) {
    game.selected = game.selected === itemId ? null : itemId;
    emit();
  }

  function useSelectedOn(hotspotId) {
    const item = game.selected;
    if (!item) return false;
    countStep();
    if (item === 'key' && hotspotId === 'chest' && !game.chestOpen) {
      game.chestOpen = true;
      game.selected = null;
      say('chestUnlock');
    } else if (item === 'oil' && hotspotId === 'lamp' && !game.lampOiled) {
      game.lampOiled = true;
      game.selected = null;
      say('lampOiled');
    } else if (item === 'key' && hotspotId === 'lamp') say('keyOnLamp');
    else if (item === 'oil' && hotspotId === 'chest') say('oilOnChest');
    else if (item === 'lens' && hotspotId === 'chest') say('lensOnChest');
    else if (item === 'lens' && hotspotId === 'lamp' && game.lampOiled && !game.lampLit) lightLamp();
    else say('wrongUse');
    emit();
    return true;
  }

  function lightLamp() {
    game.lampLit = true;
    game.selected = null;
    say('lampLit');
    game.wonAt = Date.now();
    setTimeout(() => {
      game.screen = SCREEN_WIN;
      emit();
    }, 1600);
  }

  function clickHotspot(id) {
    if (game.screen !== SCREEN_PLAY) return;
    if (game.selected) {
      useSelectedOn(id);
      return;
    }
    countStep();
    switch (id) {
      case 'key':
        if (!game.keyTaken) {
          game.keyTaken = true;
          take('key');
          say('keyTake');
        } else say('keyLook');
        break;
      case 'chest':
        if (!game.chestOpen) say('chestLocked');
        else if (!game.lensTaken) {
          game.lensTaken = true;
          take('lens');
          say('lensTake');
        } else say('chestOpen');
        break;
      case 'oilcan':
        if (!game.oilTaken) {
          game.oilTaken = true;
          take('oil');
          say('oilTake');
        } else say('oilLook');
        break;
      case 'lamp':
        if (game.lampLit) say('bayLit');
        else if (!game.lampOiled) say('lampDry');
        else if (!game.lensTaken) say('lampNoLens');
        else lightLamp();
        break;
      case 'window': say('window'); break;
      case 'bay': say(game.lampLit ? 'bayLit' : 'bay'); break;
      case 'cat': {
        game.catPats += 1;
        if (game.chestOpen) say('catChest');
        else say(game.catPats === 1 ? 'cat1' : 'cat2');
        break;
      }
      case 'mara': say(game.lensTaken ? 'maraLens' : 'mara'); break;
      default: say('wrongUse');
    }
    emit();
  }

  function winSeconds() {
    if (!game.wonAt || !game.startedAt) return 0;
    return Math.max(1, Math.round((game.wonAt - game.startedAt) / 1000));
  }

  // The returned object IS the live state: methods close over it, so readers
  // always see the current screen, flags and inventory.
  Object.assign(game, {
    ITEMS,
    start, restart, hint, select, clickHotspot, useSelectedOn, onChange, say, has, winSeconds,
  });
  return game;
}
