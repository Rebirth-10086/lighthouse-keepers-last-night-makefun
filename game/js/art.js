// art.js — every picture in the game is drawn here in code: layered SVG
// scenes, silhouette characters, and inventory icons. No image files, no
// network. Each room painter returns one SVG string for the #bg layer;
// the engine layers hotspots, actors and the foreground occluder on top.
//
// Palette discipline: deep indigo dusk everywhere, warm amber reserved for
// lit things (lamps, windows, the beam) so progress is visible at a glance.

export const W = 1280;
export const H = 720;

// --- small SVG helpers -------------------------------------------------------

function stars(seed, count, maxY = 300) {
  let s = '';
  let x = seed;
  const rnd = () => {
    x = (x * 16807) % 2147483647;
    return x / 2147483647;
  };
  for (let i = 0; i < count; i++) {
    const sx = Math.floor(rnd() * 1240) + 20;
    const sy = Math.floor(rnd() * maxY) + 12;
    const r = (rnd() * 1.4 + 0.6).toFixed(1);
    const o = (rnd() * 0.5 + 0.35).toFixed(2);
    s += `<circle cx="${sx}" cy="${sy}" r="${r}" fill="#dfe6ff" opacity="${o}"/>`;
  }
  return s;
}

function waves(y, color, opacity, x0 = 30, x1 = 1280) {
  let w = '';
  for (let x = x0; x < x1; x += 90) {
    const yy = y + ((x * 37) % 14) - 7;
    w += `<path d="M ${x} ${yy} q 22 -7 45 0" stroke="${color}" stroke-width="2" fill="none" opacity="${opacity}"/>`;
  }
  return w;
}

// The mail ship Meridian, seen from the shore. `near` (0..3) is the storm
// level: the ship draws visibly closer and its lights grow as the night goes on.
function ship(x, y, scale, near) {
  const glow = near >= 2 ? '#ffd27a' : '#c9a86a';
  return `<g transform="translate(${x} ${y}) scale(${scale})">
    <path d="M -70 0 L 70 0 L 52 22 L -52 22 Z" fill="#0d1226"/>
    <rect x="-46" y="-26" width="92" height="26" fill="#131a33"/>
    <rect x="-10" y="-44" width="8" height="20" fill="#131a33"/>
    <rect x="26" y="-38" width="6" height="14" fill="#131a33"/>
    <circle cx="-30" cy="-13" r="3" fill="${glow}"/>
    <circle cx="0" cy="-13" r="3" fill="${glow}"/>
    <circle cx="30" cy="-13" r="3" fill="${glow}"/>
    <path d="M -70 0 L 70 0" stroke="#2a355e" stroke-width="2"/>
  </g>`;
}

// --- characters --------------------------------------------------------------
// Both characters are dark silhouettes against the lighter dusk, readable by
// shape alone: Elias tall, long coat, keeper's cap, hand lantern; Wren
// smaller, shawl, hair bun, sketchbook under her arm.

export function eliasRig(lit) {
  const glow = lit
    ? `<circle cx="26" cy="86" r="26" fill="#f2a541" opacity="0.28" class="lamp-glow"/>
       <circle cx="26" cy="86" r="10" fill="#ffd27a" class="lamp-glow"/>`
    : `<circle cx="26" cy="86" r="7" fill="#3a3f55"/>`;
  // The rig's origin is at the character's FEET (local y runs -4..120), so
  // the group is shifted up by its own height: translate(x, y) in the
  // engine then puts the feet exactly on the clicked ground point.
  return `<g class="actor-elias"><g transform="translate(0 -120)">
    <g class="bob">
      <g class="legs">
        <rect class="leg-a" x="-7" y="86" width="7" height="34" rx="3" fill="#12162b"/>
        <rect class="leg-b" x="1" y="86" width="7" height="34" rx="3" fill="#0d1122"/>
      </g>
      <path d="M -16 22 L 16 22 L 20 88 L -20 88 Z" fill="#1a2142"/>
      <path d="M -16 22 L 16 22 L 14 52 L -14 52 Z" fill="#232c52"/>
      <rect x="-20" y="50" width="40" height="5" fill="#f2a541" opacity="0.85"/>
      <circle cx="0" cy="8" r="13" fill="#e8c9a0"/>
      <path d="M -13 4 a 13 13 0 0 1 26 0 L 13 -2 L -13 -2 Z" fill="#232c52"/>
      <rect x="-15" y="-4" width="30" height="6" rx="3" fill="#141a33"/>
      <path d="M -7 16 q 7 6 14 0 l -2 8 q -5 4 -10 0 Z" fill="#d8d2c2"/>
      <rect x="14" y="30" width="16" height="5" rx="2" fill="#1a2142" transform="rotate(18 14 30)"/>
      ${glow}
      <rect x="18" y="76" width="16" height="18" rx="3" fill="none" stroke="#2a355e" stroke-width="2"/>
    </g>
  </g></g>`;
}

