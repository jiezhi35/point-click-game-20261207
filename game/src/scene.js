// The Last Lighthouse — the painted scene: one dusk view of Mara's cottage porch
// and the dark lighthouse across the bay, drawn as inline SVG from the game state.
// Hotspot rectangles are in the scene's 1280x640 coordinate space.

export const HOTSPOTS = [
  { id: 'window', label: 'Storm window', x: 64, y: 118, w: 196, h: 172 },
  { id: 'cat', label: 'Momo the cat', x: 118, y: 286, w: 156, h: 74 },
  { id: 'oilcan', label: 'Oil can', x: 296, y: 148, w: 96, h: 102 },
  { id: 'key', label: 'Brass key', x: 428, y: 136, w: 64, h: 106 },
  { id: 'lamp', label: 'Oil lamp', x: 498, y: 326, w: 124, h: 146 },
  { id: 'mara', label: 'Mara, the keeper', x: 686, y: 246, w: 156, h: 326 },
  { id: 'chest', label: 'Locked chest', x: 878, y: 448, w: 192, h: 132 },
  { id: 'bay', label: 'The dark lighthouse', x: 902, y: 118, w: 224, h: 240 },
];

export const ITEMS = {
  key: { id: 'key', name: 'Brass key', glyph: 'key' },
  oil: { id: 'oil', name: 'Oil can', glyph: 'oil' },
  lens: { id: 'lens', name: 'Glass lens', glyph: 'lens' },
};

// Small inline-SVG glyphs for the inventory strip (drawn, not emoji).
export function itemGlyph(kind) {
  if (kind === 'key') {
    return '<svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true">'
      + '<circle cx="11" cy="11" r="6.5" fill="none" stroke="#f5b942" stroke-width="3"/>'
      + '<path d="M16 16 L28 28 M23 23 l3 -3 M26 26 l3 -3" stroke="#f5b942" stroke-width="3" fill="none" stroke-linecap="round"/></svg>';
  }
  if (kind === 'oil') {
    return '<svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true">'
      + '<path d="M9 13 h10 v12 a2 2 0 0 1 -2 2 h-6 a2 2 0 0 1 -2 -2 z" fill="#c98f2e"/>'
      + '<path d="M19 15 L28 8" stroke="#c98f2e" stroke-width="3" stroke-linecap="round"/>'
      + '<path d="M12 8 h5 v5 h-5 z" fill="#8a6420"/></svg>';
  }
  return '<svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true">'
    + '<circle cx="16" cy="16" r="11" fill="rgba(180,220,255,.25)" stroke="#bfe3ff" stroke-width="2.5"/>'
    + '<path d="M11 12 a9 9 0 0 1 6 -3" stroke="#eaf6ff" stroke-width="2.5" fill="none" stroke-linecap="round"/></svg>';
}

function stars() {
  const pts = [
    [70, 52], [150, 30], [230, 66], [330, 40], [420, 74], [520, 34], [610, 60],
    [700, 30], [790, 58], [880, 34], [980, 60], [1070, 32], [1160, 58], [1230, 36],
    [190, 110], [470, 116], [760, 96], [1050, 108], [1210, 120],
  ];
  return pts.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i % 3 === 0 ? 2.2 : 1.4}" fill="#fff8e0" opacity="${0.5 + (i % 4) * 0.12}"/>`).join('');
}

function ships() {
  // Three little ships waiting out on the bay for the light.
  const ship = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})" fill="#0e1226">`
    + '<path d="M0 0 L34 0 L28 8 L6 8 Z"/><path d="M16 -14 L16 0 M16 -14 L26 -2 L16 -2 Z"/></g>';
  return ship(560, 430, 1) + ship(700, 446, 0.8) + ship(830, 424, 1.15);
}

