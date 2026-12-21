// "Bukan Sempurna, Tapi Mau Belajar" — one function per shot. S = { t, lt, u, d, g (colour), e (emissive), A (plates) }
import { canvas, W, H, TAU, rgba, mix, vgrad, airbrush, rng, hash, poly, path, cel, line, LWK } from './cel.js';
import { skylinePlate } from './bg.js';
import { speedLines, flare, lamp } from './fx.js';
import { HAN, ZAH, AYAH, IBU, hanif, zahra, phone, handHold, figure, figure2 } from './chars.js';
import { rain } from './fx.js';
import { T, S0, q8, LINES, shotAt } from './story.js';

const f12 = t => Math.floor(t * 12 + 1e-6);
const f8 = t => Math.floor(t * 8 + 1e-6);
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const seg = (t, a, b) => clamp((t - a) / (b - a));
const eio = t => { t = clamp(t); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
const lerp = (a, b, t) => a + (b - a) * t;
const GREEN = '#105C43', CREAM = '#F8F4E3', ORANGE = '#F04E30';
const FCOL = '#7ae8dc', SCOL = '#ffb49a';   // Hanif teal, Zahra coral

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
    phone(c, null, 285, 980, 420, 800, -.05, CREAM, { draw: uiF }); handHold(c, HAN.night, 220, 1330, 2.4, -.3);
    phone(c, null, 795, 940, 420, 800, .05, CREAM, { draw: uiS }); handHold(c, ZAH.night, 870, 1290, 2.4, .3);
  });
  e.fillStyle = rgba('#fff4d8', .07); e.fillRect(95, 600, 380, 760); e.fillRect(605, 560, 380, 760);
  label(g, 'HANIF', 285, 520, FCOL, 58, 'center'); label(g, 'ZAHRA', 795, 480, SCOL, 58, 'center');
  tx('lbl', 'HANIF ZAHRA', 100, 420, 880, 120);
}

// a warm family living room (arisan): framed photos, curtain, snack table
function livingRoom(g, e, lt) {
  vgrad(g, 0, 0, W, H, [[0, '#f4d2b0'], [.6, '#e4b48e'], [1, '#9a6a4e']]);
  for (const [x, y, w, h, col] of [[120, 220, 200, 150, '#b8d8c8'], [380, 180, 160, 210, '#f0c8a0'], [600, 240, 220, 140, '#c8c0e8']]) cel(g, poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]]), { f: col, s: mix(col, '#000000', .2), so: [-8, -8], l: '#5a3a22', lw: 6 });
  for (const x of [880]) cel(g, poly([[x, 100], [x + 120, 100], [x + 140, 900], [x - 10, 900]]), { f: '#c86a5a', s: '#9a4a3a', so: [10, 0], l: '#4a1a10', lw: 3 });
  lamp(g, e, 960, 120, 30, '#ffd890', .7);
  bokeh(g, e, 71, 10, ['#ffe0a0', '#ffb0a0'], 0, 900, [30, 80], .18, lt * 10);
}

// ——— film 05 helpers ———
const LIST = ['Hafal Quran 30 juz', 'Tinggi min. 180 cm', 'Mapan, gaji besar', 'Punya rumah sendiri', 'Punya mobil', 'Lulusan S2', 'Ganteng', 'Tidak merokok', 'Salat terjaga', 'Jujur',
  'Romantis', 'Pandai masak', 'Suka traveling', 'Satu kota', 'Anak pertama', 'Hobi sama', 'Selalu wangi', 'Humoris', 'Tak pernah marah', 'Mau terus belajar'];