export function wrenRig() {
  return `<g class="actor-wren"><g transform="translate(0 -100)">
    <g class="bob">
      <g class="legs">
        <rect x="-6" y="72" width="6" height="28" rx="3" fill="#2a1f2e"/>
        <rect x="1" y="72" width="6" height="28" rx="3" fill="#221a26"/>
      </g>
      <path d="M -13 20 L 13 20 L 16 74 L -16 74 Z" fill="#5a2e35"/>
      <path d="M -13 20 L 13 20 L 12 44 L -12 44 Z" fill="#7a3b40"/>
      <circle cx="0" cy="8" r="11" fill="#e8c9a0"/>
      <circle cx="-9" cy="-4" r="6" fill="#4a2c22"/>
      <circle cx="9" cy="-4" r="6" fill="#4a2c22"/>
      <path d="M -11 2 a 11 11 0 0 1 22 0 L 11 -4 L -11 -4 Z" fill="#4a2c22"/>
      <rect x="-16" y="30" width="10" height="16" rx="2" fill="#c9a86a" transform="rotate(-8 -16 30)"/>
    </g>
  </g></g>`;
}

// --- inventory icons (34x34 viewBox) ----------------------------------------

export function itemIcon(id) {
  const icons = {
    lantern: `<rect x="11" y="4" width="12" height="4" rx="2" fill="#c9a86a"/><rect x="9" y="8" width="16" height="20" rx="3" fill="none" stroke="#c9a86a" stroke-width="2"/><circle cx="17" cy="18" r="5" fill="#ffd27a"/>`,
    key: `<circle cx="12" cy="17" r="6" fill="none" stroke="#c9a86a" stroke-width="2.5"/><path d="M 18 17 L 30 17 M 26 17 L 26 22 M 30 17 L 30 21" stroke="#c9a86a" stroke-width="2.5" fill="none"/>`,
    matches: `<rect x="6" y="10" width="22" height="14" rx="2" fill="#7a3b40"/><rect x="6" y="10" width="7" height="14" fill="#5a2e35"/><circle cx="24" cy="14" r="2" fill="#ffd27a"/><circle cx="24" cy="20" r="2" fill="#ffd27a"/>`,
    sketchbook: `<rect x="7" y="5" width="20" height="24" rx="2" fill="#c9a86a"/><rect x="10" y="5" width="14" height="24" fill="#e8e2d2"/><path d="M 13 12 L 21 12 M 13 17 L 21 17 M 13 22 L 18 22" stroke="#5a4632" stroke-width="1.6"/>`,
    shears: `<circle cx="11" cy="11" r="4" fill="none" stroke="#c9ccd8" stroke-width="2"/><circle cx="23" cy="11" r="4" fill="none" stroke="#c9ccd8" stroke-width="2"/><path d="M 13 14 L 24 28 M 21 14 L 10 28" stroke="#c9ccd8" stroke-width="2"/>`,
    oil: `<path d="M 12 10 L 22 10 L 24 26 Q 24 29 21 29 L 13 29 Q 10 29 10 26 Z" fill="#8a6a3a"/><path d="M 17 10 L 17 5 L 22 5" stroke="#8a6a3a" stroke-width="2.5" fill="none"/><circle cx="17" cy="19" r="3" fill="#ffd27a"/>`,
    wrench: `<path d="M 22 5 a 6 6 0 1 0 4 8 L 14 25 a 3 3 0 0 1 -4 -4 L 22 9 Z" fill="#c9ccd8"/>`,
  };
  return `<svg viewBox="0 0 34 34" xmlns="http://www.w3.org/2000/svg">${icons[id] || ''}</svg>`;
}

