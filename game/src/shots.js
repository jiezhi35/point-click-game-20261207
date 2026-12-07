// The Last Lighthouse — deterministic screenshot scenes for ?shot=.
// ?shot=start|play|puzzle|end (with &seed=1) stages that exact scene instead
// of running the game loop, paints it twice and sets window.__shotReady.

export function stageShot(name, game) {
  game.screen = 'play';
  game.startedAt = 0;
  game.wonAt = 0;
  if (name === 'start') {
    game.screen = 'title';
    game.say('intro');
  } else if (name === 'play') {
    // Mid-game: key and oil taken, chest still locked, Mara mid-thought.
    game.keyTaken = true;
    game.oilTaken = true;
    game.inventory = ['key', 'oil'];
    game.say('chestLocked');
  } else if (name === 'puzzle') {
    // The lens is out of the chest and in the satchel; the lamp waits, oiled.
    game.keyTaken = true;
    game.chestOpen = true;
    game.lensTaken = true;
    game.oilTaken = true;
    game.lampOiled = true;
    game.inventory = ['key', 'oil', 'lens'];
    game.steps = 7;
    game.say('lampNoLens');
  } else if (name === 'end') {
    // Won: lamp lit, beam out, win screen over the lit scene.
    game.keyTaken = true;
    game.chestOpen = true;
    game.lensTaken = true;
    game.oilTaken = true;
    game.lampOiled = true;
    game.lampLit = true;
    game.inventory = ['key', 'oil', 'lens'];
    game.steps = 9;
    game.catPats = 1;
    game.startedAt = 1;
    game.wonAt = 61000;
    game.screen = 'win';
    game.say('lampLit');
  }
  return game;
}
