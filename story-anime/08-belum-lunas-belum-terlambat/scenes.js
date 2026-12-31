// "Belum Lunas, Belum Terlambat" — one function per shot. S = { t, lt, u, d, g (colour), e (emissive), A (plates) }
import { canvas, W, H, TAU, rgba, mix, vgrad, airbrush, rng, hash, poly, path, cel, line, LWK } from './cel.js';
import { skylinePlate } from './bg.js';
import { speedLines, flare, lamp } from './fx.js';
import { BAY, RAN, IBR, AYAH, bayu, rani, phone, handHold, figure, figure2 } from './chars.js';
import { T, S0, q8, LINES, shotAt } from './story.js';

const f12 = t => Math.floor(t * 12 + 1e-6);
const f8 = t => Math.floor(t * 8 + 1e-6);
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const seg = (t, a, b) => clamp((t - a) / (b - a));
const eio = t => { t = clamp(t); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
const lerp = (a, b, t) => a + (b - a) * t;
const GREEN = '#105C43', CREAM = '#F8F4E3', ORANGE = '#F04E30';
const FCOL = '#ffc06a', SCOL = '#c8b0ff', KCOL = '#a0e0c4';   // Bayu amber, Rani lilac, Ibu Rani mint

// lip flaps while this speaker's line plays (8 fps), else undefined (keeps the expression's mouth)
const speaking = (t, who) => LINES.some(v => v.who === who && t >= v.t && t < v.t + v.d);
const lips = (t, who) => speaking(t, who) ? ['talk', 'closed', 'oh', 'talk'][f8(t) % 4] : undefined;
const blinkAt = (t, t0) => Math.floor(q8(t) * 8) === Math.floor(t0 * 8);

const [LC, LG] = canvas(W, H), [MC, MG] = canvas(W, H);
function celLayer(S, fn, o = {}) {
  LG.setTransform(1, 0, 0, 1, 0, 0); LG.clearRect(0, 0, W, H); LG.globalAlpha = 1; LG.globalCompositeOperation = 'source-over';
  fn(LG);
  S.g.drawImage(LC, 0, 0);
  if (o.occlude !== false) { MG.setTransform(1, 0, 0, 1, 0, 0); MG.globalCompositeOperation = 'source-over'; MG.clearRect(0, 0, W, H); MG.drawImage(LC, 0, 0); MG.globalCompositeOperation = 'source-in'; MG.fillStyle = '#000'; MG.fillRect(0, 0, W, H); MG.globalCompositeOperation = 'source-over'; S.e.drawImage(MC, 0, 0); }
}
function bands(c, lt, cols, speed = 1400, a = .28, dir = -1) {
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-atop';
  cols.forEach((col, k) => {
    const x = dir < 0 ? W + 300 - ((lt * speed + k * 640) % 2200) : -300 + ((lt * speed + k * 640) % 2200);
    const gr = c.createLinearGradient(x - 150, 0, x + 150, 0); gr.addColorStop(0, rgba(col, 0)); gr.addColorStop(.5, rgba(col, a)); gr.addColorStop(1, rgba(col, 0));
    c.fillStyle = gr; c.beginPath(); c.moveTo(x - 150, 0); c.lineTo(x + 150, 0); c.lineTo(x + 30, H); c.lineTo(x - 270, H); c.fill();
  });
  c.restore();
}
function bokeh(g, e, seed, n, cols, y0 = 0, y1 = H, r = [20, 70], a = .35, drift = 0) {
  const R = rng(seed);
  for (let i = 0; i < n; i++) { const x = (R() * (W + 200) - 100 + drift * (.5 + R())) % (W + 200), y = y0 + R() * (y1 - y0), rr = r[0] + R() * (r[1] - r[0]), col = cols[i % cols.length], aa = a * (.4 + R() * .6);
    airbrush(g, x, y, rr, rr, col, aa, .35); if (e) airbrush(e, x, y, rr, rr, col, aa * .7, .35); }
}
const label = (g, txt, x, y, col, size = 54, align = 'left') => { g.save(); g.font = `italic 800 ${size}px Kanit`; g.textAlign = align; g.lineJoin = 'round'; g.strokeStyle = '#0a0614'; g.lineWidth = 9; g.strokeText(txt, x, y); g.fillStyle = col; g.fillText(txt, x, y); g.restore(); };
// a peci on a head80 head (3/4 view, local coords)
const peci = c => { cel(c, [[6, 63], [40, 61], [44, 67], [26, 67], [20, 65], [8, 68]], { f: '#4a4652', l: '#222028', lw: 1.2 }); cel(c, poly([[-92, -34], [64, -38], [56, -92], [-84, -86]]), { f: '#1c1c26', s: '#0c0c12', so: [8, 6], h: '#50506a', ho: [-3, -3], l: '#06060a', lw: 2 }); };
const peciOnly = c => cel(c, poly([[-92, -34], [64, -38], [56, -92], [-84, -86]]), { f: '#1c1c26', s: '#0c0c12', so: [8, 6], h: '#50506a', ho: [-3, -3], l: '#06060a', lw: 2 });
// siapnikah.id phone header
function appHead(c, x, y, w, title, h = 0) {
  c.fillStyle = CREAM; c.fillRect(x, y, w, h); c.fillStyle = GREEN; c.fillRect(x, y, w, 64);
  c.fillStyle = ORANGE; c.beginPath(); c.arc(x + 34, y + 32, 11, 0, TAU); c.fill();
  c.fillStyle = '#ffffff'; c.font = '700 30px "Barlow SC"'; c.textAlign = 'left'; c.fillText('siapnikah.id', x + 56, y + 43);
  if (title) { c.fillStyle = GREEN; c.font = '700 38px "Barlow SC"'; c.textAlign = 'center'; c.fillText(title, x + w / 2, y + 130); }
}
const rp = n => 'Rp' + Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');

// ——— plates painted once ———
export function assets() {
  const A = {};
  A.sky = skylinePlate(3600, 620, 9, 'night');
  A.skyDusk = skylinePlate(3600, 700, 5, 'dawn');
  { const Hh = 3400, [c, g] = canvas(W, Hh), [ec, e] = canvas(W, Hh), R = rng(55);
    vgrad(g, 0, 0, W, Hh, [[0, '#0a0a34'], [.3, '#2a1a5a'], [.6, '#a04a7a'], [.8, '#ff9a6a'], [1, '#ffc88a']]); e.fillStyle = '#000'; e.fillRect(0, 0, W, Hh);
    for (let i = 0; i < 160; i++) { const y = R() * 1000; g.fillStyle = rgba('#ffffff', .15 + R() * .6 * (1 - y / 1000)); g.fillRect(R() * W, y, 2, 2); }
    for (let x = 0; x < W;) { const w = 50 + R() * 120, h = 200 + R() * 400; g.fillStyle = '#4a2a5a'; g.fillRect(x, Hh - h, w, h); x += w; }
    const block = (x0, w, top) => { g.fillStyle = '#3a2e5a'; g.fillRect(x0, top, w, Hh - top);
      for (let y = top + 60; y < Hh - 40; y += 190) for (let xx = x0 + 30; xx < x0 + w - 60; xx += 110) { const lit = R() < .5; g.fillStyle = lit ? '#ffd890' : '#4a3e6e'; g.fillRect(xx, y + 10, 60, 64); if (lit) { e.fillStyle = rgba('#ffd890', .5); e.fillRect(xx, y + 10, 60, 64); } } };
    block(40, 440, 1500); block(600, 440, 1100);
    A.apt = { c, e: ec, h: Hh };
  }
  return A;
}
const tall = (S, P, oy) => { S.g.drawImage(P.c, 0, -oy); S.e.drawImage(P.e, 0, -oy); };

// ——— on-screen texts (for readcheck) ———
let TX = [];
const tx = (id, text, x0, y0, w, h, pass) => TX.push({ id, text, x0, y0, x1: x0 + w, y1: y0 + h, ...(pass ? { pass: true } : {}) });

function nameCard(S, t0, t1, name, line2, line3, col, y = 300) {
  const { g, e, t } = S; if (t < t0 || t >= t1) return;
  const k = Math.floor((t - t0) * 12), slide = Math.min(1, k / 4), out = 1 - Math.min(1, Math.max(0, (t1 - t) * 12 / 3));
  const x = lerp(-W, 0, eio(slide)) - out * W;
  for (const [c, glow] of [[g, 0], [e, 1]]) {
    c.save(); c.translate(x, y);
    c.fillStyle = glow ? rgba(col, .35) : rgba('#0a0614', .82); c.beginPath(); c.moveTo(0, 0); c.lineTo(900, 0); c.lineTo(840, 230); c.lineTo(0, 230); c.fill();
    c.fillStyle = col; c.beginPath(); c.moveTo(0, 0); c.lineTo(36, 0); c.lineTo(36, 230); c.lineTo(0, 230); c.fill();
    if (!glow) {
      c.textAlign = 'left'; c.lineJoin = 'round'; c.font = 'italic 900 104px Kanit';
      const gr = c.createLinearGradient(0, 10, 0, 110); gr.addColorStop(0, '#ffffff'); gr.addColorStop(.48, mix(col, '#ffffff', .5)); gr.addColorStop(.52, col); gr.addColorStop(1, mix(col, '#000000', .3));
      c.strokeStyle = '#0a0614'; c.lineWidth = 12; c.strokeText(name, 70, 104); c.fillStyle = gr; c.fillText(name, 70, 104);
      c.font = '700 46px "Barlow SC"'; c.fillStyle = '#ffffff'; c.fillText(line2, 74, 162); c.font = '600 40px "Barlow SC"'; c.fillStyle = '#fff0a0'; c.fillText(line3, 74, 210);
    } else { c.font = 'italic 900 104px Kanit'; c.strokeStyle = rgba(col, .8); c.lineWidth = 10; c.strokeText(name, 70, 104); }
    c.restore();
  }
  if (slide >= 1 && out <= 0) tx('card' + name, name + ' ' + line2 + ' ' + line3, 0, y, 900, 230);
}
// two phones side by side, each with its own UI draw(c,x,y,w,h)
function twoPhones(S, uiF, uiS) {
  const { g, e } = S;
  vgrad(g, 0, 0, W, H, [[0, '#1a1236'], [1, '#3a1e46']]);
  bokeh(g, e, 44, 20, ['#ffd890', '#ff9ab0', '#8fdcff'], 0, H, [40, 120], .28);
  celLayer(S, c => {
    phone(c, null, 285, 980, 420, 800, -.05, CREAM, { draw: uiF }); handHold(c, BAY.night, 220, 1330, 2.4, -.3);
    phone(c, null, 795, 940, 420, 800, .05, CREAM, { draw: uiS }); handHold(c, RAN.night, 870, 1290, 2.4, .3);
  });
  e.fillStyle = rgba('#fff4d8', .07); e.fillRect(95, 600, 380, 760); e.fillRect(605, 560, 380, 760);
  label(g, 'BAYU', 285, 520, FCOL, 58, 'center'); label(g, 'RANI', 795, 480, SCOL, 58, 'center');
  tx('lbl', 'BAYU RANI', 100, 420, 880, 120);
}

// a warm family living room (arisan): framed photos, curtain, snack table
function livingRoom(g, e, lt) {
  vgrad(g, 0, 0, W, H, [[0, '#f4d2b0'], [.6, '#e4b48e'], [1, '#9a6a4e']]);
  for (const [x, y, w, h, col] of [[120, 220, 200, 150, '#b8d8c8'], [380, 180, 160, 210, '#f0c8a0'], [600, 240, 220, 140, '#c8c0e8']]) cel(g, poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]]), { f: col, s: mix(col, '#000000', .2), so: [-8, -8], l: '#5a3a22', lw: 6 });
  for (const x of [880]) cel(g, poly([[x, 100], [x + 120, 100], [x + 140, 900], [x - 10, 900]]), { f: '#c86a5a', s: '#9a4a3a', so: [10, 0], l: '#4a1a10', lw: 3 });
  lamp(g, e, 960, 120, 30, '#ffd890', .7);
  bokeh(g, e, 71, 10, ['#ffe0a0', '#ffb0a0'], 0, 900, [30, 80], .18, lt * 10);
}