// --- hotspot shape helper ----------------------------------------------------
// Rooms declare hotspots as { shape: ['rect', x, y, w, h] } etc. This turns
// one into its invisible-but-highlightable SVG element plus its label.

export function hotspotShape(h) {
  const [kind, ...p] = h.shape;
  const label = `<text class="hotspot-label" x="${h.labelX ?? h.x}" y="${h.labelY ?? h.y - 14}">${h.label}</text>`;
  if (kind === 'rect') {
    const [x, y, w, hh] = p;
    return `<rect class="hotspot" data-hs="${h.id}" x="${x}" y="${y}" width="${w}" height="${hh}" rx="10"/>${label}`;
  }
  if (kind === 'ellipse') {
    const [cx, cy, rx, ry] = p;
    return `<ellipse class="hotspot" data-hs="${h.id}" cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"/>${label}`;
  }
  const [d] = p;
  return `<path class="hotspot" data-hs="${h.id}" d="${d}"/>${label}`;
}

// --- room painters -----------------------------------------------------------
// Each returns { bg, fg }: the background layers and the foreground occluder
// strip drawn over the actors. `state` lets a room show its solved state
// (the lamp lit, the gear fixed, the cellar lit).

export function paintRoom(id, state) {
  if (id === 'dock') return paintDock(state);
  if (id === 'cottage') return paintCottage(state);
  if (id === 'cellar') return paintCellar(state);
  return paintLamp(state);
}