const KEEP = [8, 9, 19];
// Zahra's list on lined paper. n = items shown, strike(i) 0..1, ring(i) 0..1
function paper(g, x, y, w, h, rot, n, strike = () => 0, ring = () => 0) {
  g.save(); g.translate(x + w / 2, y + h / 2); g.rotate(rot); g.translate(-w / 2, -h / 2);
  g.fillStyle = rgba('#000000', .35); g.fillRect(14, 18, w, h);
  g.fillStyle = '#fbf6e6'; g.fillRect(0, 0, w, h); g.strokeStyle = '#3a2a20'; g.lineWidth = 4; g.strokeRect(0, 0, w, h);
  g.strokeStyle = '#e8a0a0'; g.lineWidth = 3; g.beginPath(); g.moveTo(70, 0); g.lineTo(70, h); g.stroke();
  g.strokeStyle = '#c8d8e8'; g.lineWidth = 2; for (let yy = 150; yy < h - 10; yy += 74) { g.beginPath(); g.moveTo(0, yy + 14); g.lineTo(w, yy + 14); g.stroke(); }
  g.fillStyle = '#c0392b'; g.font = 'italic 800 52px Kanit'; g.textAlign = 'center'; g.fillText('SYARAT CALON SUAMI', w / 2, 86);
  const cw = (w - 90) / 2;
  for (let i = 0; i < n; i++) {
    const col = Math.floor(i / 10), row = i % 10, xx = 90 + col * cw, yy = 150 + row * 74;
    g.fillStyle = '#2a2a4a'; g.font = '600 31px "Barlow SC"'; g.textAlign = 'left'; const s = (i + 1) + '. ' + LIST[i]; g.fillText(s, xx, yy);
    const k = strike(i); if (k > 0) { const tw = g.measureText(s).width; g.strokeStyle = '#c0392b'; g.lineWidth = 5; g.beginPath(); g.moveTo(xx - 6, yy - 10); g.lineTo(xx - 6 + (tw + 12) * k, yy - 12); g.stroke(); }
    const r = ring(i); if (r > 0) { const tw = g.measureText(s).width; g.strokeStyle = ORANGE; g.lineWidth = 6; g.beginPath(); g.ellipse(xx + tw / 2, yy - 11, tw / 2 + 22, 30, -.03, -1.4, -1.4 + TAU * r); g.stroke(); }
  }
  g.restore();
}
// warm coffee bar: brick wall, menu board, dusk window
function cafeBg(g, e, lt, y0, hh) {
  vgrad(g, 0, y0, W, hh, [[0, '#5a3426'], [.6, '#7a4a32'], [1, '#3a2018']]);
  const R = rng(9); for (let yy = y0 + 20; yy < y0 + hh; yy += 46) for (let xx = (yy / 46 % 2) * 40; xx < W; xx += 90) { g.fillStyle = rgba('#2a140c', .25 + R() * .15); g.fillRect(xx, yy, 84, 40); }
  cel(g, poly([[560, y0 + 80], [1010, y0 + 80], [1010, y0 + 520], [560, y0 + 520]]), { f: '#ff9a6a', l: '#1a0e08', lw: 8 });
  g.save(); g.beginPath(); g.rect(566, y0 + 86, 438, 428); g.clip(); vgrad(g, 566, y0 + 86, 438, 428, [[0, '#6a3a7a'], [.6, '#e07a6a'], [1, '#ffc08a']]);
  g.drawImage(Aref.skyDusk.c, -lt * 14 - 500, y0 + 514 - Aref.skyDusk.h * .6, Aref.skyDusk.c.width, Aref.skyDusk.h * .6); g.restore();
  e.fillStyle = rgba('#ffb070', .3); e.fillRect(566, y0 + 86, 438, 428);
  g.fillStyle = '#1a0e08'; g.fillRect(782, y0 + 80, 8, 440);
  cel(g, poly([[70, y0 + 90], [470, y0 + 90], [470, y0 + 400], [70, y0 + 400]]), { f: '#22302a', l: '#6a4a2a', lw: 10 });
  g.fillStyle = '#f0ead0'; g.font = 'italic 800 44px Kanit'; g.textAlign = 'center'; g.fillText('KOPI', 270, y0 + 160);
  g.font = '600 28px "Barlow SC"'; ['Kopi susu  18', 'Americano  20', 'Latte  24'].forEach((s, i) => g.fillText(s, 270, y0 + 220 + i * 52));
  lamp(g, e, 300, y0 + 20, 26, '#ffd890', .7); lamp(g, e, 700, y0 + 20, 26, '#ffd890', .7);
}
function counter(g, y, hh) {
  cel(g, poly([[0, y], [W, y], [W, y + hh], [0, y + hh]]), { f: '#8a5a3a', s: '#5a3a22', so: [0, -14], h: '#c08a5a', ho: [0, 6], l: '#2a1408', lw: 4 });
  // espresso machine + cups
  cel(g, poly([[700, y - 230], [960, y - 230], [960, y], [700, y]]), { f: '#c8ccd8', s: '#8a90a2', so: [-10, 0], h: '#ffffff', ho: [6, 0], l: '#2a2e3a', lw: 3 });
  g.fillStyle = '#2a2e3a'; g.fillRect(740, y - 120, 30, 50); g.fillRect(880, y - 120, 30, 50);
  for (const x of [200, 300]) cel(g, poly([[x - 34, y - 70], [x + 34, y - 70], [x + 28, y], [x - 28, y]]), { f: '#f4f0e6', s: '#c8c0b0', so: [-6, 0], l: '#3a3028', lw: 2.4 });
}
let Aref = {};
// mosque silhouette at night (exterior)
function mosque(g, e, cx, base, s) {
  g.save(); g.translate(cx, base); g.scale(s, s);
  cel(g, poly([[-300, 0], [300, 0], [300, -340], [-300, -340]]), { f: '#e8e0f0', s: '#a8a0c8', so: [-20, 0], l: '#2a2440', lw: 3 });
  const D = new Path2D(); D.moveTo(-200, -340); D.bezierCurveTo(-200, -560, 200, -560, 200, -340); D.closePath(); cel(g, D, { f: '#3ec8a0', s: '#22906e', so: [-30, 0], h: '#9af0d0', ho: [10, -10], l: '#0c3a2a', lw: 3 });
  line(g, [[0, -500], [0, -580]], '#ffd890', 6); g.fillStyle = '#ffd890'; g.beginPath(); g.arc(0, -594, 14, 0, TAU); g.fill();
  cel(g, poly([[360, 0], [420, 0], [420, -620], [360, -620]]), { f: '#e8e0f0', s: '#a8a0c8', so: [-14, 0], l: '#2a2440', lw: 3 });
  const M = new Path2D(); M.moveTo(350, -620); M.lineTo(430, -620); M.lineTo(390, -700); M.closePath(); cel(g, M, { f: '#3ec8a0', l: '#0c3a2a', lw: 3 });
  for (const x of [-200, 200]) { const A = new Path2D(); A.moveTo(x - 50, -60); A.lineTo(x - 50, -200); A.quadraticCurveTo(x, -270, x + 50, -200); A.lineTo(x + 50, -60); A.closePath(); g.fillStyle = '#ffd890'; g.fill(A); }
  const Dr = new Path2D(); Dr.moveTo(-70, 0); Dr.lineTo(-70, -200); Dr.quadraticCurveTo(0, -290, 70, -200); Dr.lineTo(70, 0); Dr.closePath(); g.fillStyle = '#fff0c0'; g.fill(Dr);
  g.restore();
  e.save(); e.translate(cx, base); e.scale(s, s); for (const x of [-200, 0, 200]) airbrush(e, x, -150, 90, 130, '#ffd890', .5, .7); airbrush(e, 0, -594, 40, 40, '#ffd890', .6, .7); e.restore();
}
function nightSky(g, e, seed, h = H) {
  vgrad(g, 0, 0, W, h, [[0, '#060824'], [.5, '#141a4a'], [1, '#2a2a5a']]);
  const R = rng(seed); for (let i = 0; i < 120; i++) { g.fillStyle = rgba('#ffffff', .2 + R() * .6); g.fillRect(R() * W, R() * h * .6, 2, 2); }
  const C = new Path2D(); C.arc(860, 260, 50, 0, TAU); C.arc(882, 246, 44, 0, TAU, true); g.fillStyle = '#fff6d0'; g.fill(C, 'evenodd'); airbrush(e, 860, 260, 120, 120, '#fff0c0', .35, .7);
}
// mushaf on a wooden rehal
function mushaf(c, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s);
  line(c, [[-90, 40], [90, -40]], '#6a3a1a', 12); line(c, [[-90, -40], [90, 40]], '#6a3a1a', 12);
  cel(c, poly([[-120, -60], [0, -40], [0, 10], [-120, -10]]), { f: '#fbf6e6', s: '#d8ceb0', so: [0, 6], l: '#3a2a10', lw: 2 });
  cel(c, poly([[0, -40], [120, -60], [120, -10], [0, 10]]), { f: '#fbf6e6', s: '#d8ceb0', so: [0, 6], l: '#3a2a10', lw: 2 });
  for (let i = 0; i < 4; i++) { line(c, [[-104, -44 + i * 11], [-14, -30 + i * 11]], '#5a5a6a', 1.6); line(c, [[14, -30 + i * 11], [104, -44 + i * 11]], '#5a5a6a', 1.6); }
  cel(c, poly([[-124, -8], [0, 12], [124, -8], [124, 0], [0, 20], [-124, 0]]), { f: '#1e7a5a', l: '#0c3a2a', lw: 2 });
  c.restore();
}