function nightSky(g, e, seed, h = H) {
  vgrad(g, 0, 0, W, h, [[0, '#060824'], [.5, '#141a4a'], [1, '#2a2a5a']]);
  const R = rng(seed); for (let i = 0; i < 120; i++) { g.fillStyle = rgba('#ffffff', .2 + R() * .6); g.fillRect(R() * W, R() * h * .6, 2, 2); }
  const C = new Path2D(); C.arc(860, 260, 50, 0, TAU); C.arc(882, 246, 44, 0, TAU, true); g.fillStyle = '#fff6d0'; g.fill(C, 'evenodd'); airbrush(e, 860, 260, 120, 120, '#fff0c0', .35, .7);
}
let Aref = {};

// ——— film 08 helpers ———
// Bayu's office at an expedition company: shelves of parcels, a desk monitor
function parcel(g, x, y, w, h, col) {
  cel(g, poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]]), { f: col, s: mix(col, '#000000', .22), so: [-8, -6], h: mix(col, '#ffffff', .25), ho: [4, 4], l: '#3a2210', lw: 2.4 });
  g.fillStyle = rgba('#5a3a1a', .55); g.fillRect(x + w / 2 - 6, y, 12, h);
  g.fillStyle = '#f4f0e4'; g.fillRect(x + 12, y + 14, Math.min(60, w * .35), 26);
}
function office(g, e, lt, y0, hh, night) {
  vgrad(g, 0, y0, W, hh, night ? [[0, '#1a1838'], [.6, '#2a2448'], [1, '#141024']] : [[0, '#d8d4c4'], [.6, '#c4bca4'], [1, '#7a6a52']]);
  // metal racks with parcels
  for (const [x, w] of [[30, 470], [560, 490]]) {
    for (let r = 0; r < 3; r++) { const yy = y0 + 160 + r * 230; g.fillStyle = night ? '#3a3a52' : '#6a6a7a'; g.fillRect(x, yy + 190, w, 12);
      const R = rng(x + r * 7); let xx = x + 10; while (xx < x + w - 90) { const pw = 80 + R() * 80, ph = 90 + R() * 90; parcel(g, xx, yy + 190 - ph, pw, ph, night ? mix('#c8965a', '#3a3060', .45) : '#c8965a'); xx += pw + 8; } }
    g.fillStyle = night ? '#2a2a40' : '#50505e'; g.fillRect(x, y0 + 120, 14, 760); g.fillRect(x + w - 14, y0 + 120, 14, 760);
  }
  if (night) lamp(g, e, 540, y0 + 60, 28, '#d8f0ff', .45); else airbrush(g, 540, y0 + hh * .3, 520, 300, '#ffffff', .15, .9);
}
function deskMonitor(g, e, x, y, s, night) {
  g.save(); g.translate(x, y); g.scale(s, s);
  cel(g, poly([[-150, -230], [150, -230], [150, -40], [-150, -40]]), { f: '#2a2a34', l: '#06060a', lw: 2.4 });
  g.fillStyle = night ? '#9fe0ff' : '#cfeaff'; g.fillRect(-136, -218, 272, 166);
  g.fillStyle = '#4a6a8a'; for (let i = 0; i < 6; i++) g.fillRect(-120, -200 + i * 24, 120 + (i * 37) % 110, 10);
  g.fillStyle = '#3a3a44'; g.fillRect(-16, -40, 32, 40); g.fillRect(-70, 0, 140, 12);
  g.restore();
  if (night && e) airbrush(e, x, y - 135 * s, 200 * s, 120 * s, '#9fe0ff', .4, .7);
}
// Rani's library: tall shelves of coloured spines
function shelves(g, e, lt, y0, hh, night) {
  vgrad(g, 0, y0, W, hh, night ? [[0, '#141230'], [1, '#221c3a']] : [[0, '#f0dcc0'], [.6, '#e2c4a0'], [1, '#9a7452']]);
  const R = rng(81), wood = night ? '#3a2a3a' : '#7a4e2e', cols = ['#b8423a', '#3a6a9a', '#d8a83a', '#4a8a5a', '#8a4a8a', '#e8d8b8', '#2a3a5a', '#c86a3a'];
  for (const [x, w] of [[20, 500], [560, 500]]) {
    g.fillStyle = wood; g.fillRect(x, y0 + 80, w, hh - 80);
    for (let r = 0; r < 5; r++) { const yy = y0 + 110 + r * 190; g.fillStyle = mix(wood, '#000000', .35); g.fillRect(x + 14, yy, w - 28, 170);
      let xx = x + 18; while (xx < x + w - 40) { const bw = 18 + R() * 26, bh = 110 + R() * 54, col = cols[Math.floor(R() * cols.length)]; g.fillStyle = night ? mix(col, '#2a2050', .5) : col; g.fillRect(xx, yy + 170 - bh, bw, bh); g.fillStyle = rgba('#ffffff', .25); g.fillRect(xx + 3, yy + 170 - bh + 16, bw - 6, 5); xx += bw + 3; } }
  }
  if (!night) airbrush(g, 540, y0 + hh * .4, 500, 360, '#fff4d8', .15, .9); else lamp(g, e, 540, y0 + 70, 26, '#ffe0a0', .5);
}
function invitation(g, x, y, s, a) {
  g.save(); g.translate(x, y); g.rotate(-.12); g.scale(s, s); g.globalAlpha = a;
  cel(g, poly([[-130, -86], [130, -86], [130, 86], [-130, 86]]), { f: '#ffe6ee', s: '#f0c0d0', so: [-6, -6], l: '#6a2a3a', lw: 2.4 });
  g.strokeStyle = '#d8a040'; g.lineWidth = 3; g.strokeRect(-114, -70, 228, 140);
  g.fillStyle = '#8a2a4a'; g.font = 'italic 700 30px Kanit'; g.textAlign = 'center'; g.fillText('Undangan', 0, -18); g.font = '600 24px "Barlow SC"'; g.fillText('Pernikahan', 0, 16);
  g.fillStyle = '#d8a040'; g.beginPath(); g.arc(0, 48, 10, 0, TAU); g.fill();
  g.restore();
}
function windowNight(S, P, who, draw, x0) {
  const { g, e, t, lt } = S;
  vgrad(g, 0, 0, W, H, [[0, '#0a0820'], [.55, '#1a1238'], [1, '#2a1a3a']]);
  cel(g, poly([[560, 220], [1030, 220], [1030, 900], [560, 900]]), { f: '#0a0a2a', l: '#3a2a50', lw: 10 });
  g.save(); g.beginPath(); g.rect(570, 230, 450, 660); g.clip(); g.drawImage(S.A.sky.c, -lt * 10 - 600 - x0, 890 - S.A.sky.h); g.restore();
  e.save(); e.beginPath(); e.rect(570, 230, 450, 660); e.clip(); e.drawImage(S.A.sky.e, -lt * 10 - 600 - x0, 890 - S.A.sky.h); e.restore();
  g.fillStyle = '#3a2a50'; g.fillRect(790, 220, 10, 680); g.fillRect(560, 550, 470, 10);
  g.fillStyle = '#2a2232'; g.fillRect(0, 1450, W, 470); g.fillStyle = '#4a3a4a'; g.fillRect(0, 1440, W, 14);
  lamp(g, e, 150, 1000, 30, '#ffc880', .55);
  draw(g, e);
}
// a plain notebook page: "Rencana lunas", months ticked
function notebook(g, x, y, w, h, ticks, months) {
  cel(g, poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]]), { f: '#fbf6e4', s: '#e4dcc0', so: [-10, -8], l: '#3a3020', lw: 3 });
  g.strokeStyle = '#e07a6a'; g.lineWidth = 3; g.beginPath(); g.moveTo(x + 90, y); g.lineTo(x + 90, y + h); g.stroke();
  g.strokeStyle = rgba('#6a9ac8', .5); g.lineWidth = 2; for (let yy = y + 150; yy < y + h; yy += 64) { g.beginPath(); g.moveTo(x, yy); g.lineTo(x + w, yy); g.stroke(); }
  for (let k = 0; k < 7; k++) { g.fillStyle = '#2a2a34'; g.beginPath(); g.arc(x + 40, y + 70 + k * ((h - 120) / 6), 12, 0, TAU); g.fill(); }
  g.fillStyle = '#1a2a5a'; g.font = 'italic 800 52px Kanit'; g.textAlign = 'left'; g.fillText('Rencana lunas', x + 116, y + 104);
  months.forEach((m, i) => { const yy = y + 140 + (i + 1) * 64; g.fillStyle = '#2a3050'; g.font = '600 38px "Barlow SC"'; g.textAlign = 'left'; g.fillText(m, x + 116, yy - 14);
    g.strokeStyle = '#2a3050'; g.lineWidth = 3; g.strokeRect(x + w - 110, yy - 50, 40, 40);
    if (i < ticks) { g.strokeStyle = '#1f8a5a'; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(x + w - 104, yy - 30); g.lineTo(x + w - 90, yy - 16); g.lineTo(x + w - 62, yy - 58); g.stroke(); } });
}
const MONTHS = ['Bulan 1', 'Bulan 2', 'Bulan 3', 'Bulan 4', 'Bulan 5', 'Bulan 6', 'Bulan 7', 'Bulan 8'];
// a plain bank card (no brand), cut in two when k > 0
function card(g, x, y, s, k) {
  g.save(); g.translate(x, y); g.scale(s, s);
  for (const side of [-1, 1]) {
    g.save(); g.translate(side * k * 60, k * 40 * (side < 0 ? 1 : -.4)); g.rotate(side * k * .25);
    g.beginPath(); if (k > 0) { side < 0 ? g.rect(-200, -130, 200, 260) : g.rect(0, -130, 200, 260); g.clip(); }
    cel(g, poly([[-170, -105], [170, -105], [170, 105], [-170, 105]]), { f: '#4a5aa8', s: '#34407a', so: [-10, -10], h: '#8a9ae0', ho: [6, 6], l: '#10163a', lw: 3 });
    g.fillStyle = '#e8c860'; g.fillRect(-130, -40, 62, 46); g.fillStyle = '#e8ecff'; g.font = '600 26px "Barlow SC"'; g.textAlign = 'left'; g.fillText('•••• •••• •••• 0000', -130, 60);
    g.restore(); if (k <= 0) break;
  }
  g.restore();
}