function paintDock(state) {
  const f = state.flags;
  const shipX = 880 - state.storm * 170;
  const lampGlow = f.lampLit
    ? `<g opacity="0.9"><circle cx="1150" cy="128" r="70" fill="#f2a541" opacity="0.35" class="lamp-glow"/>
       <g><animateTransform attributeName="transform" type="rotate" from="-18 1150 128" to="18 1150 128" dur="9s" repeatCount="indefinite" values="-18 1150 128; 18 1150 128; -18 1150 128" keyTimes="0; 0.5; 1"/>
       <polygon points="1150,128 300,60 300,210" fill="#ffd27a" opacity="0.3"/></g></g>`
    : `<circle cx="1150" cy="128" r="30" fill="#8fa3d9" opacity="0.10"/><circle cx="1150" cy="128" r="14" fill="#2a355e"/>`;
  const lampLight = f.lampLit ? '#ffd27a' : '#3a3f55';
  return {
    bg: `<defs>
      <linearGradient id="skyDock" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#0b0f22"/><stop offset="55%" stop-color="#1b2340"/>
        <stop offset="82%" stop-color="#4a3a52"/><stop offset="100%" stop-color="#8a5a44"/>
      </linearGradient>
      <linearGradient id="seaDock" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#2a355e"/><stop offset="100%" stop-color="#141a33"/>
      </linearGradient>
    </defs>
    <rect x="0" y="0" width="1280" height="410" fill="url(#skyDock)"/>
    ${stars(7, 60)}
    <circle cx="838" cy="74" r="34" fill="#e8e2d2" opacity="0.14"/>
    <circle cx="838" cy="74" r="26" fill="#e8e2d2" opacity="0.9"/>
    <rect x="0" y="380" width="1280" height="100" fill="url(#seaDock)"/>
    ${waves(400, '#5a6a9a', 0.5)}${waves(440, '#3a4a7a', 0.6)}${waves(466, '#2a355e', 0.8)}
    ${ship(shipX, 384, 1, state.storm)}
    <path d="M 0 480 L 1280 470 L 1280 720 L 0 720 Z" fill="#2c3350"/>
    <path d="M 0 480 L 1280 470 L 1280 500 L 0 512 Z" fill="#363e60"/>
    <path d="M 180 700 L 240 480 L 420 470 L 520 700 Z" fill="#46507a" opacity="0.8"/>
    <ellipse cx="330" cy="640" rx="14" ry="5" fill="#4a516e"/><ellipse cx="420" cy="600" rx="12" ry="4" fill="#4a516e"/>
    <ellipse cx="700" cy="660" rx="16" ry="5" fill="#4a516e"/><ellipse cx="900" cy="620" rx="12" ry="4" fill="#4a516e"/>
    <g>
      <rect x="70" y="380" width="200" height="180" fill="#1a2142"/>
      <polygon points="60,384 280,384 170,330" fill="#141a33"/>
      <rect x="150" y="450" width="44" height="110" fill="#2a2118"/>
      <rect x="158" y="458" width="28" height="94" fill="#3a2c1e"/>
      <rect x="96" y="420" width="52" height="52" fill="#f2a541" opacity="0.85"/>
      <path d="M 96 446 L 148 446 M 122 420 L 122 472" stroke="#8a5a2a" stroke-width="4"/>
      <rect x="212" y="420" width="40" height="40" fill="#f2a541" opacity="0.45"/>
    </g>
    <g>
      <path d="M 330 560 L 450 560 L 430 600 L 350 600 Z" fill="#4a3220"/>
      <path d="M 340 560 Q 390 520 440 560" fill="none" stroke="#2a2118" stroke-width="5"/>
      <rect x="382" y="540" width="16" height="14" fill="#3a2c1e"/>
    </g>
    <g>
      <rect x="632" y="440" width="10" height="120" fill="#3a2c1e"/>
      <rect x="650" y="440" width="10" height="120" fill="#3a2c1e"/>
      <rect x="590" y="420" width="120" height="66" rx="4" fill="#4a3a28"/>
      <rect x="598" y="428" width="104" height="50" fill="#e8e2d2"/>
      <text x="650" y="448" font-family="Georgia, serif" font-size="13" fill="#3a2c1e" text-anchor="middle">MERIDIAN</text>
      <text x="650" y="466" font-family="Georgia, serif" font-size="11" fill="#5a4632" text-anchor="middle">DAWN SAILING</text>
    </g>
    <g>
      <rect x="296" y="500" width="8" height="70" fill="#3a2c1e"/>
      <circle cx="300" cy="496" r="4" fill="#c9a86a"/>
      <rect x="292" y="508" width="16" height="22" rx="3" fill="none" stroke="#c9a86a" stroke-width="2"/>
    </g>
    <g>
      <path d="M 1040 560 L 1100 560 L 1120 300 L 1180 300 L 1200 560 Z" fill="#39406a"/>
      <path d="M 1100 560 L 1120 300 L 1131 300 L 1113 560 Z" fill="#4a5484" opacity="0.55"/>
      <path d="M 1120 300 L 1180 300 L 1180 180 L 1120 180 Z" fill="#2c3560"/>
      <rect x="1110" y="160" width="80" height="24" fill="#1a2142"/>
      <rect x="1128" y="96" width="44" height="66" rx="6" fill="#141a33"/>
      <rect x="1132" y="100" width="36" height="58" fill="${lampLight}"/>
      <polygon points="1120,96 1180,96 1168,74 1132,74" fill="#1a2142"/>
      ${lampGlow}
      <rect x="1096" y="556" width="108" height="10" fill="#1a2142"/>
    </g>`,
    fg: `<path d="M 0 700 Q 200 660 420 690 T 900 685 T 1280 695 L 1280 720 L 0 720 Z" fill="#0b0f22"/>
    <path d="M 40 720 L 120 660 L 210 720 Z" fill="#0d1122"/>
    <path d="M 1060 720 L 1140 655 L 1240 720 Z" fill="#0d1122"/>`,
  };
}