export const SHOT = {

  intro(S) {
    const { g, e, t, lt } = S; Aref = S.A;
    g.save(); g.beginPath(); g.rect(0, 0, W, 950); g.clip(); e.save(); e.beginPath(); e.rect(0, 0, W, 950); e.clip();
    cafeBg(g, e, lt, 0, 950); g.restore(); e.restore();
    g.save(); g.beginPath(); g.rect(0, 970, W, 950); g.clip(); e.save(); e.beginPath(); e.rect(0, 970, W, 950); e.clip();
    vgrad(g, 0, 970, W, 950, [[0, '#1a1a3a'], [1, '#2e2246']]);
    lamp(g, e, 160, 1080, 30, '#ffd890', .8); airbrush(g, 160, 1200, 360, 300, '#ffd890', .14, .9);
    bokeh(g, e, 12, 8, ['#ffe0a0', '#c8a8ff'], 1000, 1500, [30, 80], .2, lt * 20);
    g.restore(); e.restore();
    celLayer(S, c => {
      c.save(); c.beginPath(); c.rect(0, 0, W, 950); c.clip(); c.translate(420, 640); c.scale(1.75, 1.75); hanif(c, HAN.dawn, { view: 'q', expr: 'neutral', E: { brow: [-3, 2, 1.5] }, look: [.3, .2], wind: .05 }); c.restore();
      c.save(); c.beginPath(); c.rect(0, 970, W, 950); c.clip(); c.translate(720, 1440); c.scale(1.75, 1.75); zahra(c, ZAH.night, { view: 'q', expr: blinkAt(t, 3.4) ? 'closed' : 'neutral', E: { brow: [-3, 2, 1.5] }, look: [-.2, .3] }); c.restore();
    });
    g.save(); g.beginPath(); g.rect(0, 0, W, 950); g.clip(); counter(g, 880, 80); g.restore();
    g.fillStyle = '#0a0614'; g.fillRect(0, 950, W, 20);
    nameCard(S, T.cardF[0], T.cardF[1], 'HANIF, 29', 'Barista · baru belajar agama', 'Merasa belum pantas', FCOL, 40);
    nameCard(S, T.cardS[0], T.cardS[1], 'ZAHRA, 27', 'Desainer grafis · 20 syarat', 'Belum ada yang lolos', SCOL, 1000);
  },

  cafe(S) {
    const { g, e, t, lt, u } = S, z = 1 + .06 * eio(u); Aref = S.A;
    for (const c of [g, e]) { c.translate(540, 900); c.scale(z, z); c.translate(-540, -900); }
    cafeBg(g, e, lt, 0, H);
    celLayer(S, c => { c.save(); c.translate(460, 1180); c.scale(2.6, 2.6); hanif(c, HAN.dawn, { view: 'q', expr: blinkAt(t, S0('cafe') + 2.2) ? 'closed' : (lt < 2 ? 'smile' : 'neutral'), E: lt < 2 ? {} : { lid: .3, brow: [-3, 3, 1] }, look: [.5, .4], wind: 0, rim: { c: '#ffb070', d: [2, -1] } }); c.restore(); });
    counter(g, 1460, 460);
    // steam from the cup
    for (let k = 0; k < 3; k++) { const yy = 1380 - ((lt * 60 + k * 50) % 150); airbrush(g, 250 + Math.sin(lt * 2 + k) * 14, yy, 26, 40, '#ffffff', .25 * (1 - (1380 - yy) / 150), .8); }
    label(g, 'KEDAI KOPI', 540, 1820, '#ffd2a8', 50, 'center'); tx('kdk', 'KEDAI KOPI', 340, 1760, 400, 80);
    return { lift: .02 };
  },

  masjid(S) {
    const { g, e, t, lt, u } = S, z = 1 + .07 * eio(u);
    for (const c of [g, e]) { c.translate(540, 1200); c.scale(z, z); c.translate(-540, -1200); }
    nightSky(g, e, 31);
    vgrad(g, 0, 1500, W, 420, [[0, '#2a2440'], [1, '#141024']]);
    mosque(g, e, 580, 1500, 1.0);
    // light spilling from the door onto the yard
    g.save(); g.globalCompositeOperation = 'lighter'; const gr = g.createLinearGradient(0, 1500, 0, 1900); gr.addColorStop(0, rgba('#ffe8c0', .28)); gr.addColorStop(1, rgba('#ffe8c0', 0)); g.fillStyle = gr; g.beginPath(); g.moveTo(566, 1500); g.lineTo(714, 1500); g.lineTo(820, 1920); g.lineTo(460, 1920); g.fill(); g.restore();
    celLayer(S, c => { figure2(c, HAN.night, 250, 1800, 2.4, 0, { armA: .08, peci: true }); });
    label(g, 'MASJID', 60, 160, '#fff0a0', 56); tx('msj', 'MASJID', 40, 100, 280, 80);
    return { lift: .03 };
  },

  bench(S) {
    const { g, e, t } = S, P = HAN.night;
    vgrad(g, 0, 0, W, H, [[0, '#0a0820'], [.55, '#1a1238'], [1, '#2a1a3a']]);
    // mosque wall with a lit arched window behind him
    g.fillStyle = '#d8d0e4'; g.fillRect(0, 0, W, 1450); g.fillStyle = rgba('#0a0820', .55); g.fillRect(0, 0, W, 1450);
    const A = new Path2D(); A.moveTo(600, 900); A.lineTo(600, 420); A.quadraticCurveTo(780, 200, 960, 420); A.lineTo(960, 900); A.closePath(); g.fillStyle = '#ffd890'; g.fill(A); e.fillStyle = rgba('#ffd890', .5); e.fill(A);
    g.fillStyle = '#6a5a4a'; g.fillRect(776, 330, 10, 570); g.fillRect(600, 640, 360, 10);
    g.fillStyle = '#2a2232'; g.fillRect(0, 1450, W, 470); g.fillStyle = '#4a3a4a'; g.fillRect(0, 1440, W, 14);
    celLayer(S, c => { c.translate(420, 1000); c.scale(2.9, 2.9);
      hanif(c, P, { view: 'side', expr: blinkAt(t, S0('bench') + 1.2) ? 'closed' : 'neutral', mouth: lips(t, 'R'), E: { lid: .42, brow: [-4, 3, 1.5] }, wind: 0, rim: { c: '#ffd890', d: [1.6, -1] } }); });
  },

  list(S) {
    const { g, e, t, lt } = S;
    vgrad(g, 0, 0, W, H, [[0, '#1a1a3a'], [1, '#2e2246']]);
    lamp(g, e, 160, 120, 30, '#ffd890', .8); airbrush(g, 300, 600, 700, 700, '#ffd890', .12, .9);
    const n = Math.min(20, Math.floor(clamp((lt - .4) / 5.0) * 20 + 1e-6) + (lt > .4 ? 1 : 0));
    paper(g, 60, 120, 960, 920, -.025, Math.min(20, n));
    if (n >= 20) { const k = Math.min(1, (lt - 5.6) * 6); if (k > 0) { g.save(); g.translate(800, 1080); g.rotate(-.08); g.scale(1.4 - .4 * k, 1.4 - .4 * k); g.globalAlpha = k; g.fillStyle = '#c0392b'; g.beginPath(); g.roundRect(-190, -54, 380, 108, 18); g.fill(); g.font = 'italic 900 62px Kanit'; g.textAlign = 'center'; g.fillStyle = '#ffffff'; g.fillText('20 SYARAT', 0, 22); g.restore(); if (k >= 1) tx('20s', '20 SYARAT', 600, 1020, 400, 120); } }
    celLayer(S, c => { c.save(); c.translate(300, 1690); c.scale(1.9, 1.9); zahra(c, ZAH.night, { view: 'q', expr: lt > 5.8 ? 'smile' : 'neutral', look: [.4, -.6], E: { brow: [-2, 1, 1] } }); c.restore(); });
    label(g, 'ZAHRA', 1020, 1840, SCOL, 58, 'right'); tx('zl', 'ZAHRA', 760, 1780, 280, 80);
    tx('lst', 'SYARAT CALON SUAMI', 60, 120, 960, 920, true);
  },

  zahra(S) {
    const { g, e, t, lt } = S, P = ZAH.night;
    vgrad(g, 0, 0, W, H, [[0, '#14142e'], [.6, '#2a2a4e'], [1, '#141224']]);
    cel(g, poly([[560, 160], [1040, 160], [1040, 900], [560, 900]]), { f: '#0a0a2a', l: '#3a2a40', lw: 10 });
    g.save(); g.beginPath(); g.rect(570, 170, 460, 720); g.clip(); g.drawImage(S.A.sky.c, -lt * 10 - 600, 890 - S.A.sky.h); e.save(); e.beginPath(); e.rect(570, 170, 460, 720); e.clip(); e.drawImage(S.A.sky.e, -lt * 10 - 600, 890 - S.A.sky.h); e.restore(); g.restore();
    g.fillStyle = '#3a2a40'; g.fillRect(795, 160, 10, 740); g.fillRect(560, 520, 480, 10);
    // three CVs, each stamped "TIDAK LOLOS"
    [[.3, 90, 180, -.08], [1.0, 170, 300, .05], [1.7, 110, 430, -.03]].forEach(([at, x, y, r], i) => { if (lt < at) return; const k = Math.min(1, (lt - at) * 6);
      g.save(); g.translate(x + 180, y + 110); g.rotate(r); g.fillStyle = '#f4efe0'; g.fillRect(-180, -110, 360, 220); g.strokeStyle = '#3a2a20'; g.lineWidth = 3; g.strokeRect(-180, -110, 360, 220);
      g.fillStyle = '#d8d2bc'; for (let j = 0; j < 4; j++) g.fillRect(-150, -80 + j * 36, 240 - j * 30, 14);
      if (lt > at + .35) { const s = Math.min(1, (lt - at - .35) * 8); g.rotate(-.2); g.scale(1.6 - .6 * s, 1.6 - .6 * s); g.globalAlpha = s; g.strokeStyle = '#c0392b'; g.lineWidth = 7; g.strokeRect(-150, 10, 300, 74); g.fillStyle = '#c0392b'; g.font = 'italic 900 50px Kanit'; g.textAlign = 'center'; g.fillText('TIDAK LOLOS', 0, 66); }
      g.restore(); if (lt > at + .5) tx('tl' + i, 'TIDAK LOLOS', x, y, 360, 220, true); });
    lamp(g, e, 140, 980, 30, '#ffc880', .6);
    celLayer(S, c => { c.translate(470, 1200); c.scale(2.6, 2.6);
      zahra(c, P, { view: 'side', expr: blinkAt(t, S0('zahra') + 1.4) ? 'closed' : 'neutral', mouth: lips(t, 'N'), E: { lid: .3, brow: [-4, 3, 1] }, rim: { c: '#b0c8ff', d: [1.6, -1] } }); });
  },

  kelas(S) {
    const { g, e, t, lt } = S;
    vgrad(g, 0, 0, W, H, [[0, '#0a0820'], [1, '#1a1030']]);
    bokeh(g, e, 23, 22, ['#ffd890', '#7ae8dc', '#8fdcff'], 0, H, [40, 140], .3, lt * 30);
    const tip = lt > (LINES[9].t - S0('kelas')) - .2;
    celLayer(S, c => {
      phone(c, null, 540, 900, 640, 1140, .03, '#f4efe0', { draw: (cc, x, y, w, h) => {
        appHead(cc, x, y, w, '', h); cc.fillStyle = GREEN; cc.font = '700 44px "Barlow SC"'; cc.textAlign = 'center'; cc.fillText('Belajar & Tumbuh', x + w / 2, y + 128);
        cc.fillStyle = ORANGE; cc.font = '700 34px "Barlow SC"'; cc.fillText('Kelas Pranikah', x + w / 2, y + 186);
        [['Komunikasi', 1], ['Keuangan', 2], ['Peran suami & istri', 3]].forEach(([s], i) => { const yy = y + 230 + i * 112, k = eio(seg(lt, .8 + i * .5, 1.6 + i * .5));
          cc.fillStyle = '#ffffff'; cc.fillRect(x + 22, yy, w - 44, 92); cc.strokeStyle = GREEN; cc.lineWidth = 2; cc.strokeRect(x + 22, yy, w - 44, 92);
          cc.fillStyle = '#20302a'; cc.font = '600 34px "Barlow SC"'; cc.textAlign = 'left'; cc.fillText(s, x + 44, yy + 44);
          cc.fillStyle = '#e8e2cc'; cc.fillRect(x + 44, yy + 62, w - 88, 14); cc.fillStyle = GREEN; cc.fillRect(x + 44, yy + 62, (w - 88) * k * (i === 0 ? 1 : i === 1 ? .6 : .3), 14); });
        if (tip) { const a = seg(lt, LINES[9].t - S0('kelas') - .2, LINES[9].t - S0('kelas') + .15), bx = x + 18, by = y + 600, bw = w - 36;
          cc.globalAlpha = a; cc.fillStyle = '#ffe8dc'; cc.beginPath(); cc.roundRect(bx, by, bw, 300, 20); cc.fill(); cc.strokeStyle = ORANGE; cc.lineWidth = 4; cc.stroke();
          cc.fillStyle = ORANGE; cc.font = '700 30px "Barlow SC"'; cc.textAlign = 'left'; cc.fillText('Pendamping Pranikah', bx + 24, by + 50);
          cc.fillStyle = '#2a2a3a'; cc.font = '600 38px "Barlow SC"'; ['Tak perlu sempurna', 'untuk mulai. Yang penting', 'mau belajar.'].forEach((s, i) => cc.fillText(s, bx + 24, by + 112 + i * 56)); cc.globalAlpha = 1; }
      } });
      handHold(c, HAN.night, 340, 1380, 3.2, -.2);
    });
    e.fillStyle = rgba('#c0d8ff', .08); e.fillRect(250, 360, 580, 1080);
    label(g, 'HANIF', 540, 250, FCOL, 58, 'center'); tx('lbH', 'HANIF', 400, 190, 280, 80);
    tx('kls', 'Belajar & Tumbuh Kelas Pranikah Pendamping Pranikah Tak perlu sempurna', 220, 330, 640, 1140, true);
  },

  cermin(S) {
    const { g, e, t, lt } = S;
    vgrad(g, 0, 0, W, H, [[0, '#1a1236'], [1, '#3a1e46']]);
    bokeh(g, e, 44, 20, ['#ffd890', '#ff9ab0', '#8fdcff'], 0, H, [40, 120], .28);
    const ui = (c, x, y, w, h) => {
      appHead(c, x, y, w, 'Cermin Diri', h);
      c.fillStyle = GREEN; c.font = '700 36px "Barlow SC"'; c.textAlign = 'center'; c.fillText('Pranikah', x + w / 2, y + 176);
      c.fillStyle = ORANGE; c.font = '700 30px "Barlow SC"'; c.fillText('8 pilar kesiapan', x + w / 2, y + 226);
      ['Kematangan emosional', 'Kesiapan finansial', 'Kedewasaan spiritual', 'Kemampuan komunikasi'].forEach((s, i) => { const yy = y + 270 + i * 80, on = lt > 1.2 && i <= Math.floor((lt - 1.2) * 1.4); c.fillStyle = on ? '#e4efe8' : '#ffffff'; c.fillRect(x + 20, yy, w - 40, 64); c.strokeStyle = GREEN; c.lineWidth = 2; c.strokeRect(x + 20, yy, w - 40, 64); c.fillStyle = GREEN; c.font = '600 30px "Barlow SC"'; c.textAlign = 'left'; c.fillText(s, x + 34, yy + 42); if (on) { c.fillStyle = ORANGE; c.textAlign = 'right'; c.font = '700 34px "Barlow SC"'; c.fillText('✓', x + w - 30, yy + 44); } });
      const a = seg(lt, 3.6, 4.0); c.globalAlpha = a; c.fillStyle = '#ffe8dc'; c.fillRect(x + 14, y + 610, w - 28, 150); c.fillStyle = '#2a2a3a'; c.font = '700 32px "Barlow SC"'; c.textAlign = 'center'; c.fillText('Seberapa siap', x + w / 2, y + 670); c.fillStyle = ORANGE; c.fillText('DIRIMU?', x + w / 2, y + 716); c.globalAlpha = 1;
    };
    celLayer(S, c => { phone(c, null, 540, 900, 600, 1080, .03, CREAM, { draw: ui }); handHold(c, ZAH.night, 640, 1330, 3.0, .3); });
    e.fillStyle = rgba('#fff4d8', .07); e.fillRect(270, 380, 540, 1040);
    label(g, 'ZAHRA', 540, 250, SCOL, 58, 'center'); tx('lbZ', 'ZAHRA', 400, 190, 280, 80);
    tx('cm', 'siapnikah.id Cermin Diri Pranikah 8 pilar kesiapan Seberapa siap DIRIMU?', 0, 0, W, H, true);
  },

  coret(S) {
    const { g, e, t, lt } = S, z = lerp(1, 1.06, eio(S.u));
    vgrad(g, 0, 0, W, H, [[0, '#1a1a3a'], [1, '#2e2246']]);
    lamp(g, e, 160, 120, 30, '#ffd890', .8); airbrush(g, 300, 600, 700, 700, '#ffd890', .12, .9);
    for (const c of [g, e]) { c.translate(540, 700); c.scale(z, z); c.translate(-540, -700); }
    const order = LIST.map((_, i) => i).filter(i => !KEEP.includes(i));
    const t3 = LINES[12].t - S0('coret');
    paper(g, 60, 160, 960, 920, .015, 20, i => { const o = order.indexOf(i); return o < 0 ? 0 : seg(lt, .4 + o * .17, .55 + o * .17); }, i => KEEP.includes(i) ? eio(seg(lt, t3 + KEEP.indexOf(i) * .35, t3 + .4 + KEEP.indexOf(i) * .35)) : 0);
    const k = Math.min(1, (lt - t3 - 1.2) * 6);
    if (k > 0) { g.save(); g.translate(540, 1320); g.scale(1.4 - .4 * k, 1.4 - .4 * k); g.globalAlpha = k; g.fillStyle = rgba(CREAM, .96); g.beginPath(); g.roundRect(-440, -180, 880, 360, 24); g.fill(); g.strokeStyle = ORANGE; g.lineWidth = 8; g.stroke();
      g.textAlign = 'center'; g.font = 'italic 900 64px Kanit'; g.fillStyle = ORANGE; g.fillText('TINGGAL 3', 0, -90); g.font = '700 46px "Barlow SC"'; g.fillStyle = GREEN; ['Salat terjaga', 'Jujur', 'Mau terus belajar'].forEach((s, i) => g.fillText(s, 0, -16 + i * 62)); g.restore();
      if (k >= 1) { tx('t3', 'TINGGAL 3', 100, 1140, 880, 120); tx('t3b', 'Salat terjaga Jujur Mau terus belajar', 100, 1260, 880, 240, true); } }
    label(g, 'ZAHRA', 540, 1780, SCOL, 58, 'center'); tx('zl2', 'ZAHRA', 400, 1720, 280, 80);
    tx('lst2', 'SYARAT CALON SUAMI', 0, 0, W, 1100, true);
  },

  total(S) {
    const { g, e, t, lt } = S, fr = Math.floor(lt * 24);
    if (fr < 2) {
      g.fillStyle = '#ffffff'; g.fillRect(0, 0, W, H); speedLines(g, fr, { type: 'radial', cx: 540, cy: 900, n: 120, col: '#000000', a: .9 });
      celLayer(S, c => { c.translate(540, 1000); c.scale(3, 3); zahra(c, ZAH.sil, { view: 'q', expr: 'surprised' }); }, { occlude: false });
      return { power: 1 };
    }
    vgrad(g, 0, 0, W, H, [[0, '#1e8a66'], [.55, '#7fd0a8'], [1, '#ffe6a8']]);
    speedLines(g, f12(t), { type: 'radial', cx: 540, cy: 520, n: 110, col: '#ffffff', a: .55 }); speedLines(e, f12(t), { type: 'radial', cx: 540, cy: 520, n: 40, col: '#fff0c0', a: .3 });
    const bounce = Math.abs(Math.sin(lt * 7)) * 30 * Math.exp(-lt * 1.5);
    celLayer(S, c => { c.translate(560, 1200 - bounce); c.scale(2.7, 2.7); zahra(c, ZAH.day, { view: 'q', expr: lt > 3.0 ? 'smile' : 'smileopen', wind: .3, ph: (f12(t) % 4) / 4 }); });
    g.save(); g.textAlign = 'center'; g.font = 'italic 800 76px Kanit'; g.lineJoin = 'round'; g.strokeStyle = '#120830'; g.lineWidth = 12; g.strokeText('YANG SEMPURNA?', 540, 190); g.fillStyle = '#ffd2d2'; g.fillText('YANG SEMPURNA?', 540, 190);
    const k = seg(lt, .5, .9); g.strokeStyle = ORANGE; g.lineWidth = 14; g.beginPath(); g.moveTo(230, 164); g.lineTo(230 + 620 * k, 164); g.stroke(); g.restore();
    const sc = Math.min(1, .5 + lt * 3), y = 420;
    for (const [txt, yy] of [['MAU', y], ['BELAJAR', y + 130]]) {
      g.save(); g.translate(540, yy); g.scale(sc, sc); g.textAlign = 'center'; g.font = 'italic 900 124px Kanit'; g.lineJoin = 'round';
      const gr = g.createLinearGradient(0, -115, 0, 10); gr.addColorStop(0, '#e8f6ff'); gr.addColorStop(.46, '#7fe0c8'); gr.addColorStop(.5, '#ffffff'); gr.addColorStop(.54, '#105C43'); gr.addColorStop(.8, '#ff8a6a'); gr.addColorStop(1, '#ffd08a');
      g.strokeStyle = '#08120e'; g.lineWidth = 22; g.strokeText(txt, 0, 0); g.strokeStyle = ORANGE; g.lineWidth = 8; g.strokeText(txt, 0, 0); g.fillStyle = gr; g.fillText(txt, 0, 0); g.restore();
      e.save(); e.translate(540, yy); e.scale(sc, sc); e.textAlign = 'center'; e.font = 'italic 900 124px Kanit'; e.strokeStyle = rgba(ORANGE, .8); e.lineWidth = 14; e.strokeText(txt, 0, 0); e.restore();
    }
    if (lt > .9) { const a = seg(lt, .9, 1.2); g.save(); g.globalAlpha = a; g.fillStyle = rgba('#0a0614', .8); g.beginPath(); g.roundRect(170, 630, 740, 90, 12); g.fill(); g.strokeStyle = '#fff0a0'; g.lineWidth = 3; g.stroke();
      g.font = '700 46px "Barlow SC"'; g.fillStyle = '#fff0a0'; g.textAlign = 'center'; g.fillText('Bukan sempurna, tapi tumbuh', 540, 692); g.restore(); if (a >= 1) tx('sisa', 'Bukan sempurna, tapi tumbuh', 170, 630, 740, 90); }
    if (lt < .4) flare(e, 860, 300, 1 - lt * 2, '#fff0c0', { ghosts: false, streak: 900 });
    if (lt > .3) tx('tot', 'YANG SEMPURNA? MAU BELAJAR', 40, 100, 1000, 500);
  },

  subuh(S) {
    const { g, e, t, lt, u } = S, z = 1 + .05 * eio(u);
    for (const c of [g, e]) { c.translate(540, 1000); c.scale(z, z); c.translate(-540, -1000); }
    vgrad(g, 0, 0, W, H, [[0, '#e8e0f0'], [.6, '#c8b8d8'], [1, '#8a6a7a']]);
    // arched windows with the dawn sky
    for (const x of [140, 540, 940]) { const A = new Path2D(); A.moveTo(x - 120, 900); A.lineTo(x - 120, 380); A.quadraticCurveTo(x, 200, x + 120, 380); A.lineTo(x + 120, 900); A.closePath();
      g.save(); g.clip(A); vgrad(g, x - 120, 220, 240, 680, [[0, '#4a5aa8'], [.5, '#e88aa0'], [1, '#ffd0a0']]); g.restore(); g.strokeStyle = '#6a4a5a'; g.lineWidth = 10; g.stroke(A); e.fillStyle = rgba('#ffc8b0', .25); e.fill(A); }
    // carpet rows
    vgrad(g, 0, 1300, W, 620, [[0, '#a83a3a'], [1, '#6a1e24']]); for (let yy = 1340; yy < H; yy += 120) { g.fillStyle = '#d8a050'; g.fillRect(0, yy, W, 8); }
    celLayer(S, c => {
      c.save(); c.translate(540, 1060); c.scale(-2.5, 2.5); hanif(c, HAN.day, { view: 'q', expr: speaking(t, 'R') ? 'neutral' : 'smile', mouth: lips(t, 'R'), E: { lid: .35 }, look: [.1, .9], wind: 0 }); c.restore();
      mushaf(c, 540, 1560, 2.4);
    });
    label(g, 'SUBUH', 60, 160, '#5a2a5a', 56); tx('sbh', 'SUBUH', 40, 100, 260, 80);
    return { lift: .04, tint: [1.03, 1, 1.02] };
  },

  ibu(S) {
    const { g, e, t, lt } = S;
    livingRoom(g, e, lt);
    const smile = lt > 4.6;
    celLayer(S, c => {
      c.save(); c.translate(820, 1080); c.scale(-2.2, 2.2); zahra(c, IBU.day, { view: 'q', expr: speaking(t, 'I') ? 'neutral' : (smile ? 'smile' : 'neutral'), mouth: lips(t, 'I'), E: { lid: .25 }, look: [.5, 0] }); c.restore();
      c.save(); c.translate(300, 1150); c.scale(2.2, 2.2); zahra(c, ZAH.day, { view: 'q', expr: lt > 1.0 ? 'smile' : 'neutral', look: [.5, .1] }); c.restore();
    });
    label(g, 'IBU ZAHRA', 1040, 1500, '#d8a0c8', 50, 'right'); tx('ibz', 'IBU ZAHRA', 720, 1440, 330, 80);
    return { lift: .03, tint: [1.03, 1, .96] };
  },

  cv(S) {
    const { lt } = S;
    const ui = (who, head, l1, l2) => (c, x, y, w, h) => {
      appHead(c, x, y, w, 'CV Taaruf', h);
      c.fillStyle = '#2a2a3a'; c.font = '600 28px "Barlow SC"'; c.textAlign = 'center'; c.fillText(who, x + w / 2, y + 176);
      for (let i = 0; i < 3; i++) { c.fillStyle = '#d8d2bc'; c.fillRect(x + 30, y + 210 + i * 40, w - 60 - (i % 2) * 50, 16); }
      const on = lt > 1.0; c.fillStyle = on ? '#e4efe8' : '#ffffff'; c.fillRect(x + 18, y + 350, w - 36, 210); c.strokeStyle = on ? ORANGE : GREEN; c.lineWidth = on ? 4 : 2; c.strokeRect(x + 18, y + 350, w - 36, 210);
      c.fillStyle = GREEN; c.font = '700 28px "Barlow SC"'; c.fillText(head, x + w / 2, y + 398);
      c.fillStyle = '#2a2a3a'; c.font = '600 27px "Barlow SC"'; c.fillText(l1, x + w / 2, y + 452); c.fillText(l2, x + w / 2, y + 494);
      if (lt > 2.6) { c.fillStyle = GREEN; c.font = '700 28px "Barlow SC"'; c.fillText('Tersimpan', x + w / 2, y + 620); }
    };
    twoPhones(S, ui('Hanif, 29', 'Tentang agama', 'Baru belajar mengaji,', 'rutin tiap Subuh.'), ui('Zahra, 27', 'Kriteria', 'Salat terjaga, jujur,', 'mau terus belajar.'));
    TX.push({ id: 'cvui', text: 'CV Taaruf Tentang agama Baru belajar mengaji Kriteria Salat terjaga jujur mau terus belajar', x0: 0, y0: 0, x1: W, y1: H, pass: true });
  },

  notify(S) {
    const { t } = S;
    const pings = T.notify.map(x => seg(t, x, x + .35));
    const ui = k => (c, x, y, w, h) => {
      appHead(c, x, y, w, 'Tertarik padamu', h);
      c.fillStyle = '#d8d2bc'; for (let i = 0; i < 5; i++) c.fillRect(x + 30, y + 190 + i * 50, w - 60 - (i % 2) * 60, 16);
      const p = pings[k]; if (p > 0) { const yy = y - 120 + 260 * Math.min(1, p * 1.3); c.fillStyle = '#ffffff'; c.fillRect(x + 10, yy, w - 20, 130); c.strokeStyle = ORANGE; c.lineWidth = 4; c.strokeRect(x + 10, yy, w - 20, 130);
        c.fillStyle = ORANGE; c.beginPath(); c.arc(x + 42, yy + 64, 14, 0, TAU); c.fill(); c.fillStyle = '#2a2a3a'; c.textAlign = 'left'; c.font = '700 29px "Barlow SC"'; c.fillText(k ? 'Hanif tertarik' : 'Zahra tertarik', x + 66, yy + 54); c.font = '600 24px "Barlow SC"'; c.fillText('dengan CV taarufmu', x + 66, yy + 94); c.textAlign = 'center'; }
    };
    twoPhones(S, ui(0), ui(1));
    if (t > T.notify[0] + .05) tx('nt', 'Zahra tertarik. Hanif tertarik.', 80, 420, 920, 980);
  },

  taaruf(S) {
    const { g, e, t, lt, u } = S, z = 1 + .05 * eio(u);
    for (const c of [g, e]) { c.translate(540, 1000); c.scale(z, z); c.translate(-540, -1000); }
    vgrad(g, 0, 0, W, H, [[0, '#f6dcb8'], [.6, '#e8c09a'], [1, '#a8785a']]);
    cel(g, poly([[300, 140], [780, 140], [780, 640], [300, 640]]), { f: '#cfe8f4', l: '#6a4a32', lw: 10 }); airbrush(g, 540, 380, 220, 160, '#ffffff', .6, .8); g.fillStyle = '#6a4a32'; g.fillRect(535, 140, 10, 500);
    for (const x of [230, 790]) cel(g, poly([[x, 120], [x + 60, 120], [x + 70, 700], [x - 10, 700]]), { f: '#ff9a7a', s: '#d8705a', so: [6, 0], l: '#5a2414', lw: 3 });
    cel(g, poly([[300, 1100], [780, 1100], [800, 1300], [280, 1300]]), { f: '#7a8a6a', s: '#5a6a4a', so: [0, -14], l: '#2a3020', lw: 3 });
    celLayer(S, c => { figure2(c, AYAH.day, 520, 1380, 1.9, 0, { sit: true, peci: true, armA: -.4 }); });
    cel(g, poly([[60, 1300], [1020, 1300], [1060, 1420], [20, 1420]]), { f: '#8a5a3a', s: '#5a3a22', so: [0, -18], h: '#b88a5a', ho: [0, 4], l: '#3a2210', lw: 3 });
    g.fillStyle = '#5a3a22'; g.fillRect(20, 1420, 1040, 500);
    celLayer(S, c => {
      for (const [x, col] of [[360, SCOL], [720, FCOL]]) { cel(c, poly([[x - 40, 1230], [x + 40, 1230], [x + 32, 1310], [x - 32, 1310]]), { f: '#f4f2ec', s: '#c8c0b0', so: [-6, 0], l: '#4a4238', lw: 2.4 }); c.fillStyle = col; c.fillRect(x - 40, 1250, 80, 10); }
      c.save(); c.translate(190, 960); c.scale(1.65, 1.65); zahra(c, ZAH.day, { view: 'q', expr: speaking(t, 'N') || lt > 5.4 ? 'smile' : 'neutral', mouth: lips(t, 'N'), look: [.6, .1] }); c.restore();
      c.save(); c.translate(890, 975); c.scale(-1.65, 1.65); hanif(c, HAN.day, { view: 'q', expr: lt > 4.2 ? 'smile' : 'neutral', mouth: lips(t, 'R'), wind: .05, look: [.6, 0] }); c.restore();
    });
    label(g, 'AYAH ZAHRA', 540, 800, '#2e7a4a', 46, 'center'); tx('ay', 'AYAH ZAHRA', 330, 750, 420, 70);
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
  add('aircon', 0, { d: S0('cafe') }); add('crowd', S0('cafe'), { d: S0('masjid') - S0('cafe') }); add('tick', S0('cafe') + 1.2); add('tick', S0('cafe') + 2.9);
  add('wind', S0('masjid'), { d: S0('list') - S0('masjid') }); add('step', S0('masjid') + .8); add('step', S0('masjid') + 1.3);
  add('carin', S0('list'), { d: S0('kelas') - S0('list') }); for (let i = 1; i < 20; i++) add('tap', S0('list') + .4 + i * .25);
  add('thunk', S0('list') + 5.6);
  for (const k of [.3, 1.0, 1.7]) add('thunk', S0('zahra') + k + .35);
  add('tap', S0('kelas') + .8); add('tap', S0('kelas') + 1.3); add('tap', S0('kelas') + 1.8); add('ping', LINES[9].t - .2);
  add('tap', S0('cermin') + 1.2); add('tap', S0('cermin') + 1.9); add('tap', S0('cermin') + 2.6); add('ping', S0('cermin') + 3.6);
  for (let o = 0; o < 17; o++) add('tick', S0('coret') + .4 + o * .17);
  for (let k = 0; k < 3; k++) add('ping', LINES[12].t + k * .35); add('thunk', LINES[12].t + 1.2);
  add('silence', T.silence, { d: .4 });
  add('impact', T.hit); add('whoosh', T.hit - .25);
  add('birds', S0('subuh'), { d: S0('ibu') - S0('subuh') });
  add('birds', S0('ibu'), { d: S0('cv') - S0('ibu') });
  add('tap', S0('cv') + 2.6);
  T.notify.forEach(x => add('notify', x));
  add('birds', S0('taaruf'), { d: S0('endcard') - S0('taaruf') });
  add('brass', T.title);
  return s;
})();