export const SHOT = {

  intro(S) {
    const { g, e, t, lt } = S; Aref = S.A;
    g.save(); g.beginPath(); g.rect(0, 0, W, 950); g.clip(); e.save(); e.beginPath(); e.rect(0, 0, W, 950); e.clip();
    office(g, e, lt, 0, 950, true); deskMonitor(g, e, 820, 900, 1.1, true); g.restore(); e.restore();
    g.save(); g.beginPath(); g.rect(0, 970, W, 950); g.clip(); e.save(); e.beginPath(); e.rect(0, 970, W, 950); e.clip();
    shelves(g, e, lt, 970, 950, false); g.restore(); e.restore();
    celLayer(S, c => {
      c.save(); c.beginPath(); c.rect(0, 0, W, 950); c.clip(); c.translate(380, 700); c.scale(1.75, 1.75); bayu(c, BAY.night, { view: 'q', expr: 'neutral', E: { brow: [-3, 2, 1.5], lid: .3 }, look: [.3, .3] }); c.restore();
      c.save(); c.beginPath(); c.rect(0, 970, W, 950); c.clip(); c.translate(380, 1500); c.scale(1.75, 1.75); rani(c, RAN.day, { view: 'q', expr: blinkAt(t, 3.4) ? 'closed' : 'neutral', E: { brow: [-3, 2, 1.5] }, look: [.3, .3] }); c.restore();
    });
    g.fillStyle = '#0a0614'; g.fillRect(0, 950, W, 20);
    nameCard(S, T.cardF[0], T.cardF[1], 'BAYU, 31', 'Staf admin · kantor ekspedisi', 'Terlilit cicilan, malu memulai', FCOL, 40);
    nameCard(S, T.cardS[0], T.cardS[1], 'RANI, 35', 'Pustakawan', 'Merasa sudah terlambat', SCOL, 1130);
  },

  tagihan(S) {
    const { g, e, t, lt, u } = S, z = 1 + .05 * eio(u);
    for (const c of [g, e]) { c.translate(540, 1000); c.scale(z, z); c.translate(-540, -1000); }
    office(g, e, lt, 0, H, true);
    cel(g, poly([[0, 1500], [W, 1500], [W, H], [0, H]]), { f: '#5a4a5a', s: '#3a2e3e', so: [0, -14], l: '#1a1220', lw: 3 });
    deskMonitor(g, e, 860, 1500, 1.2, true);
    celLayer(S, c => { c.save(); c.translate(400, 1250); c.scale(2.5, 2.5); bayu(c, BAY.night, { view: 'q', expr: blinkAt(t, S0('tagihan') + 2.6) ? 'closed' : 'neutral', E: { lid: .4, brow: [-4, 3, 1.5] }, look: [.5, -.3] }); c.restore(); });
    // bill notifications drop in, one by one
    const N = [['Tagihan kartu kredit', 'Jatuh tempo besok'], ['Cicilan pinjaman', 'Rp1.200.000 / bulan'], ['Cicilan HP', 'Rp450.000 / bulan']];
    N.forEach(([a, b], i) => { const k = eio(seg(lt, .4 + i * .7, .75 + i * .7)); if (k <= 0) return; const yy = 140 + i * 170, xx = lerp(W + 40, 400, k);
      g.fillStyle = rgba('#ffffff', .95); g.beginPath(); g.roundRect(xx, yy, 640, 140, 22); g.fill(); g.strokeStyle = '#e04a3a'; g.lineWidth = 5; g.stroke();
      g.fillStyle = '#e04a3a'; g.beginPath(); g.arc(xx + 52, yy + 70, 22, 0, TAU); g.fill(); g.fillStyle = '#ffffff'; g.font = '900 34px "Barlow SC"'; g.textAlign = 'center'; g.fillText('!', xx + 52, yy + 82);
      g.textAlign = 'left'; g.fillStyle = '#2a2a3a'; g.font = '700 38px "Barlow SC"'; g.fillText(a, xx + 96, yy + 60); g.fillStyle = '#7a2a2a'; g.font = '600 32px "Barlow SC"'; g.fillText(b, xx + 96, yy + 108);
      airbrush(e, xx + 52, yy + 70, 60, 60, '#ff6a5a', .4, .6);
      if (k >= 1) tx('bill' + i, a + ' ' + b, xx, yy, 640, 140); });
    label(g, 'STAF ADMIN · EKSPEDISI', 540, 1860, '#ffe0a0', 48, 'center'); tx('of', 'STAF ADMIN EKSPEDISI', 200, 1800, 680, 80);
  },

  bayu(S) {
    const { t } = S;
    windowNight(S, BAY.night, 'R', (g, e) => {
      // envelopes on the sill
      for (const [x, y, r] of [[640, 1418, -.1], [720, 1424, .08], [820, 1416, -.04]]) { g.save(); g.translate(x, y); g.rotate(r); cel(g, poly([[-60, -36], [60, -36], [60, 36], [-60, 36]]), { f: '#f4ecd8', s: '#d8ccb0', so: [-4, -4], l: '#4a3a2a', lw: 2 }); line(g, [[-60, -36], [0, 4], [60, -36]], '#4a3a2a', 2); g.fillStyle = '#e04a3a'; g.fillRect(20, 6, 30, 16); g.restore(); }
      celLayer(S, c => { c.translate(400, 1020); c.scale(2.9, 2.9);
        bayu(c, BAY.night, { view: 'side', expr: blinkAt(t, S0('bayu') + 1.0) ? 'closed' : 'neutral', mouth: lips(t, 'R'), E: { lid: .45, brow: [-4, 3, 1.5] }, wind: 0, rim: { c: '#a0c8ff', d: [1.6, -1] } }); });
    }, 0);
    label(S.g, 'BAYU', 60, 200, FCOL, 58); tx('bl', 'BAYU', 40, 140, 240, 80);
  },

  perpus(S) {
    const { g, e, t, lt, u } = S, z = 1 + .05 * eio(u);
    for (const c of [g, e]) { c.translate(540, 1000); c.scale(z, z); c.translate(-540, -1000); }
    shelves(g, e, lt, 0, H, false);
    celLayer(S, c => { c.save(); c.translate(380, 1250); c.scale(2.4, 2.4); rani(c, RAN.day, { view: 'q', expr: blinkAt(t, S0('perpus') + 1.8) ? 'closed' : (lt < 1.6 ? 'smile' : 'neutral'), E: lt < 1.6 ? {} : { lid: .3, brow: [-4, 3, 1] }, look: [.6, .5] }); c.restore(); });
    cel(g, poly([[0, 1480], [W, 1480], [W, H], [0, H]]), { f: '#b8864e', s: '#8a5a32', so: [0, -16], l: '#3a2418', lw: 3 });
    for (const [x, col] of [[640, '#3a6a9a'], [700, '#b8423a']]) cel(g, poly([[x, 1500], [x + 200, 1494], [x + 204, 1530], [x + 4, 1536]]), { f: col, l: '#1a1010', lw: 2 });
    invitation(g, 830, 1600, 1.05, seg(lt, .4, .8));
    if (lt > .8) tx('inv', 'Undangan Pernikahan', 680, 1500, 300, 200, true);
    label(g, 'PUSTAKAWAN', 540, 1860, '#fff0c8', 50, 'center'); tx('pl', 'PUSTAKAWAN', 330, 1800, 420, 80);
    return { lift: .02, tint: [1.03, 1, .96] };
  },

  rani(S) {
    const { t } = S;
    windowNight(S, RAN.night, 'N', (g, e) => {
      invitation(g, 760, 1390, .7, 1);
      celLayer(S, c => { c.translate(450, 1200); c.scale(2.6, 2.6);
        rani(c, RAN.night, { view: 'side', expr: blinkAt(t, S0('rani') + 1.4) ? 'closed' : 'neutral', mouth: lips(t, 'N'), E: { lid: .36, brow: [-4, 3, 1] }, rim: { c: '#c8b0ff', d: [1.6, -1] } }); });
    }, 900);
    label(S.g, 'RANI', 60, 200, SCOL, 58); tx('rl', 'RANI', 40, 140, 220, 80);
  },

  anggaran(S) {
    const { g, e, lt } = S, hiT = 2.6, pct = 45 * eio(seg(lt, 1.4, 2.6));
    vgrad(g, 0, 0, W, H, [[0, '#0a0820'], [1, '#2a1030']]);
    bokeh(g, e, 31, 22, ['#ffd890', '#ff9a9a', '#8fdcff'], 0, H, [40, 140], .28, lt * 30);
    celLayer(S, c => {
      phone(c, null, 540, 960, 660, 1180, -.02, '#f4efe0', { draw: (cc, x, y, w, h) => {
        appHead(cc, x, y, w, '', h);
        cc.fillStyle = GREEN; cc.font = '700 36px "Barlow SC"'; cc.textAlign = 'center'; cc.fillText('Kalkulator Anggaran', x + w / 2, y + 120); cc.fillText('Rumah Tangga', x + w / 2, y + 162);
        const rows = [['Penghasilan', 'Rp6.000.000', 0], ['Sewa atau cicilan rumah', 'Rp0', 0], ['Cicilan lain (kendaraan,', 'kartu kredit, pinjaman)', 1]];
        rows.forEach(([a, b, bad], i) => { const yy = y + 200 + i * 124, on = lt > .3 + i * .35; if (!on) return; const hl = bad && lt > 1.2;
          cc.fillStyle = hl ? '#ffe2dc' : '#ffffff'; cc.fillRect(x + 18, yy, w - 36, 108); cc.strokeStyle = hl ? '#d83a2a' : GREEN; cc.lineWidth = hl ? 4 : 2; cc.strokeRect(x + 18, yy, w - 36, 108);
          cc.textAlign = 'left'; cc.fillStyle = GREEN; cc.font = '700 27px "Barlow SC"'; cc.fillText(a, x + 36, yy + 40); cc.fillStyle = '#20202e'; cc.font = (bad ? '700 27px' : '600 34px') + ' "Barlow SC"'; cc.fillText(b, x + 36, yy + (bad ? 76 : 86));
          if (bad) { cc.textAlign = 'right'; cc.fillStyle = '#d83a2a'; cc.font = '700 34px "Barlow SC"'; cc.fillText('Rp2.700.000', x + w - 36, yy + 76); } });
        if (lt > 1.3) { const by = y + 600; cc.fillStyle = '#20302a'; cc.font = '700 30px "Barlow SC"'; cc.textAlign = 'left'; cc.fillText('Cicilan dari penghasilan', x + 30, by);
          cc.fillStyle = '#e4e0d0'; cc.fillRect(x + 30, by + 22, w - 60, 54); const bw = (w - 60) * pct / 100; cc.fillStyle = pct > 30 ? '#d83a2a' : GREEN; cc.fillRect(x + 30, by + 22, bw, 54);
          const mx = x + 30 + (w - 60) * .3; cc.strokeStyle = GREEN; cc.lineWidth = 5; cc.setLineDash([10, 8]); cc.beginPath(); cc.moveTo(mx, by + 10); cc.lineTo(mx, by + 90); cc.stroke(); cc.setLineDash([]);
          cc.fillStyle = '#ffffff'; cc.font = '800 34px "Barlow SC"'; cc.textAlign = 'left'; cc.fillText(Math.round(pct) + '%', x + 40, by + 62);
          cc.fillStyle = GREEN; cc.font = '700 26px "Barlow SC"'; cc.textAlign = 'center'; cc.fillText('batas ±30%', mx, by + 124); }
        if (lt > hiT) { cc.globalAlpha = seg(lt, hiT, hiT + .4); cc.fillStyle = '#fff2e0'; cc.beginPath(); cc.roundRect(x + 24, y + 790, w - 48, 150, 16); cc.fill(); cc.strokeStyle = ORANGE; cc.lineWidth = 3; cc.stroke();
          cc.fillStyle = '#3a2a2a'; cc.font = '600 28px "Barlow SC"'; cc.textAlign = 'left'; ['Cicilan sebaiknya tidak lebih', 'dari sekitar 30% penghasilan.'].forEach((s, i) => cc.fillText(s, x + 46, y + 850 + i * 44)); cc.globalAlpha = 1; }
      } });
      handHold(c, BAY.night, 300, 1450, 3.2, -.2);
    });
    e.fillStyle = rgba('#ffe0c0', .07); e.fillRect(240, 410, 600, 1100);
    label(g, 'BAYU', 540, 300, FCOL, 58, 'center'); tx('lbB', 'BAYU', 420, 240, 240, 80);
    tx('agui', 'Kalkulator Anggaran Rumah Tangga Penghasilan Cicilan lain kartu kredit pinjaman batas 30% Cicilan sebaiknya tidak lebih dari sekitar 30% penghasilan', 200, 360, 680, 1200, true);
  },

  rencana(S) {
    const { g, e, t, lt } = S;
    vgrad(g, 0, 0, W, H, [[0, '#2a2240'], [.6, '#4a3a52'], [1, '#2a1e2a']]);
    lamp(g, e, 860, 120, 34, '#ffe0a0', .7); airbrush(g, 620, 700, 560, 520, '#ffe8c0', .18, .9);
    cel(g, poly([[0, 300], [W, 260], [W, H], [0, H]]), { f: '#8a6a52', s: '#6a4e3a', so: [0, -20], l: '#2a1a10', lw: 3 });
    notebook(g, 160, 340, 760, 860, Math.floor(seg(lt, 1.6, 4.4) * 4), MONTHS.slice(0, 8).slice(0, 8).filter((_, i) => i < 9));
    const k = eio(seg(lt, .5, 1.0));
    card(g, 540, 1380, 1.05, k);
    if (k > 0 && k < 1) speedLines(g, f12(t), { type: 'radial', cx: 540, cy: 1380, n: 40, col: '#ffffff', a: .5 });
    label(g, 'BAYU', 540, 250, FCOL, 58, 'center'); tx('bl2', 'BAYU', 420, 190, 240, 80);
    tx('nb', 'Rencana lunas Bulan', 160, 340, 760, 860, true);
  },

  cermin(S) {
    const { g, e, t, lt } = S, res = LINES[7].t - S0('cermin') + 2.2;
    vgrad(g, 0, 0, W, H, [[0, '#14122e'], [1, '#2a1e46']]);
    bokeh(g, e, 57, 22, ['#c8b0ff', '#ffd890', '#8fdcff'], 0, H, [40, 140], .28, lt * 30);
    const Q = ['Aku tahu apa yang aku cari', 'Aku siap belajar bersama', 'Aku bisa bicara jujur'];
    const bars = [['Komitmen', .82], ['Komunikasi', .74], ['Kematangan emosi', .78]];
    celLayer(S, c => {
      phone(c, null, 540, 960, 660, 1180, .02, '#f4efe0', { draw: (cc, x, y, w, h) => {
        appHead(cc, x, y, w, 'Cermin Diri Pranikah', h);
        if (lt < res) { cc.fillStyle = '#4a4a5a'; cc.font = '600 30px "Barlow SC"'; cc.textAlign = 'center'; cc.fillText('Seberapa siap kamu menikah?', x + w / 2, y + 190);
          Q.forEach((s, i) => { const yy = y + 240 + i * 130, on = lt > .6 + i * .7; cc.fillStyle = '#ffffff'; cc.fillRect(x + 22, yy, w - 44, 106); cc.strokeStyle = GREEN; cc.lineWidth = 2; cc.strokeRect(x + 22, yy, w - 44, 106);
            cc.fillStyle = '#20302a'; cc.font = '600 29px "Barlow SC"'; cc.textAlign = 'left'; cc.fillText(s, x + 40, yy + 62); cc.strokeStyle = GREEN; cc.lineWidth = 3; cc.strokeRect(x + w - 86, yy + 32, 40, 40);
            if (on) { cc.fillStyle = GREEN; cc.fillRect(x + w - 80, yy + 38, 28, 28); } });
          cc.fillStyle = '#8a8a96'; cc.font = '600 26px "Barlow SC"'; cc.textAlign = 'center'; cc.fillText('± 7 menit', x + w / 2, y + 680);
        } else { const a = seg(lt, res, res + .4); cc.globalAlpha = a;
          cc.fillStyle = GREEN; cc.font = '700 34px "Barlow SC"'; cc.textAlign = 'center'; cc.fillText('Profil Kesiapan Nikah', x + w / 2, y + 200);
          bars.forEach(([s, v], i) => { const yy = y + 260 + i * 120; cc.fillStyle = '#20302a'; cc.font = '600 30px "Barlow SC"'; cc.textAlign = 'left'; cc.fillText(s, x + 36, yy);
            cc.fillStyle = '#e4e0d0'; cc.fillRect(x + 36, yy + 18, w - 72, 40); cc.fillStyle = i % 2 ? ORANGE : GREEN; cc.fillRect(x + 36, yy + 18, (w - 72) * v * eio(seg(lt, res + .2 + i * .2, res + .8 + i * .2)), 40); });
          cc.fillStyle = '#fff2e0'; cc.beginPath(); cc.roundRect(x + 24, y + 640, w - 48, 120, 16); cc.fill(); cc.strokeStyle = ORANGE; cc.lineWidth = 3; cc.stroke();
          cc.fillStyle = '#3a2a2a'; cc.font = '700 30px "Barlow SC"'; cc.textAlign = 'center'; cc.fillText('Panduan Personal untukmu', x + w / 2, y + 712); cc.globalAlpha = 1; }
      } });
      handHold(c, RAN.night, 800, 1440, 3.2, .2);
    });
    e.fillStyle = rgba('#ffe0c0', .07); e.fillRect(240, 410, 600, 1100);
    label(g, 'RANI', 540, 300, SCOL, 58, 'center'); tx('lbR', 'RANI', 420, 240, 240, 80);
    tx('cdui', 'Cermin Diri Pranikah Seberapa siap kamu menikah Profil Kesiapan Nikah Komitmen Komunikasi Kematangan emosi Panduan Personal untukmu 7 menit', 200, 360, 680, 1200, true);
  },

  total(S) {
    const { g, e, t, lt } = S, fr = Math.floor(lt * 24);
    if (fr < 2) {
      g.fillStyle = '#ffffff'; g.fillRect(0, 0, W, H); speedLines(g, fr, { type: 'radial', cx: 540, cy: 900, n: 120, col: '#000000', a: .9 });
      celLayer(S, c => { c.save(); c.translate(300, 1250); c.scale(2.1, 2.1); bayu(c, BAY.sil, { view: 'q', expr: 'surprised' }); c.restore(); c.save(); c.translate(790, 1250); c.scale(-2.1, 2.1); rani(c, RAN.sil, { view: 'q', expr: 'surprised' }); c.restore(); }, { occlude: false });
      return { power: 1 };
    }
    vgrad(g, 0, 0, W, H, [[0, '#1e8a66'], [.55, '#7fd0a8'], [1, '#ffe6a8']]);
    speedLines(g, f12(t), { type: 'radial', cx: 540, cy: 520, n: 110, col: '#ffffff', a: .55 }); speedLines(e, f12(t), { type: 'radial', cx: 540, cy: 520, n: 40, col: '#fff0c0', a: .3 });
    const bounce = Math.abs(Math.sin(lt * 7)) * 30 * Math.exp(-lt * 1.5);
    celLayer(S, c => {
      c.save(); c.translate(300, 1300 - bounce); c.scale(2.1, 2.1); bayu(c, BAY.day, { view: 'q', expr: lt > 2.4 ? 'smile' : 'smileopen', wind: .3, ph: (f12(t) % 4) / 4 }); c.restore();
      c.save(); c.translate(790, 1300 - bounce * .8); c.scale(-2.1, 2.1); rani(c, RAN.day, { view: 'q', expr: lt > 2.6 ? 'smile' : 'smileopen' }); c.restore();
    });
    g.save(); g.textAlign = 'center'; g.font = 'italic 800 84px Kanit'; g.lineJoin = 'round'; g.strokeStyle = '#120830'; g.lineWidth = 12;
    g.strokeText('USIA? SALDO?', 540, 200); g.fillStyle = '#ffd2d2'; g.fillText('USIA? SALDO?', 540, 200);
    const k = seg(lt, .5, .9); g.strokeStyle = ORANGE; g.lineWidth = 14; g.beginPath(); g.moveTo(275, 172); g.lineTo(275 + 530 * k, 172); g.stroke(); g.restore();
    const sc = Math.min(1, .5 + lt * 3), yy = 420;
    g.save(); g.translate(540, yy); g.scale(sc, sc); g.textAlign = 'center'; g.font = 'italic 900 128px Kanit'; g.lineJoin = 'round';
    const gr = g.createLinearGradient(0, -125, 0, 10); gr.addColorStop(0, '#e8f6ff'); gr.addColorStop(.46, '#7fe0c8'); gr.addColorStop(.5, '#ffffff'); gr.addColorStop(.54, '#105C43'); gr.addColorStop(.8, '#ff8a6a'); gr.addColorStop(1, '#ffd08a');
    g.strokeStyle = '#08120e'; g.lineWidth = 22; g.strokeText('JUJUR & SIAP', 0, 0); g.strokeStyle = ORANGE; g.lineWidth = 8; g.strokeText('JUJUR & SIAP', 0, 0); g.fillStyle = gr; g.fillText('JUJUR & SIAP', 0, 0); g.restore();
    e.save(); e.translate(540, yy); e.scale(sc, sc); e.textAlign = 'center'; e.font = 'italic 900 128px Kanit'; e.strokeStyle = rgba(ORANGE, .8); e.lineWidth = 14; e.strokeText('JUJUR & SIAP', 0, 0); e.restore();
    if (lt > .5) { const a = seg(lt, .5, .75); g.save(); g.globalAlpha = a; g.fillStyle = rgba('#0a0614', .8); g.beginPath(); g.roundRect(150, 520, 780, 90, 12); g.fill(); g.strokeStyle = '#fff0a0'; g.lineWidth = 3; g.stroke();
      g.font = '700 46px "Barlow SC"'; g.fillStyle = '#fff0a0'; g.textAlign = 'center'; g.fillText('Bukan soal usia atau saldo', 540, 582); g.restore(); if (a >= 1) tx('sisa', 'Bukan soal usia atau saldo', 150, 520, 780, 90); }
    if (lt < .4) flare(e, 860, 300, 1 - lt * 2, '#fff0c0', { ghosts: false, streak: 900 });
    if (lt > .3) tx('tot', 'USIA? SALDO? JUJUR & SIAP', 40, 100, 1000, 380);
  },

  cvjujur(S) {
    const { lt } = S, hi = LINES[10].t - S0('cvjujur');
    const ui = (title, typing) => (c, x, y, w, h) => {
      appHead(c, x, y, w, title, h);
      [['Nama', 'Bayu, 31'], ['Pekerjaan', 'Staf admin']].forEach(([a, b], i) => { const yy = y + 160 + i * 124; if (lt < .4 + i * .4) return;
        c.fillStyle = '#ffffff'; c.fillRect(x + 16, yy, w - 32, 106); c.strokeStyle = GREEN; c.lineWidth = 2; c.strokeRect(x + 16, yy, w - 32, 106);
        c.fillStyle = GREEN; c.font = '700 26px "Barlow SC"'; c.textAlign = 'left'; c.fillText(a, x + 32, yy + 38); c.fillStyle = '#20202e'; c.font = '600 32px "Barlow SC"'; c.fillText(b, x + 32, yy + 82); });
      const yy = y + 412, body = ['Sedang melunasi cicilan.', 'Saya ingin jujur', 'sejak awal.'], hl = !typing && lt > hi;
      if (lt < 1.2) return;
      c.fillStyle = hl ? '#ffe8dc' : '#ffffff'; c.fillRect(x + 16, yy, w - 32, 250); c.strokeStyle = hl ? ORANGE : GREEN; c.lineWidth = hl ? 4 : 2; c.strokeRect(x + 16, yy, w - 32, 250);
      c.fillStyle = GREEN; c.font = '700 26px "Barlow SC"'; c.textAlign = 'left'; c.fillText('Tentang diriku', x + 32, yy + 40);
      const nch = typing ? Math.floor(seg(lt, 1.3, 3.6) * 60) : 99; let used = 0;
      c.fillStyle = '#20202e'; c.font = '600 30px "Barlow SC"';
      body.forEach((s, i) => { const part = s.slice(0, Math.max(0, nch - used)); used += s.length; c.fillText(part, x + 32, yy + 92 + i * 46); });
      if (typing && nch < 60 && Math.floor(lt * 4) % 2) { c.fillStyle = GREEN; c.fillRect(x + 34, yy + 196, 3, 34); }
    };
    twoPhones(S, ui('CV Taarufku', true), ui('CV Taaruf', false));
    TX.push({ id: 'cvui', text: 'CV Taaruf Nama Bayu Pekerjaan Staf admin Tentang diriku Sedang melunasi cicilan Saya ingin jujur sejak awal', x0: 0, y0: 0, x1: W, y1: H, pass: true });
  },

  ibur(S) {
    const { g, e, t, lt } = S;
    livingRoom(g, e, lt);
    celLayer(S, c => {
      c.save(); c.translate(820, 1080); c.scale(-2.2, 2.2); rani(c, IBR.day, { view: 'q', expr: 'smile', mouth: lips(t, 'I'), E: { lid: .25 }, look: [.5, 0] }); c.restore();
      c.save(); c.translate(300, 1150); c.scale(2.2, 2.2); rani(c, RAN.day, { view: 'q', expr: t > LINES[12].t + 2.5 ? 'smile' : 'neutral', E: t > LINES[12].t + 2.5 ? {} : { brow: [-3, 2, 1] }, look: [.5, .1] }); c.restore();
    });
    label(g, 'IBU RANI', 1040, 1480, KCOL, 50, 'right'); tx('ibr', 'IBU RANI', 740, 1420, 310, 80);
    return { lift: .03, tint: [1.03, 1, .96] };
  },

  notify(S) {
    const { t } = S;
    const pings = T.notify.map(x => seg(t, x, x + .35));
    const ui = k => (c, x, y, w, h) => {
      appHead(c, x, y, w, 'Tertarik padamu', h);
      c.fillStyle = '#d8d2bc'; for (let i = 0; i < 5; i++) c.fillRect(x + 30, y + 190 + i * 50, w - 60 - (i % 2) * 60, 16);
      const p = pings[k]; if (p > 0) { const yy = y - 120 + 260 * Math.min(1, p * 1.3); c.fillStyle = '#ffffff'; c.fillRect(x + 10, yy, w - 20, 130); c.strokeStyle = ORANGE; c.lineWidth = 4; c.strokeRect(x + 10, yy, w - 20, 130);
        c.fillStyle = ORANGE; c.beginPath(); c.arc(x + 42, yy + 64, 14, 0, TAU); c.fill(); c.fillStyle = '#2a2a3a'; c.textAlign = 'left'; c.font = '700 29px "Barlow SC"'; c.fillText(k ? 'Bayu tertarik' : 'Rani tertarik', x + 66, yy + 54); c.font = '600 24px "Barlow SC"'; c.fillText('dengan CV taarufmu', x + 66, yy + 94); c.textAlign = 'center'; }
    };
    twoPhones(S, ui(0), ui(1));
    if (t > T.notify[0] + .05) tx('nt', 'Rani tertarik. Bayu tertarik.', 80, 420, 920, 980);
  },

  taaruf(S) { return taarufRoom(S, 1 + .05 * eio(S.u)); },
  dialog(S) { return taarufRoom(S, 1.1 + .04 * eio(S.u)); },

  lunas(S) {
    const { g, e, t, lt } = S;
    vgrad(g, 0, 0, W, H, [[0, '#f4d8b0'], [.6, '#e8bc90'], [1, '#9a6a4a']]);
    airbrush(g, 700, 500, 600, 500, '#fff4d8', .3, .9);
    cel(g, poly([[0, 300], [W, 260], [W, H], [0, H]]), { f: '#b8864e', s: '#8a5a32', so: [0, -20], l: '#3a2418', lw: 3 });
    notebook(g, 160, 420, 760, 860, 8, MONTHS);
    const k = seg(lt, .8, 1.05);
    if (k > 0) { const s = lerp(2.2, 1, eio(k)); g.save(); g.translate(560, 860); g.rotate(-.18); g.scale(s, s); g.globalAlpha = Math.min(1, k * 2);
      g.strokeStyle = '#1f8a5a'; g.lineWidth = 12; g.beginPath(); g.roundRect(-250, -90, 500, 180, 20); g.stroke();
      g.fillStyle = '#1f8a5a'; g.font = 'italic 900 140px Kanit'; g.textAlign = 'center'; g.fillText('LUNAS', 0, 50); g.restore();
      if (k >= 1) tx('lns', 'LUNAS', 290, 740, 540, 240); }
    if (lt > 2.0) { const a = seg(lt, 2.0, 2.4); g.save(); g.globalAlpha = a; g.textAlign = 'center'; g.font = 'italic 900 92px Kanit'; g.lineJoin = 'round'; g.strokeStyle = '#08120e'; g.lineWidth = 16;
      for (const [s, y] of [['TAK ADA KATA', 190], ['TERLAMBAT', 300]]) { g.strokeText(s, 540, y); g.fillStyle = '#fff0a0'; g.fillText(s, 540, y); } g.restore(); if (a >= 1) tx('tak', 'TAK ADA KATA TERLAMBAT', 90, 100, 900, 230); }
    tx('nb2', 'Rencana lunas Bulan', 160, 420, 760, 860, true);
    if (k > 0 && k < .4) flare(e, 560, 860, .6, '#fff0c0', { ghosts: false, streak: 600 });
    return { lift: .03, tint: [1.03, 1, .96] };
  },

  endcard(S) {
    const { g, e, t, lt } = S;
    tall(S, S.A.apt, 0);
    g.fillStyle = rgba('#05041a', .45); g.fillRect(0, 0, W, H);
    const flick = (() => { const k = Math.floor(lt * 12); return k < 2 ? 0 : k === 3 ? .3 : k === 5 ? .6 : 1; })(), cy = 860;
    g.save(); g.globalAlpha = flick ? 1 : 0; g.textAlign = 'center'; g.font = 'italic 900 150px Kanit'; g.lineJoin = 'round';
    const gr = g.createLinearGradient(0, cy - 130, 0, cy + 10); gr.addColorStop(0, '#e8f6ff'); gr.addColorStop(.46, '#7fe0c8'); gr.addColorStop(.5, '#ffffff'); gr.addColorStop(.54, '#105C43'); gr.addColorStop(.8, '#ff8a6a'); gr.addColorStop(1, '#ffd08a');
    g.strokeStyle = '#08120e'; g.lineWidth = 22; g.strokeText('siapnikah.id', W / 2, cy); g.strokeStyle = ORANGE; g.lineWidth = 8; g.strokeText('siapnikah.id', W / 2, cy); g.fillStyle = gr; g.fillText('siapnikah.id', W / 2, cy);
    g.font = '600 50px "Barlow SC"'; g.fillStyle = '#fff0a0'; g.strokeStyle = '#120a1e'; g.lineWidth = 9;
    g.globalAlpha = seg(lt, .8, 1.3); g.strokeText('Bukan cari jodoh.', W / 2, cy + 130); g.fillText('Bukan cari jodoh.', W / 2, cy + 130); g.strokeText('Tapi siap untuk yang tepat.', W / 2, cy + 196); g.fillText('Tapi siap untuk yang tepat.', W / 2, cy + 196);
    g.globalAlpha = seg(lt, 1.6, 2.0); g.font = '700 44px "Barlow SC"'; g.fillStyle = '#8ff4ff'; g.strokeText('Cek kesiapanmu, gratis', W / 2, cy + 330); g.fillText('Cek kesiapanmu, gratis', W / 2, cy + 330);
    g.restore();
    e.save(); e.textAlign = 'center'; e.font = 'italic 900 150px Kanit'; e.lineJoin = 'round'; e.strokeStyle = rgba(ORANGE, .85 * flick); e.lineWidth = 14; e.strokeText('siapnikah.id', W / 2, cy); e.fillStyle = rgba('#9fffe0', .3 * flick); e.fillText('siapnikah.id', W / 2, cy); e.restore();
    const sx = -300 + seg(lt, .4, 1.4) * 1700; e.save(); e.globalCompositeOperation = 'lighter'; const sg = e.createLinearGradient(sx - 100, 0, sx + 100, 0); sg.addColorStop(0, rgba('#ffffff', 0)); sg.addColorStop(.5, rgba('#ffffff', .7)); sg.addColorStop(1, rgba('#ffffff', 0)); e.fillStyle = sg; e.fillRect(sx - 100, cy - 150, 200, 180); e.restore();
    const ga = Math.sin(seg(lt, 1.3, 1.8) * Math.PI); if (ga > 0) flare(e, W / 2 - 390, cy - 110, .5 * ga, '#bfe6ff', { ghosts: false, streak: 500 });
    if (lt > .5) tx('title', 'siapnikah.id', 60, cy - 150, 960, 180);
    if (lt > 1.3) tx('tag', 'Bukan cari jodoh. Tapi siap untuk yang tepat.', 120, cy + 90, 840, 140);
    if (lt > 2.0) tx('cta', 'Cek kesiapanmu, gratis', 160, cy + 290, 760, 60);
  },
};