function paintCottage(state) {
  const f = state.flags;
  const beam = f.lampLit
    ? `<polygon points="1180,300 1000,240 1000,330" fill="#ffd27a" opacity="0.3" class="lamp-glow"/>` : '';
  return {
    bg: `<defs>
      <linearGradient id="wallCot" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#3a2c1e"/><stop offset="100%" stop-color="#241a12"/>
      </linearGradient>
      <radialGradient id="fireGlow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#f2a541" stop-opacity="0.5"/>
        <stop offset="100%" stop-color="#f2a541" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect x="0" y="0" width="1280" height="560" fill="url(#wallCot)"/>
    <rect x="0" y="560" width="1280" height="160" fill="#2a2118"/>
    <path d="M 0 590 L 1280 585 M 0 625 L 1280 620 M 0 660 L 1280 655 M 0 695 L 1280 690" stroke="#1d150e" stroke-width="3"/>
    <g>
      <rect x="60" y="280" width="240" height="280" fill="#4a3a28"/>
      <rect x="90" y="330" width="180" height="230" fill="#14100c"/>
      <ellipse cx="180" cy="520" rx="60" ry="44" fill="url(#fireGlow)" class="lamp-glow"/>
      <path d="M 140 540 Q 160 470 180 520 Q 200 460 220 540 Z" fill="#f2a541" class="lamp-glow"/>
      <path d="M 160 540 Q 172 490 180 530 Q 190 495 200 540 Z" fill="#ffd27a" class="lamp-glow"/>
      <rect x="46" y="300" width="268" height="22" fill="#5a4632"/>
      <rect x="150" y="272" width="60" height="28" rx="3" fill="#7a3b40"/>
      <rect x="156" y="276" width="48" height="8" fill="#ffd27a" opacity="0.8"/>
    </g>
    <g>
      <rect x="420" y="200" width="110" height="90" rx="4" fill="#5a4632"/>
      <rect x="430" y="210" width="90" height="70" fill="#1b2340"/>
      <path d="M 462 280 L 468 280 L 472 230 L 478 230 L 484 280 Z" fill="#2e3450"/>
      <rect x="466" y="216" width="14" height="14" fill="#f2a541" opacity="0.9"/>
      <path d="M 430 262 L 520 262 L 520 280 L 430 280 Z" fill="#2a355e"/>
    </g>
    <g>
      <rect x="700" y="300" width="180" height="12" rx="3" fill="#5a4632"/>
      <circle cx="730" cy="282" r="14" fill="#6a4a2a"/>
      <rect x="766" y="262" width="22" height="38" fill="#4a3a28"/>
      <circle cx="820" cy="284" r="12" fill="#7a5a34"/>
      <rect x="846" y="268" width="18" height="32" fill="#5a4632"/>
    </g>
    <g>
      <rect x="980" y="170" width="230" height="250" fill="#141a33"/>
      <rect x="990" y="180" width="210" height="230" fill="#1b2340"/>
      <circle cx="1130" cy="215" r="16" fill="#e8e2d2" opacity="0.85"/>
      <rect x="990" y="330" width="210" height="80" fill="#2a355e"/>
      ${waves(352, '#5a6a9a', 0.6, 990, 1200)}${waves(385, '#3a4a7a', 0.7, 990, 1200)}
      ${ship(1060, 356, 0.55, state.storm)}
      <path d="M 1095 180 L 1095 410 M 990 290 L 1200 290" stroke="#0d1122" stroke-width="8"/>
      ${beam}
    </g>
    <g>
      <rect x="540" y="470" width="260" height="16" rx="4" fill="#5a4632"/>
      <rect x="560" y="486" width="14" height="110" fill="#3a2c1e"/>
      <rect x="766" y="486" width="14" height="110" fill="#3a2c1e"/>
      <rect x="640" y="440" width="52" height="32" rx="3" fill="#c9a86a" transform="rotate(-4 666 456)"/>
      <rect x="646" y="444" width="40" height="24" fill="#e8e2d2" transform="rotate(-4 666 456)"/>
      <rect x="720" y="448" width="10" height="24" rx="2" fill="#e8e2d2"/>
      <ellipse cx="725" cy="446" rx="4" ry="7" fill="#ffd27a" class="lamp-glow"/>
    </g>
    <ellipse cx="670" cy="640" rx="180" ry="26" fill="#5a2e35" opacity="0.8"/>
    <ellipse cx="670" cy="640" rx="140" ry="18" fill="#7a3b40" opacity="0.8"/>
    <g>
      <rect x="890" y="470" width="130" height="14" rx="4" fill="#5a4632"/>
      <rect x="900" y="484" width="12" height="100" fill="#3a2c1e"/>
      <rect x="998" y="484" width="12" height="100" fill="#3a2c1e"/>
      <path d="M 920 470 L 955 452 L 990 470 L 1025 452 L 1050 470 Z" fill="#e8e2d2"/>
      <path d="M 955 452 L 955 470 M 990 470 L 990 452" stroke="#8a7a5a" stroke-width="1.5"/>
    </g>
    <g>
      <rect x="800" y="636" width="110" height="34" rx="4" fill="#3a2c1e"/>
      <rect x="800" y="636" width="110" height="6" fill="#5a4632"/>
      <circle cx="855" cy="652" r="8" fill="none" stroke="#c9a86a" stroke-width="3"/>
    </g>
    <g>
      <rect x="20" y="360" width="90" height="200" fill="#2a2118"/>
      <rect x="30" y="372" width="70" height="188" fill="#3a2c1e"/>
      <circle cx="92" cy="470" r="5" fill="#c9a86a"/>
    </g>`,
    fg: `<rect x="0" y="690" width="1280" height="30" fill="#0b0f22" opacity="0.85"/>`,
  };
}