function lighthouse(lit) {
  const glow = lit
    ? '<circle cx="1014" cy="196" r="46" fill="#ffd97a" opacity=".85"/>'
      + '<circle cx="1014" cy="196" r="70" fill="#ffd97a" opacity=".28"/>'
      + '<polygon points="1014,196 1280,120 1280,260" fill="#ffe9a8" opacity=".30"/>'
      + '<polygon points="1014,196 700,150 700,240" fill="#ffe9a8" opacity=".16"/>'
    : '';
  return `<g>
    <path d="M880 470 L960 330 L1010 330 L1090 470 Z" fill="#141828"/>
    <path d="M968 330 L968 168 L1060 168 L1060 330 Z" fill="#1b2036"/>
    <path d="M962 168 L1066 168 L1052 138 L976 138 Z" fill="#232a44"/>
    <rect x="1000" y="176" width="28" height="26" rx="4" fill="${lit ? '#ffe9a8' : '#0a0d1a'}" stroke="#3a4160" stroke-width="2"/>
    <rect x="994" y="204" width="40" height="8" fill="#232a44"/>
    <rect x="1006" y="216" width="16" height="10" fill="#2c3550"/>
    ${glow}
    <rect x="1004" y="236" width="20" height="18" fill="#ffd97a" opacity="${lit ? 0.9 : 0.12}"/>
    <rect x="1004" y="266" width="20" height="18" fill="#ffd97a" opacity="${lit ? 0.55 : 0.08}"/>
  </g>`;
}

function windowPane() {
  // The storm window: rain and cloud outside, four panes.
  return `<g>
    <rect x="64" y="118" width="196" height="172" rx="6" fill="#3a2f22" stroke="#241a10" stroke-width="4"/>
    <rect x="76" y="130" width="172" height="148" rx="3" fill="#2c3550"/>
    <path d="M80 150 q30 -18 60 -4 q34 -14 58 2 q26 -8 44 6 l0 22 -162 0 z" fill="#4a5478" opacity=".8"/>
    <path d="M80 210 q40 -10 80 0 q44 -8 82 4 l0 60 -162 0 z" fill="#232c48"/>
    <g stroke="#8fa3cc" stroke-width="2" opacity=".55">
      <path d="M100 140 l-6 22 M140 136 l-6 22 M180 142 l-6 22 M220 138 l-6 22"/>
      <path d="M110 200 l-6 22 M160 196 l-6 22 M210 202 l-6 22"/>
    </g>
    <path d="M162 130 v148 M76 204 h172" stroke="#3a2f22" stroke-width="7"/>
    <path d="M162 130 v148 M76 204 h172" stroke="#241a10" stroke-width="2"/>
    <rect x="52" y="286" width="220" height="14" rx="4" fill="#4a3823" stroke="#241a10" stroke-width="2"/>
  </g>`;
}

function catFigure(onChest) {
  if (onChest) {
    // Momo has claimed the open chest as a bed.
    return `<g transform="translate(905 428)">
      <ellipse cx="70" cy="26" rx="52" ry="20" fill="#3d3a4e"/>
      <circle cx="28" cy="12" r="16" fill="#3d3a4e"/>
      <path d="M18 0 l4 -10 6 8 M34 0 l4 -10 6 8" fill="#3d3a4e"/>
      <path d="M118 22 q18 -4 14 12" stroke="#3d3a4e" stroke-width="7" fill="none" stroke-linecap="round"/>
      <circle cx="22" cy="12" r="2" fill="#ffd97a"/><circle cx="32" cy="12" r="2" fill="#ffd97a"/>
    </g>`;
  }
  return `<g transform="translate(128 288)">
    <ellipse cx="66" cy="34" rx="56" ry="22" fill="#3d3a4e"/>
    <circle cx="18" cy="18" r="17" fill="#3d3a4e"/>
    <path d="M8 5 l4 -11 7 9 M26 5 l4 -11 7 9" fill="#3d3a4e"/>
    <path d="M118 30 q20 -6 16 14" stroke="#3d3a4e" stroke-width="7" fill="none" stroke-linecap="round"/>
    <circle cx="12" cy="18" r="2.2" fill="#ffd97a"/><circle cx="23" cy="18" r="2.2" fill="#ffd97a"/>
    <path d="M14 26 q4 3 8 0" stroke="#c9b896" stroke-width="1.6" fill="none"/>
  </g>`;
}