// on-screen texts at t (readcheck)
export function texts(t) { TX = []; const [t0, t1, name] = shotAt(t); const [c1, g1] = canvas(W, H), [c2, g2] = canvas(W, H); try { SHOT[name]({ t, lt: t - t0, u: (t - t0) / (t1 - t0), d: t1 - t0, g: g1, e: g2, A: window.__A || {} }); } catch (x) { } return TX; }

// sound events for the mixer
export const SFX = (() => {
  const s = {}, add = (k, t, o = {}) => (s[k] = s[k] || []).push({ t, ...o });
  add('whoosh', T.cardF[0]); add('whoosh', T.cardS[0]);
  add('aircon', 0, { d: S0('bayu') });
  for (let i = 0; i < 3; i++) add('buzz', S0('tagihan') + .45 + i * .7);
  add('wind', S0('bayu'), { d: S0('perpus') - S0('bayu') });
  add('aircon', S0('perpus'), { d: S0('rani') - S0('perpus') });
  add('wind', S0('rani'), { d: S0('anggaran') - S0('rani') });
  for (let i = 0; i < 3; i++) add('tap', S0('anggaran') + .3 + i * .35); add('ping', S0('anggaran') + 2.6);
  add('thunk', S0('rencana') + .55); for (let i = 0; i < 4; i++) add('tick', S0('rencana') + 1.6 + i * .7);
  for (let i = 0; i < 3; i++) add('tap', S0('cermin') + .6 + i * .7); add('ping', LINES[7].t + 2.2);
  add('silence', T.silence, { d: .4 });
  add('impact', T.hit); add('whoosh', T.hit - .25);
  add('keys', S0('cvjujur') + 1.3, { d: 2.3 }); add('ping', LINES[10].t - .1);
  add('birds', S0('ibur'), { d: S0('notify') - S0('ibur') });
  T.notify.forEach(x => add('notify', x));
  add('birds', S0('taaruf'), { d: S0('lunas') - S0('taaruf') });
  add('impact', S0('lunas') + .85); add('coin', S0('lunas') + 1.0);
  add('brass', T.title);
  return s;
})();