function paintCellar(state) {
  const f = state.flags;
  if (!f.lanternLit) {
    return {
      bg: `<rect x="0" y="0" width="1280" height="720" fill="#05070f"/>
      <rect x="0" y="0" width="1280" height="720" fill="#0b0f22" opacity="0.55"/>
      <g opacity="0.35">
        <rect x="100" y="300" width="300" height="260" fill="#141a33"/>
        <ellipse cx="640" cy="480" rx="110" ry="90" fill="#141a33"/>
        <rect x="950" y="420" width="180" height="140" fill="#141a33"/>
      </g>
      <polygon points="1150,120 1280,120 1280,300 1150,300" fill="#1b2340" opacity="0.5"/>
      <rect x="1180" y="180" width="60" height="120" fill="#f2a541" opacity="0.06"/>`,
      fg: `<rect x="0" y="690" width="1280" height="30" fill="#05070f"/>`,
    };
  }
  return {
    bg: `<defs>
      <radialGradient id="cellarGlow" cx="50%" cy="55%" r="65%">
        <stop offset="0%" stop-color="#f2a541" stop-opacity="0.28"/>
        <stop offset="100%" stop-color="#f2a541" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect x="0" y="0" width="1280" height="720" fill="#171208"/>
    <rect x="0" y="0" width="1280" height="720" fill="url(#cellarGlow)"/>
    <rect x="0" y="560" width="1280" height="160" fill="#241a12"/>
    <g>
      <rect x="100" y="280" width="320" height="18" fill="#3a2c1e"/>
      <rect x="100" y="400" width="320" height="18" fill="#3a2c1e"/>
      <rect x="110" y="240" width="14" height="320" fill="#2a2118"/>
      <rect x="396" y="240" width="14" height="320" fill="#2a2118"/>
      <circle cx="150" cy="258" r="16" fill="#5a4632"/><circle cx="210" cy="258" r="14" fill="#4a3a28"/>
      <circle cx="270" cy="258" r="16" fill="#6a4a2a"/><circle cx="330" cy="258" r="13" fill="#5a4632"/>
      <rect x="140" y="360" width="30" height="40" fill="#5a4632"/><rect x="200" y="360" width="30" height="40" fill="#4a3a28"/>
      <rect x="260" y="360" width="30" height="40" fill="#6a4a2a"/><rect x="320" y="360" width="30" height="40" fill="#5a4632"/>
      <rect x="150" y="470" width="200" height="90" rx="4" fill="#3a2c1e"/>
      <circle cx="250" cy="500" r="24" fill="#4a3a28"/>
    </g>
    <g>
      <ellipse cx="640" cy="560" rx="120" ry="26" fill="#0d0a06"/>
      <path d="M 540 420 L 740 420 L 720 560 L 560 560 Z" fill="#5a3a22"/>
      <path d="M 540 420 L 740 420 L 734 452 L 546 452 Z" fill="#6a4a2a"/>
      <path d="M 540 480 L 740 480 L 736 500 L 544 500 Z" fill="#4a2e1a"/>
      <ellipse cx="640" cy="420" rx="100" ry="16" fill="#7a5a34"/>
      <ellipse cx="640" cy="420" rx="70" ry="10" fill="#3a2c1e"/>
      <rect x="700" y="440" width="60" height="14" rx="4" fill="#c9a86a" transform="rotate(-12 700 440)"/>
      <circle cx="760" cy="428" r="8" fill="#8a6a3a"/>
    </g>
    <g>
      <rect x="950" y="470" width="170" height="90" rx="8" fill="#7a2e2e"/>
      <rect x="950" y="470" width="170" height="22" rx="8" fill="#8a3b3b"/>
      <rect x="1010" y="440" width="50" height="34" rx="4" fill="#5a2e2e"/>
      <circle cx="1035" cy="432" r="10" fill="none" stroke="#c9a86a" stroke-width="3"/>
      <rect x="980" y="500" width="40" height="10" rx="3" fill="#c9ccd8"/>
      <rect x="1060" y="520" width="30" height="10" rx="3" fill="#c9ccd8" transform="rotate(30 1060 520)"/>
    </g>
    <g>
      <rect x="1140" y="240" width="100" height="320" fill="#2a2118"/>
      <path d="M 1150 280 L 1230 280 M 1150 320 L 1230 320 M 1150 360 L 1230 360 M 1150 400 L 1230 400" stroke="#3a2c1e" stroke-width="8"/>
      <polygon points="1140,240 1240,240 1240,180 1150,180" fill="#f2a541" opacity="0.12"/>
    </g>`,
    fg: `<rect x="0" y="690" width="1280" height="30" fill="#0b0f22" opacity="0.85"/>`,
  };
}