function maraFigure() {
  // Mara, the keeper: hooded cloak, lamp-warm rim light, silhouette-first.
  return `<g>
    <path d="M764 252 C740 258 728 286 726 330 L716 470 Q712 520 724 566 L806 566 Q820 520 814 470 L806 330 C804 286 790 258 764 252 Z" fill="#2e4a4a"/>
    <path d="M764 252 C742 258 732 284 730 322 L724 470 Q722 516 730 566 L752 566 L758 470 L760 330 C762 290 766 268 764 252 Z" fill="#3c5f5c"/>
    <circle cx="764" cy="272" r="26" fill="#2e4a4a"/>
    <path d="M740 276 Q742 246 764 242 Q788 246 788 276 Q780 258 764 256 Q748 258 740 276 Z" fill="#243838"/>
    <ellipse cx="764" cy="276" rx="13" ry="15" fill="#d9a06a"/>
    <circle cx="758" cy="274" r="1.8" fill="#1a1405"/><circle cx="770" cy="274" r="1.8" fill="#1a1405"/>
    <path d="M758 286 q6 4 12 0" stroke="#7a4a28" stroke-width="1.6" fill="none"/>
    <path d="M742 300 q22 10 44 0" stroke="#f5b942" stroke-width="2" fill="none" opacity=".5"/>
    <path d="M726 340 q-14 40 -8 84" stroke="#2e4a4a" stroke-width="12" fill="none" stroke-linecap="round"/>
    <path d="M804 340 q14 40 8 84" stroke="#2e4a4a" stroke-width="12" fill="none" stroke-linecap="round"/>
    <ellipse cx="722" cy="428" rx="9" ry="11" fill="#d9a06a"/>
    <ellipse cx="808" cy="428" rx="9" ry="11" fill="#d9a06a"/>
    <path d="M716 566 h118" stroke="#1d2f2f" stroke-width="6" stroke-linecap="round"/>
  </g>`;
}

function lampFigure(state) {
  const flame = state.lampLit
    ? '<ellipse cx="560" cy="352" rx="10" ry="18" fill="#ffdf8a"/>'
      + '<ellipse cx="560" cy="358" rx="5" ry="10" fill="#fff3c4"/>'
      + '<circle cx="560" cy="360" r="46" fill="#ffd97a" opacity=".22"/>'
    : (state.lampOiled
      ? '<ellipse cx="560" cy="356" rx="6" ry="10" fill="#3a3f55"/>'
      : '');
  return `<g>
    <ellipse cx="560" cy="470" rx="66" ry="10" fill="#000" opacity=".35"/>
    <rect x="496" y="452" width="128" height="18" rx="4" fill="#5a4023" stroke="#33230f" stroke-width="2"/>
    <path d="M512 452 L512 402 L608 402 L608 452 Z" fill="#6b4c2a" stroke="#33230f" stroke-width="2"/>
    <ellipse cx="560" cy="402" rx="52" ry="8" fill="#7d5c33"/>
    <path d="M532 402 h56 l-6 -34 a22 22 0 0 0 -44 0 z" fill="#c98f2e" stroke="#8a6420" stroke-width="2"/>
    <path d="M548 372 h24 l-4 -22 h-16 z" fill="#e8c268"/>
    <path d="M552 350 h16 v-8 h-16 z" fill="#8a6420"/>
    ${flame}
    <path d="M588 392 q26 -8 22 -30" stroke="#c98f2e" stroke-width="6" fill="none" stroke-linecap="round"/>
  </g>`;
}

function chestFigure(state) {
  const lid = state.chestOpen
    ? '<g transform="translate(880 452) rotate(-58 0 0)"><rect x="0" y="-34" width="188" height="34" rx="8" fill="#6b4c2a" stroke="#33230f" stroke-width="2"/><rect x="84" y="-34" width="20" height="34" fill="#c98f2e" opacity=".8"/></g>'
    : '<path d="M880 452 a94 18 0 0 1 188 0 v14 h-188 z" fill="#7d5c33" stroke="#33230f" stroke-width="2"/>';
  const lens = state.chestOpen && !state.lensTaken
    ? '<circle cx="974" cy="486" r="20" fill="rgba(180,220,255,.35)" stroke="#bfe3ff" stroke-width="3"/>'
      + '<path d="M964 478 a14 14 0 0 1 10 -5" stroke="#eaf6ff" stroke-width="2.5" fill="none"/>'
    : '';
  return `<g>
    <ellipse cx="974" cy="580" rx="104" ry="10" fill="#000" opacity=".35"/>
    ${lid}
    <rect x="880" y="466" width="188" height="112" rx="8" fill="#6b4c2a" stroke="#33230f" stroke-width="2"/>
    <rect x="880" y="500" width="188" height="10" fill="#5a4023"/>
    <rect x="902" y="466" width="14" height="112" fill="#c98f2e" opacity=".75"/>
    <rect x="1032" y="466" width="14" height="112" fill="#c98f2e" opacity=".75"/>
    <rect x="960" y="478" width="28" height="34" rx="5" fill="${state.chestOpen ? '#8a6420' : '#c98f2e'}" stroke="#5a4023" stroke-width="2"/>
    <circle cx="974" cy="496" r="5" fill="#33230f"/>
    ${lens}
  </g>`;
}