function taarufRoom(S, z) {
  const { g, e, t, lt } = S;
  for (const c of [g, e]) { c.translate(540, 1000); c.scale(z, z); c.translate(-540, -1000); }
  vgrad(g, 0, 0, W, H, [[0, '#f6dcb8'], [.6, '#e8c09a'], [1, '#a8785a']]);
  cel(g, poly([[300, 140], [780, 140], [780, 640], [300, 640]]), { f: '#cfe8f4', l: '#6a4a32', lw: 10 }); airbrush(g, 540, 380, 220, 160, '#ffffff', .6, .8); g.fillStyle = '#6a4a32'; g.fillRect(535, 140, 10, 500);
  // a small bookcase each side (Rani loves books)
  for (const x0 of [60, 840]) { g.fillStyle = '#7a4e2e'; g.fillRect(x0, 200, 180, 560); const R = rng(x0);
    for (let r = 0; r < 4; r++) { const yy = 220 + r * 134; g.fillStyle = '#4a2e1a'; g.fillRect(x0 + 10, yy, 160, 118); let xx = x0 + 14; while (xx < x0 + 150) { const bw = 14 + R() * 16; g.fillStyle = ['#b8423a', '#3a6a9a', '#d8a83a', '#4a8a5a', '#8a4a8a'][Math.floor(R() * 5)]; g.fillRect(xx, yy + 118 - (80 + R() * 30), bw, 80 + R() * 30); xx += bw + 3; } } }
  cel(g, poly([[200, 1100], [880, 1100], [900, 1300], [180, 1300]]), { f: '#7a8a6a', s: '#5a6a4a', so: [0, -14], l: '#2a3020', lw: 3 });
  celLayer(S, c => { figure2(c, AYAH.day, 430, 1380, 1.9, 0, { sit: true, peci: true, armA: -.4 }); figure2(c, IBR.day, 660, 1380, 1.75, 0, { sit: true, woman: true, hijab: true, armA: -.3 }); });
  cel(g, poly([[60, 1300], [1020, 1300], [1060, 1420], [20, 1420]]), { f: '#8a5a3a', s: '#5a3a22', so: [0, -18], h: '#b88a5a', ho: [0, 4], l: '#3a2210', lw: 3 });
  g.fillStyle = '#5a3a22'; g.fillRect(20, 1420, 1040, 500);
  celLayer(S, c => {
    for (const [x, col] of [[360, SCOL], [720, FCOL]]) { cel(c, poly([[x - 40, 1230], [x + 40, 1230], [x + 32, 1310], [x - 32, 1310]]), { f: '#f4f2ec', s: '#c8c0b0', so: [-6, 0], l: '#4a4238', lw: 2.4 }); c.fillStyle = col; c.fillRect(x - 40, 1250, 80, 10); }
    c.save(); c.translate(190, 960); c.scale(1.65, 1.65); rani(c, RAN.day, { view: 'q', expr: speaking(t, 'N') || t > LINES[16].t + LINES[16].d ? 'smile' : 'neutral', mouth: lips(t, 'N'), look: [.6, .1] }); c.restore();
    c.save(); c.translate(890, 975); c.scale(-1.65, 1.65); bayu(c, BAY.day, { view: 'q', expr: t > LINES[16].t + LINES[16].d ? 'smile' : 'neutral', mouth: lips(t, 'R'), wind: .05, look: [.6, 0] }); c.restore();
  });
  label(g, 'AYAH RANI', 400, 800, '#2e7a4a', 44, 'center'); label(g, 'IBU RANI', 700, 860, '#2a6a5a', 44, 'center');
  tx('ay', 'AYAH RANI', 200, 750, 400, 70); tx('am', 'IBU RANI', 560, 810, 280, 70);
  return { lift: .03, tint: [1.03, 1, .96] };
}