function paintLamp(state) {
  const f = state.flags;
  const lit = f.lampLit;
  const gearBroken = !f.gearFixed;
  const beam = lit
    ? `<g><animateTransform attributeName="transform" type="rotate" from="0 640 330" to="360 640 330" dur="16s" repeatCount="indefinite"/>
       <polygon points="640,330 1280,180 1280,470" fill="#ffd27a" opacity="0.4"/>
       <polygon points="640,330 0,180 0,470" fill="#ffd27a" opacity="0.2"/></g>
       <circle cx="640" cy="330" r="150" fill="#f2a541" opacity="0.22" class="lamp-glow"/>`
    : '';
  const lensLight = lit ? '#ffd27a' : '#3a4a6a';
  const gearTransform = gearBroken ? 'rotate(-14 980 500)' : '';
  return {
    bg: `<defs>
      <linearGradient id="skyLamp" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#0b0f22"/><stop offset="100%" stop-color="#232c52"/>
      </linearGradient>
    </defs>
    <rect x="0" y="0" width="1280" height="720" fill="url(#skyLamp)"/>
    ${stars(21, 120)}
    <g>
      <path d="M 120 120 L 520 120 L 520 430 L 120 430 Z" fill="#141a33"/>
      <path d="M 120 120 L 520 120 L 520 430 L 120 430 Z" fill="#1b2340" opacity="0.6"/>
      <rect x="130" y="130" width="380" height="290" fill="#232c52"/>
      <rect x="130" y="330" width="380" height="90" fill="#2a355e"/>
      ${waves(352, '#5a6a9a', 0.6, 130, 510)}${waves(388, '#3a4a7a', 0.7, 130, 510)}
      ${ship(300, 356, 0.6, state.storm)}
      <path d="M 320 130 L 320 420 M 130 275 L 510 275" stroke="#0d1122" stroke-width="10"/>
    </g>
    <g>
      <path d="M 760 120 L 1160 120 L 1160 430 L 760 430 Z" fill="#141a33"/>
      <rect x="770" y="130" width="380" height="290" fill="#1b2340"/>
      <circle cx="1000" cy="190" r="20" fill="#e8e2d2" opacity="0.85"/>
      <rect x="770" y="330" width="380" height="90" fill="#2a355e"/>
      ${waves(352, '#5a6a9a', 0.5, 770, 1150)}${waves(388, '#3a4a7a', 0.6, 770, 1150)}
      <path d="M 960 130 L 960 420 M 770 275 L 1150 275" stroke="#0d1122" stroke-width="10"/>
    </g>
    ${beam}
    <g>
      <ellipse cx="640" cy="620" rx="150" ry="24" fill="#0d1122"/>
      <rect x="600" y="440" width="80" height="170" rx="8" fill="#3a2c1e"/>
      <rect x="580" y="420" width="120" height="26" rx="6" fill="#4a3a28"/>
      <circle cx="640" cy="330" r="118" fill="none" stroke="#8a6a3a" stroke-width="10"/>
      <circle cx="640" cy="330" r="96" fill="none" stroke="#c9a86a" stroke-width="3"/>
      <circle cx="640" cy="330" r="72" fill="none" stroke="#8a6a3a" stroke-width="3"/>
      <circle cx="640" cy="330" r="46" fill="${lensLight}" class="lamp-glow"/>
      <circle cx="640" cy="330" r="20" fill="${lit ? '#fff3c9' : '#2a355e'}"/>
      <path d="M 640 212 L 640 448 M 522 330 L 758 330" stroke="#8a6a3a" stroke-width="4"/>
    </g>
    <g transform="${gearTransform}">
      <circle cx="980" cy="500" r="52" fill="none" stroke="#c9a86a" stroke-width="14" stroke-dasharray="12 8"/>
      <circle cx="980" cy="500" r="18" fill="#8a6a3a"/>
      <circle cx="1050" cy="560" r="34" fill="none" stroke="#c9a86a" stroke-width="12" stroke-dasharray="10 7"/>
      <circle cx="1050" cy="560" r="12" fill="#8a6a3a"/>
      ${gearBroken ? `<path d="M 940 470 L 1020 530 M 1020 470 L 940 530" stroke="#e07856" stroke-width="6"/>` : ''}
    </g>
    <rect x="920" y="600" width="200" height="16" rx="4" fill="#3a2c1e"/>
    <g>
      <rect x="120" y="480" width="140" height="180" fill="#2a2118"/>
      <path d="M 135 520 L 245 520 M 135 560 L 245 560 M 135 600 L 245 600" stroke="#3a2c1e" stroke-width="10"/>
    </g>
    <path d="M 0 560 L 1280 560 L 1280 720 L 0 720 Z" fill="#1a1420"/>
    <path d="M 0 560 L 1280 560 L 1280 580 L 0 580 Z" fill="#2e2438"/>`,
    fg: `<rect x="0" y="690" width="1280" height="30" fill="#0b0f22" opacity="0.85"/>`,
  };
}
