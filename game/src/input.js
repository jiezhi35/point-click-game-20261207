// The Last Lighthouse — mouse and keyboard input. Mouse alone wins the game;
// keyboard mirrors every move (Tab cycles hotspots, Enter uses, 1-3 selects
// an inventory object, H hints, R restarts, Escape deselects).

export function createInput(doc, game) {
  function onKey(event) {
    if (game.screen === 'title' && (event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault();
      game.start();
      return;
    }
    if (game.screen === 'win' && (event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault();
      game.restart();
      return;
    }
    if (game.screen !== 'play') return;
    if (event.key >= '1' && event.key <= '9') {
      const item = game.inventory[Number(event.key) - 1];
      if (item) {
        event.preventDefault();
        game.select(item);
      }
    } else if (event.key === 'h' || event.key === 'H') {
      event.preventDefault();
      game.hint();
    } else if (event.key === 'r' || event.key === 'R') {
      event.preventDefault();
      game.restart();
    } else if (event.key === 'Escape' && game.selected) {
      event.preventDefault();
      game.select(game.selected);
    }
  }

  doc.addEventListener('keydown', onKey);
  return { onKey };
}