function keyFigure(taken) {
  if (taken) return '';
  return `<g transform="translate(448 176)">
    <circle cx="6" cy="6" r="3" fill="#8a6420"/>
    <circle cx="6" cy="18" r="11" fill="none" stroke="#f5b942" stroke-width="4"/>
    <path d="M6 29 L6 62 M6 50 l10 0 M6 58 l8 0" stroke="#f5b942" stroke-width="4" stroke-linecap="round"/>
  </g>`;
}

function oilCanFigure(taken) {
  if (taken) return '';
  return `<g transform="translate(300 168)">
    <rect x="0" y="22" width="58" height="56" rx="6" fill="#c98f2e" stroke="#8a6420" stroke-width="2"/>
    <path d="M58 30 L86 10" stroke="#c98f2e" stroke-width="7" stroke-linecap="round"/>
    <rect x="16" y="8" width="26" height="16" rx="3" fill="#8a6420"/>
    <rect x="0" y="52" width="58" height="8" fill="#8a6420" opacity=".6"/>
  </g>`;
}

function shelfAndHook() {
  return `<g>
    <rect x="286" y="252" width="180" height="12" rx="3" fill="#5a4023" stroke="#33230f" stroke-width="2"/>
    <path d="M452 150 q10 -12 20 0" stroke="#8a6420" stroke-width="3" fill="none"/>
    <circle cx="462" cy="146" r="4" fill="#8a6420"/>
  </g>`;
}

/** Paint the whole scene as one SVG string for the given game state. */
export function paintScene(state) {
  return `<defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#1b2040"/><stop offset=".55" stop-color="#4a3a63"/>
      <stop offset=".82" stop-color="#a85f4e"/><stop offset="1" stop-color="#e08a5a"/>
    </linearGradient>
    <linearGradient id="sea" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#3c466e"/><stop offset="1" stop-color="#1a2138"/>
    </linearGradient>
    <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#4a3823"/><stop offset="1" stop-color="#332412"/>
    </linearGradient>
  </defs>
  <rect x="0" y="0" width="1280" height="400" fill="url(#sky)"/>
  ${stars()}
  <path d="M112 44 a26 26 0 1 0 18 44 a20 20 0 1 1 -18 -44 Z" fill="#f3e9d2" opacity=".9"/>
  <rect x="0" y="380" width="1280" height="92" fill="url(#sea)"/>
  <g stroke="#5a6a9a" stroke-width="2" opacity=".5" fill="none">
    <path d="M0 404 q60 -8 120 0 t120 0 t120 0 t120 0 t120 0 t120 0 t120 0 t120 0 t120 0 t120 0 t120 0"/>
    <path d="M0 436 q80 -8 160 0 t160 0 t160 0 t160 0 t160 0 t160 0 t160 0 t160 0"/>
  </g>
  ${ships()}
  ${lighthouse(state.lampLit)}
  <path d="M0 470 L1280 470 L1280 640 L0 640 Z" fill="#2c2114"/>
  <g stroke="#1d150a" stroke-width="2" opacity=".7">
    <path d="M0 510 h1280 M0 556 h1280 M0 602 h1280"/>
    <path d="M160 470 v170 M340 470 v170 M520 470 v170 M700 470 v170 M880 470 v170 M1060 470 v170 M1220 470 v170"/>
  </g>
  <rect x="0" y="0" width="470" height="470" fill="url(#wall)" opacity=".94"/>
  <g stroke="#241a10" stroke-width="2" opacity=".55">
    <path d="M0 80 h470 M0 170 h470 M0 260 h470 M0 350 h470 M0 440 h470"/>
    <path d="M90 0 v470 M200 0 v470 M310 0 v470 M420 0 v470"/>
  </g>
  ${windowPane()}
  ${shelfAndHook()}
  ${oilCanFigure(state.oilTaken)}
  ${keyFigure(state.keyTaken)}
  ${lampFigure(state)}
  ${maraFigure()}
  ${chestFigure(state)}
  ${catFigure(state.chestOpen)}
  <rect x="0" y="0" width="1280" height="640" fill="none" stroke="#000" stroke-width="4" opacity=".25"/>`;
}
