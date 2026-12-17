// "Luka Itu Bukan Takdirmu" — one function per shot. S = { t, lt, u, d, g (colour), e (emissive), A (plates) }
import { canvas, W, H, TAU, rgba, mix, vgrad, airbrush, rng, hash, poly, path, cel, line, LWK } from './cel.js';
import { skylinePlate } from './bg.js';
import { speedLines, flare, lamp } from './fx.js';
import { ARY, LAR, AYAH, IBU, TAN, KID, arya, laras, phone, handHold, figure, figure2 } from './chars.js';
import { rain } from './fx.js';
import { T, S0, q8, LINES, shotAt } from './story.js';

const f12 = t => Math.floor(t * 12 + 1e-6);
const f8 = t => Math.floor(t * 8 + 1e-6);
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const seg = (t, a, b) => clamp((t - a) / (b - a));
const eio = t => { t = clamp(t); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
const lerp = (a, b, t) => a + (b - a) * t;
const GREEN = '#105C43', CREAM = '#F8F4E3', ORANGE = '#F04E30';
const FCOL = '#ffa86a', SCOL = '#c8a8ff';   // Arya amber, Laras lilac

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
    phone(c, null, 285, 980, 420, 800, -.05, CREAM, { draw: uiF }); handHold(c, ARY.night, 220, 1330, 2.4, -.3);
    phone(c, null, 795, 940, 420, 800, .05, CREAM, { draw: uiS }); handHold(c, LAR.night, 870, 1290, 2.4, .3);
  });
  e.fillStyle = rgba('#fff4d8', .07); e.fillRect(95, 600, 380, 760); e.fillRect(605, 560, 380, 760);
  label(g, 'ARYA', 285, 520, FCOL, 58, 'center'); label(g, 'LARAS', 795, 480, SCOL, 58, 'center');
  tx('lbl', 'ARYA LARAS', 100, 420, 880, 120);
}

// a warm family living room (arisan): framed photos, curtain, snack table
function livingRoom(g, e, lt) {
  vgrad(g, 0, 0, W, H, [[0, '#f4d2b0'], [.6, '#e4b48e'], [1, '#9a6a4e']]);
  for (const [x, y, w, h, col] of [[120, 220, 200, 150, '#b8d8c8'], [380, 180, 160, 210, '#f0c8a0'], [600, 240, 220, 140, '#c8c0e8']]) cel(g, poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]]), { f: col, s: mix(col, '#000000', .2), so: [-8, -8], l: '#5a3a22', lw: 6 });
  for (const x of [880]) cel(g, poly([[x, 100], [x + 120, 100], [x + 140, 900], [x - 10, 900]]), { f: '#c86a5a', s: '#9a4a3a', so: [10, 0], l: '#4a1a10', lw: 3 });
  lamp(g, e, 960, 120, 30, '#ffd890', .7);
  bokeh(g, e, 71, 10, ['#ffe0a0', '#ffb0a0'], 0, 900, [30, 80], .18, lt * 10);
}

export const SHOT = {

  intro(S) {
    const { g, e, t, lt } = S;
    // top: Arya at dusk over the city / bottom: Laras at a family gathering
    g.save(); g.beginPath(); g.rect(0, 0, W, 950); g.clip(); e.save(); e.beginPath(); e.rect(0, 0, W, 950); e.clip();
    vgrad(g, 0, 0, W, 950, [[0, '#1a1650'], [.6, '#6a3a7a'], [1, '#e07a6a']]);
    g.drawImage(S.A.skyDusk.c, -lt * 30, 950 - S.A.skyDusk.h); e.drawImage(S.A.skyDusk.e, -lt * 30, 950 - S.A.skyDusk.h);
    g.restore(); e.restore();
    g.save(); g.beginPath(); g.rect(0, 970, W, 950); g.clip(); e.save(); e.beginPath(); e.rect(0, 970, W, 950); e.clip();
    vgrad(g, 0, 970, W, 950, [[0, '#f4d2b0'], [1, '#c8906a']]);
    for (const [x, col] of [[80, '#b8d8c8'], [300, '#c8c0e8']]) cel(g, poly([[x, 1120], [x + 170, 1120], [x + 170, 1260], [x, 1260]]), { f: col, s: mix(col, '#000000', .2), so: [-6, -6], l: '#5a3a22', lw: 5 });
    bokeh(g, e, 12, 10, ['#ffe0a0', '#ffb0a0'], 1000, 1500, [30, 80], .25, lt * 20);
    g.restore(); e.restore();
    celLayer(S, c => {
      c.save(); c.beginPath(); c.rect(0, 0, W, 950); c.clip(); c.translate(700, 560); c.scale(1.75, 1.75); arya(c, ARY.dawn, { view: 'q', expr: 'neutral', E: { brow: [-3, 2, 1.5] }, look: [-.2, .2], wind: .1 }); c.restore();
      c.save(); c.beginPath(); c.rect(0, 970, W, 950); c.clip(); c.translate(720, 1440); c.scale(1.75, 1.75); laras(c, LAR.day, { view: 'q', expr: blinkAt(t, 3.4) ? 'closed' : 'neutral', E: { brow: [-3, 2, 1.5] }, look: [-.2, .3] }); c.restore();
    });
    g.fillStyle = '#0a0614'; g.fillRect(0, 950, W, 20);
    nameCard(S, T.cardF[0], T.cardF[1], 'ARYA, 30', 'Montir · orang tua bercerai', 'Takut mengulang luka', FCOL, 40);
    nameCard(S, T.cardS[0], T.cardS[1], 'LARAS, 28', 'Staf apotek · selalu ditanya', '"Kapan nikah?"', SCOL, 1000);
  },

  memory(S) {
    const { g, e, t, lt, u } = S, z = 1 + .05 * eio(u);
    for (const c of [g, e]) { c.translate(540, 1000); c.scale(z, z); c.translate(-540, -1000); }
    vgrad(g, 0, 0, W, H, [[0, '#3a2e3a'], [.6, '#5a4a4a'], [1, '#2a2026']]);
    // rainy window left, open door right with light spilling in
    cel(g, poly([[80, 260], [420, 260], [420, 760], [80, 760]]), { f: '#2a3a5a', l: '#2a1a12', lw: 10 }); g.fillStyle = '#2a1a12'; g.fillRect(244, 260, 10, 500); g.fillRect(80, 505, 340, 10);
    g.save(); g.beginPath(); g.rect(80, 260, 340, 500); g.clip(); rain(g, null, f8(t), { n: 60, a: .5, len: [30, 70] }); g.restore();
    cel(g, poly([[640, 380], [960, 380], [960, 1480], [640, 1480]]), { f: '#1a1218', l: '#2a1a12', lw: 10 });
    const open = eio(seg(lt, 0, 1.6)); const dw = 320 * open;
    g.fillStyle = '#ffe8c0'; g.fillRect(960 - dw, 380, dw, 1100); e.fillStyle = rgba('#ffe8c0', .6); e.fillRect(960 - dw, 380, dw, 1100);
    g.save(); g.globalCompositeOperation = 'lighter'; const gr = g.createLinearGradient(0, 1480, 0, 1900); gr.addColorStop(0, rgba('#ffe8c0', .3)); gr.addColorStop(1, rgba('#ffe8c0', 0)); g.fillStyle = gr; g.beginPath(); g.moveTo(960 - dw, 1480); g.lineTo(960, 1480); g.lineTo(1000, 1920); g.lineTo(700 - dw * .5, 1920); g.fill(); g.restore();
    vgrad(g, 0, 1480, W, H - 1480, [[0, '#4a3a3a'], [1, '#1e1418']]);
    celLayer(S, c => {
      // the parent leaving: a silhouette walking out through the light
      const px = 800 + seg(lt, .6, 4.2) * 180, pa = 1 - seg(lt, 3.4, 4.2);
      if (pa > 0) { c.save(); c.globalAlpha = pa; figure(c, ARY.sil, px, 1480, 3.6, (f8(t) % 8) / 8, {}); cel(c, poly([[px - 120, 1480], [px - 40, 1480], [px - 40, 1380], [px - 120, 1380]]), { f: '#1a141e', l: '#06040a', lw: 2 }); c.restore(); }
      // the boy, watching
      figure(c, KID.day, 300, 1640, 2.6, 0, { armA: .1 });
    });
    label(g, '18 TAHUN LALU', 60, 160, '#ffe0a0', 56);
    tx('ago', '18 TAHUN LALU', 40, 100, 480, 80);
    return { sat: .35, tint: [1.08, .97, .8], lift: .06 };
  },

  garage(S) {
    const { g, e, t, lt, u } = S, z = 1 + .06 * eio(u);
    for (const c of [g, e]) { c.translate(540, 900); c.scale(z, z); c.translate(-540, -900); }
    vgrad(g, 0, 0, W, H, [[0, '#2a2236'], [.5, '#5a3a3a'], [1, '#22182a']]);
    // big open shutter with dusk outside
    cel(g, poly([[60, 120], [1020, 120], [1020, 760], [60, 760]]), { f: '#ff9a6a', l: '#1a1218', lw: 10 });
    vgrad(g, 70, 130, 940, 620, [[0, '#6a3a7a'], [.6, '#e07a6a'], [1, '#ffc08a']]); e.fillStyle = rgba('#ffb070', .35); e.fillRect(70, 130, 940, 620);
    g.drawImage(S.A.skyDusk.c, -lt * 12, 760 - S.A.skyDusk.h * .5, S.A.skyDusk.c.width, S.A.skyDusk.h * .5);
    for (let k = 0; k < 6; k++) { g.fillStyle = '#3a3040'; g.fillRect(60, 120 + k * 22, 960, 10); }
    // pegboard with tools + tyre stack
    g.fillStyle = '#4a3a3a'; g.fillRect(0, 760, W, 520);
    for (let i = 0; i < 7; i++) line(g, [[110 + i * 130, 840], [110 + i * 130, 960 + (i % 3) * 30]], '#a8b0c0', 10);
    for (let k = 0; k < 3; k++) { const T2 = new Path2D(); T2.ellipse(880, 1180 - k * 90, 140, 50, 0, 0, TAU); cel(g, T2, { f: '#222028', s: '#141218', so: [0, 10], h: '#4a4858', ho: [0, -6], l: '#06060a', lw: 3 }); }
    vgrad(g, 0, 1280, W, H - 1280, [[0, '#3a3240'], [1, '#18121e']]);
    celLayer(S, c => {
      c.save(); c.translate(500, 1180); c.scale(2.6, 2.6); arya(c, ARY.dawn, { view: 'q', expr: blinkAt(t, S0('garage') + 2.6) ? 'closed' : 'neutral', E: { lid: .35, brow: [-3, 3, 1] }, look: [-.5, .4], wind: .05, rim: { c: '#ffb070', d: [-2, -1] } }); c.restore();
    });
    label(g, 'BENGKEL', 540, 1820, '#ffd2a8', 50, 'center');
    tx('bkl', 'BENGKEL', 380, 1760, 320, 80);
    flare(e, 900, 300, .3, '#ffd8a0', { ghosts: false, streak: 300 });
    return { lift: .02 };
  },

  bench(S) {
    const { g, e, t, lt } = S, P = ARY.night;
    vgrad(g, 0, 0, W, H, [[0, '#0a0820'], [.55, '#1a1238'], [1, '#2a1a3a']]);
    // a single hanging bulb
    line(g, [[700, 0], [700, 300]], '#2a2a3a', 4); lamp(g, e, 700, 320, 34, '#ffd890', 1); airbrush(g, 700, 600, 600, 700, '#ffd890', .12, .9);
    for (let i = 0; i < 5; i++) line(g, [[80 + i * 70, 500], [80 + i * 70, 640]], '#5a5a70', 8);
    g.fillStyle = '#2a2232'; g.fillRect(0, 1450, W, 470); g.fillStyle = '#4a3a4a'; g.fillRect(0, 1440, W, 14);
    celLayer(S, c => { c.translate(480, 1000); c.scale(2.9, 2.9);
      arya(c, P, { view: 'side', expr: blinkAt(t, S0('bench') + 1.2) ? 'closed' : 'neutral', mouth: lips(t, 'R'), E: { lid: .42, brow: [-4, 3, 1.5] }, wind: 0, rim: { c: '#ffd890', d: [1.6, -1] } }); });
  },

  family(S) {
    const { g, e, t, lt } = S;
    livingRoom(g, e, lt);
    celLayer(S, c => {
      c.save(); c.translate(320, 1150); c.scale(2.2, 2.2); laras(c, LAR.day, { view: 'q', expr: 'neutral', E: { lid: .2, brow: [-4, 3, 1.5] }, look: [.5, 0] }); c.restore();
      c.save(); c.translate(860, 1080); c.scale(-2.0, 2.0); laras(c, TAN.day, { view: 'q', expr: speaking(t, 'T') ? 'neutral' : 'smile', mouth: lips(t, 'T'), look: [.5, .1] }); c.restore();
    });
    // "Kapan nikah?" bubbles popping in from relatives
    const bub = [[.8, 230, 330, -.08], [1.9, 760, 520, .07], [3.0, 300, 640, .05]];
    bub.forEach(([at, x, y, r], i) => { if (lt < at) return; const k = Math.min(1, (lt - at) * 6), sc = .6 + .4 * k + .08 * Math.sin(Math.min(1, (lt - at) * 3) * Math.PI);
      g.save(); g.translate(x, y); g.rotate(r); g.scale(sc, sc); g.fillStyle = '#ffffff'; g.strokeStyle = '#0a0614'; g.lineWidth = 6; g.beginPath(); g.roundRect(-190, -60, 380, 110, 40); g.moveTo(-40, 48); g.lineTo(-70, 100); g.lineTo(10, 48); g.fill(); g.stroke();
      g.fillStyle = '#c0392b'; g.font = 'italic 800 54px Kanit'; g.textAlign = 'center'; g.fillText('Kapan nikah?', 0, 14); g.restore();
      if (k >= 1) tx('kb' + i, 'Kapan nikah?', x - 200, y - 70, 400, 130, true); });
    label(g, 'TANTE', 1040, 1500, '#9ae0b0', 50, 'right');
    if (lt > 0) tx('tan', 'TANTE', 860, 1440, 190, 80);
    return { lift: .03, tint: [1.03, 1, .96] };
  },

  laras(S) {
    const { g, e, t, lt } = S, P = LAR.night;
    vgrad(g, 0, 0, W, H, [[0, '#14142e'], [.6, '#2a2a4e'], [1, '#141224']]);
    // window with city lights, Laras in profile looking out
    cel(g, poly([[560, 160], [1040, 160], [1040, 900], [560, 900]]), { f: '#0a0a2a', l: '#3a2a40', lw: 10 });
    g.save(); g.beginPath(); g.rect(570, 170, 460, 720); g.clip(); g.drawImage(S.A.sky.c, -lt * 10 - 600, 890 - S.A.sky.h); e.save(); e.beginPath(); e.rect(570, 170, 460, 720); e.clip(); e.drawImage(S.A.sky.e, -lt * 10 - 600, 890 - S.A.sky.h); e.restore(); g.restore();
    const M = new Path2D(); M.arc(900, 300, 46, 0, TAU); cel(g, M, { f: '#fff6d8', l: '#c0b090', lw: 2 }); airbrush(e, 900, 300, 120, 120, '#fff0c0', .4, .7);
    g.fillStyle = '#3a2a40'; g.fillRect(795, 160, 10, 740); g.fillRect(560, 520, 480, 10);
    lamp(g, e, 140, 420, 34, '#ffc880', .8); airbrush(g, 140, 520, 420, 420, '#ffc880', .16, .9);
    celLayer(S, c => { c.translate(430, 1000); c.scale(2.9, 2.9);
      laras(c, P, { view: 'side', expr: blinkAt(t, S0('laras') + 1.4) ? 'closed' : 'neutral', mouth: lips(t, 'N'), E: { lid: .3, brow: [-4, 3, 1] }, rim: { c: '#b0c8ff', d: [1.6, -1] } }); });
  },

  chat(S) {
    const { g, e, t, lt } = S;
    vgrad(g, 0, 0, W, H, [[0, '#0a0820'], [1, '#1a1030']]);
    bokeh(g, e, 23, 22, ['#ffd890', '#c8a8ff', '#8fdcff'], 0, H, [40, 140], .3, lt * 30);
    const typed = 'Aku takut gagal seperti orang tuaku.', nch = Math.floor(clamp((lt - .6) / 2.2) * typed.length), reply = lt > 5.0;
    celLayer(S, c => {
      phone(c, null, 540, 900, 640, 1140, .03, '#f4efe0', { draw: (cc, x, y, w, h) => {
        appHead(cc, x, y, w, '', h); cc.fillStyle = GREEN; cc.font = '700 44px "Barlow SC"'; cc.textAlign = 'center'; cc.fillText('Ruang Bicara', x + w / 2, y + 128);
        cc.fillStyle = '#6a6a5a'; cc.font = '600 26px "Barlow SC"'; cc.fillText('tanpa menghakimi', x + w / 2, y + 168);
        const bub = (yy, lines, me, col) => { const bw = w - 80, bx = me ? x + w - bw - 18 : x + 18; cc.fillStyle = col; cc.beginPath(); cc.roundRect(bx, yy, bw, 36 + lines.length * 50, 18); cc.fill();
          cc.fillStyle = me ? '#ffffff' : '#20302a'; cc.font = '600 38px "Barlow SC"'; cc.textAlign = 'left'; lines.forEach((s, i) => cc.fillText(s, bx + 24, yy + 60 + i * 50)); };
        if (nch > 0) { const s = typed.slice(0, nch); const cut = 'Aku takut gagal '.length; bub(y + 230, s.length > cut ? [s.slice(0, cut), s.slice(cut)] : [s], 1, GREEN); }
        if (reply) bub(y + 430, ['Luka orang tuamu', 'bukan takdirmu.', 'Yang bisa kamu siapkan', 'adalah dirimu.'], 0, '#ffffff');
        else if (nch >= typed.length) { cc.fillStyle = '#9a9a8a'; for (let i = 0; i < 3; i++) { cc.beginPath(); cc.arc(x + 60 + i * 34, y + 470, 9 + 3 * Math.sin(lt * 8 + i), 0, TAU); cc.fill(); } }
      } });
      handHold(c, ARY.night, 340, 1380, 3.2, -.2);
    });
    e.fillStyle = rgba('#c0d8ff', .08); e.fillRect(250, 360, 580, 1080);
    label(g, 'ARYA', 540, 250, FCOL, 58, 'center'); tx('lbA', 'ARYA', 400, 190, 280, 80);
    tx('chat', 'Ruang Bicara Aku takut gagal Luka orang tuamu bukan takdirmu', 220, 330, 640, 1140, true);
  },

  split(S) {
    const { lt } = S;
    const ui = sel => (c, x, y, w, h) => {
      appHead(c, x, y, w, 'Cermin Diri', h);
      c.fillStyle = GREEN; c.font = '700 34px "Barlow SC"'; c.textAlign = 'center'; c.fillText('Pranikah', x + w / 2, y + 172);
      c.fillStyle = ORANGE; c.font = '700 28px "Barlow SC"'; c.fillText('8 pilar kesiapan', x + w / 2, y + 222);
      ['Kematangan emosional', 'Kesiapan finansial', 'Kedewasaan spiritual', 'Kemampuan komunikasi'].forEach((s, i) => { const yy = y + 270 + i * 74, on = lt > 1.6 + sel * .3 && i <= Math.floor((lt - 1.6 - sel * .3) * 1.6); c.fillStyle = on ? '#e4efe8' : '#ffffff'; c.fillRect(x + 20, yy, w - 40, 60); c.strokeStyle = GREEN; c.lineWidth = 2; c.strokeRect(x + 20, yy, w - 40, 60); c.fillStyle = GREEN; c.font = '600 25px "Barlow SC"'; c.textAlign = 'left'; c.fillText(s, x + 32, yy + 39); if (on) { c.fillStyle = ORANGE; c.textAlign = 'right'; c.font = '700 30px "Barlow SC"'; c.fillText('✓', x + w - 30, yy + 40); } });
    };
    twoPhones(S, ui(0), ui(1));
    TX.push({ id: 'sui', text: 'siapnikah.id Cermin Diri Pranikah 8 pilar kesiapan', x0: 0, y0: 0, x1: W, y1: H, pass: true });
  },

  result(S) {
    const { g, e, t, lt } = S, z = lerp(1, 1.15, eio(seg(lt, 0, 2.5)));
    vgrad(g, 0, 0, W, H, [[0, '#0a0820'], [1, '#1a1030']]);
    bokeh(g, e, 5, 14, ['#ffd890', '#8fdcff'], 0, H, [40, 120], .2);
    for (const c of [g, e]) { c.translate(540, 860); c.scale(z, z); c.translate(-540, -860); }
    const bars = [['Kematangan emosional', .62], ['Kesiapan finansial', .82], ['Kedewasaan spiritual', .74], ['Kemampuan komunikasi', .48]];
    const ui = (c, x, y, w, h) => {
      appHead(c, x, y, w, 'Profil Kesiapan Nikah', h);
      bars.forEach(([s, v], i) => { const yy = y + 180 + i * 96, k = eio(seg(lt, .3 + i * .35, 1.1 + i * .35)), weak = i === 3;
        c.fillStyle = '#2a2a3a'; c.font = '600 25px "Barlow SC"'; c.textAlign = 'left'; c.fillText(s, x + 26, yy + 26);
        c.fillStyle = '#e8e2cc'; c.fillRect(x + 26, yy + 40, w - 52, 26); c.fillStyle = weak ? ORANGE : GREEN; c.fillRect(x + 26, yy + 40, (w - 52) * v * k, 26); });
      const a1 = seg(lt, 2.2, 2.6); c.globalAlpha = a1; c.fillStyle = '#e4efe8'; c.fillRect(x + 14, y + 570, w - 28, 70); c.fillStyle = GREEN; c.font = '700 26px "Barlow SC"'; c.textAlign = 'center'; c.fillText('Kekuatan: Kesiapan finansial', x + w / 2, y + 615);
      const a2 = seg(lt, 3.0, 3.4); c.globalAlpha = a2; c.fillStyle = '#ffe8dc'; c.fillRect(x + 14, y + 656, w - 28, 140); c.fillStyle = ORANGE; c.font = '700 26px "Barlow SC"'; c.fillText('Panduan Personal', x + w / 2, y + 700); c.fillStyle = '#2a2a3a'; c.font = '600 26px "Barlow SC"'; c.fillText('Latih bicara saat marah,', x + w / 2, y + 740); c.fillText('jangan diam lalu pergi', x + w / 2, y + 776);
      c.globalAlpha = 1;
    };
    celLayer(S, c => { phone(c, null, 540, 860, 520, 1000, 0, CREAM, { draw: ui }); });
    e.fillStyle = rgba('#fff4d8', .07); e.fillRect(310, 390, 460, 940);
    label(g, 'ARYA', 540, 300, FCOL, 58, 'center');
    if (lt > 5.0) { const k = Math.min(1, (lt - 5.0) * 6), sc = 1.5 - .5 * k;
      g.save(); g.translate(700, 1300); g.rotate(-.1); g.scale(sc, sc); g.globalAlpha = k; g.fillStyle = rgba(CREAM, .94); g.beginPath(); g.roundRect(-250, -62, 500, 124, 16); g.fill(); g.strokeStyle = ORANGE; g.lineWidth = 10; g.stroke();
      g.font = 'italic 900 62px Kanit'; g.textAlign = 'center'; g.fillStyle = ORANGE; g.fillText('BISA DILATIH ✓', 0, 22); g.restore(); }
    TX.push({ id: 'res', text: 'Profil Kesiapan Nikah Panduan Personal ARYA BISA DILATIH', x0: 0, y0: 0, x1: W, y1: H, pass: true });
  },

  total(S) {
    const { g, e, t, lt } = S, fr = Math.floor(lt * 24);
    if (fr < 2) {
      g.fillStyle = '#ffffff'; g.fillRect(0, 0, W, H); speedLines(g, fr, { type: 'radial', cx: 540, cy: 900, n: 120, col: '#000000', a: .9 });
      celLayer(S, c => { c.translate(540, 1000); c.scale(3, 3); arya(c, ARY.sil, { view: 'q', expr: 'surprised' }); }, { occlude: false });
      return { power: 1 };
    }
    vgrad(g, 0, 0, W, H, [[0, '#1e8a66'], [.55, '#7fd0a8'], [1, '#ffe6a8']]);
    speedLines(g, f12(t), { type: 'radial', cx: 540, cy: 520, n: 110, col: '#ffffff', a: .55 }); speedLines(e, f12(t), { type: 'radial', cx: 540, cy: 520, n: 40, col: '#fff0c0', a: .3 });
    const bounce = Math.abs(Math.sin(lt * 7)) * 30 * Math.exp(-lt * 1.5);
    celLayer(S, c => { c.translate(560, 1180 - bounce); c.scale(2.9, 2.9); arya(c, ARY.day, { view: 'q', expr: lt > 3.0 ? 'smile' : 'smileopen', wind: .3, ph: (f12(t) % 4) / 4 }); });
    g.save(); g.textAlign = 'center'; g.font = 'italic 800 76px Kanit'; g.lineJoin = 'round'; g.strokeStyle = '#120830'; g.lineWidth = 12; g.strokeText('MENGULANG LUKA?', 540, 190); g.fillStyle = '#ffd2d2'; g.fillText('MENGULANG LUKA?', 540, 190);
    const k = seg(lt, .5, .9); g.strokeStyle = ORANGE; g.lineWidth = 14; g.beginPath(); g.moveTo(230, 164); g.lineTo(230 + 620 * k, 164); g.stroke(); g.restore();
    const sc = Math.min(1, .5 + lt * 3), y = 420;
    for (const [txt, yy] of [['BUKAN', y], ['TAKDIR', y + 130]]) {
      g.save(); g.translate(540, yy); g.scale(sc, sc); g.textAlign = 'center'; g.font = 'italic 900 124px Kanit'; g.lineJoin = 'round';
      const gr = g.createLinearGradient(0, -115, 0, 10); gr.addColorStop(0, '#e8f6ff'); gr.addColorStop(.46, '#7fe0c8'); gr.addColorStop(.5, '#ffffff'); gr.addColorStop(.54, '#105C43'); gr.addColorStop(.8, '#ff8a6a'); gr.addColorStop(1, '#ffd08a');
      g.strokeStyle = '#08120e'; g.lineWidth = 22; g.strokeText(txt, 0, 0); g.strokeStyle = ORANGE; g.lineWidth = 8; g.strokeText(txt, 0, 0); g.fillStyle = gr; g.fillText(txt, 0, 0); g.restore();
      e.save(); e.translate(540, yy); e.scale(sc, sc); e.textAlign = 'center'; e.font = 'italic 900 124px Kanit'; e.strokeStyle = rgba(ORANGE, .8); e.lineWidth = 14; e.strokeText(txt, 0, 0); e.restore();
    }
    if (lt > 1.2) { const a = seg(lt, 1.2, 1.5); g.save(); g.globalAlpha = a; g.fillStyle = rgba('#0a0614', .8); g.beginPath(); g.roundRect(170, 630, 740, 90, 12); g.fill(); g.strokeStyle = '#fff0a0'; g.lineWidth = 3; g.stroke();
      g.font = '700 46px "Barlow SC"'; g.fillStyle = '#fff0a0'; g.textAlign = 'center'; g.fillText('Kesiapan bisa dibangun', 540, 692); g.restore(); if (a >= 1) tx('sisa', 'Kesiapan bisa dibangun', 170, 630, 740, 90); }
    if (lt < .4) flare(e, 860, 300, 1 - lt * 2, '#fff0c0', { ghosts: false, streak: 900 });
    if (lt > .3) tx('tot', 'MENGULANG LUKA? BUKAN TAKDIR', 40, 100, 1000, 500);
  },

  ibu(S) {
    const { g, e, t, lt } = S;
    vgrad(g, 0, 0, W, H, [[0, '#f2d6b4'], [.6, '#e2b892'], [1, '#9a6a50']]);
    cel(g, poly([[380, 160], [700, 160], [700, 420], [380, 420]]), { f: '#f6e6c8', l: '#6a4a32', lw: 6 }); airbrush(g, 540, 290, 110, 80, '#ffe0a0', .6, .8);
    lamp(g, e, 150, 200, 36, '#ffd890', .8);
    const smile = lt > 4.6;
    celLayer(S, c => {
      c.save(); c.translate(810, 980); c.scale(-2.3, 2.3); laras(c, IBU.day, { view: 'q', expr: speaking(t, 'I') ? 'neutral' : (smile ? 'smile' : 'neutral'), mouth: lips(t, 'I'), E: { lid: .25, brow: [-2, 1, 1] }, look: [.5, 0] }); c.restore();
      c.save(); c.translate(270, 980); c.scale(2.3, 2.3); arya(c, ARY.day, { view: 'q', expr: lt > 5.4 ? 'smile' : 'neutral', E: lt > 5.4 ? {} : { lid: .3, brow: [-4, 3, 1.5] }, look: [.5, .2], wind: 0 }); c.restore();
    });
    label(g, 'IBU ARYA', 1040, 560, '#d8a0c8', 50, 'right');
    tx('ibu', 'IBU ARYA', 760, 500, 300, 80);
    return { lift: .03, tint: [1.03, 1, .96] };
  },

  tante(S) {
    const { g, e, t, lt } = S;
    livingRoom(g, e, lt);
    celLayer(S, c => {
      c.save(); c.translate(320, 1150); c.scale(2.2, 2.2); laras(c, LAR.day, { view: 'q', expr: speaking(t, 'N') ? 'neutral' : (lt > 1.0 ? 'smile' : 'neutral'), mouth: lips(t, 'N'), look: [.5, 0] }); c.restore();
      c.save(); c.translate(860, 1080); c.scale(-2.0, 2.0); laras(c, TAN.day, { view: 'q', expr: lt > 5.6 ? 'smile' : 'neutral', E: lt > 5.6 ? {} : { brow: [-5, -3, 3] }, look: [.5, .1] }); c.restore();
    });
    label(g, 'TANTE', 1040, 1500, '#9ae0b0', 50, 'right');
    tx('tan', 'TANTE', 860, 1440, 190, 80);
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
    twoPhones(S, ui('Arya, 30', 'Latar keluarga', 'Orang tua bercerai.', 'Aku belajar darinya.'), ui('Laras, 28', 'Harapan', 'Calon yang jujur', 'dan mau belajar.'));
    TX.push({ id: 'cvui', text: 'CV Taaruf Latar keluarga Orang tua bercerai Aku belajar darinya Harapan Calon yang jujur dan mau belajar', x0: 0, y0: 0, x1: W, y1: H, pass: true });
  },

  notify(S) {
    const { t } = S;
    const pings = T.notify.map(x => seg(t, x, x + .35));
    const ui = k => (c, x, y, w, h) => {
      appHead(c, x, y, w, 'Tertarik padamu', h);
      c.fillStyle = '#d8d2bc'; for (let i = 0; i < 5; i++) c.fillRect(x + 30, y + 190 + i * 50, w - 60 - (i % 2) * 60, 16);
      const p = pings[k]; if (p > 0) { const yy = y - 120 + 260 * Math.min(1, p * 1.3); c.fillStyle = '#ffffff'; c.fillRect(x + 10, yy, w - 20, 130); c.strokeStyle = ORANGE; c.lineWidth = 4; c.strokeRect(x + 10, yy, w - 20, 130);
        c.fillStyle = ORANGE; c.beginPath(); c.arc(x + 42, yy + 64, 14, 0, TAU); c.fill(); c.fillStyle = '#2a2a3a'; c.textAlign = 'left'; c.font = '700 29px "Barlow SC"'; c.fillText(k ? 'Arya tertarik' : 'Laras tertarik', x + 66, yy + 54); c.font = '600 24px "Barlow SC"'; c.fillText('dengan CV taarufmu', x + 66, yy + 94); c.textAlign = 'center'; }
    };
    twoPhones(S, ui(0), ui(1));
    if (t > T.notify[0] + .05) tx('nt', 'Laras tertarik. Arya tertarik.', 80, 420, 920, 980);
  },

  taaruf(S) {
    const { g, e, t, lt, u } = S, z = 1 + .05 * eio(u);
    for (const c of [g, e]) { c.translate(540, 1000); c.scale(z, z); c.translate(-540, -1000); }
    vgrad(g, 0, 0, W, H, [[0, '#f6dcb8'], [.6, '#e8c09a'], [1, '#a8785a']]);
    cel(g, poly([[300, 140], [780, 140], [780, 640], [300, 640]]), { f: '#cfe8f4', l: '#6a4a32', lw: 10 }); airbrush(g, 540, 380, 220, 160, '#ffffff', .6, .8); g.fillStyle = '#6a4a32'; g.fillRect(535, 140, 10, 500);
    for (const x of [230, 790]) cel(g, poly([[x, 120], [x + 60, 120], [x + 70, 700], [x - 10, 700]]), { f: '#b48ae8', s: '#8462c0', so: [6, 0], l: '#36205e', lw: 3 });
    cel(g, poly([[300, 1100], [780, 1100], [800, 1300], [280, 1300]]), { f: '#7a8a6a', s: '#5a6a4a', so: [0, -14], l: '#2a3020', lw: 3 });
    celLayer(S, c => { figure2(c, AYAH.day, 520, 1380, 1.9, 0, { sit: true, peci: true, armA: -.4 }); });
    cel(g, poly([[60, 1300], [1020, 1300], [1060, 1420], [20, 1420]]), { f: '#8a5a3a', s: '#5a3a22', so: [0, -18], h: '#b88a5a', ho: [0, 4], l: '#3a2210', lw: 3 });
    g.fillStyle = '#5a3a22'; g.fillRect(20, 1420, 1040, 500);
    celLayer(S, c => {
      for (const [x, col] of [[360, SCOL], [720, FCOL]]) { cel(c, poly([[x - 40, 1230], [x + 40, 1230], [x + 32, 1310], [x - 32, 1310]]), { f: '#f4f2ec', s: '#c8c0b0', so: [-6, 0], l: '#4a4238', lw: 2.4 }); c.fillStyle = col; c.fillRect(x - 40, 1250, 80, 10); }
      c.save(); c.translate(190, 960); c.scale(1.65, 1.65); laras(c, LAR.day, { view: 'q', expr: speaking(t, 'N') || lt > 5.4 ? 'smile' : 'neutral', mouth: lips(t, 'N'), look: [.6, .1] }); c.restore();
      c.save(); c.translate(890, 975); c.scale(-1.65, 1.65); arya(c, ARY.day, { view: 'q', expr: lt > 4.2 ? 'smile' : 'neutral', mouth: lips(t, 'R'), wind: .05, look: [.6, 0] }); c.restore();
    });
    label(g, 'AYAH LARAS', 540, 800, '#2e7a4a', 46, 'center'); tx('ay', 'AYAH LARAS', 340, 750, 400, 70);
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
  add('rain', S0('memory'), { d: S0('garage') - S0('memory') }); add('thunk', S0('memory') + 4.2);
  add('aircon', S0('garage'), { d: S0('bench') - S0('garage') }); add('tick', S0('garage') + 1.5); add('tick', S0('garage') + 3.1);
  add('buzz', S0('bench'), { d: S0('family') - S0('bench') });
  add('crowd', S0('family'), { d: S0('laras') - S0('family') }); for (const k of [.8, 1.9, 3.0]) add('tap', S0('family') + k);
  add('carin', S0('laras'), { d: S0('chat') - S0('laras') });
  add('keys', S0('chat') + .6, { d: 2.2 }); add('ping', S0('chat') + 5.0);
  add('tap', S0('split') + 1.6); add('tap', S0('split') + 1.9);
  for (let k = 0; k < 4; k++) add('tick', S0('result') + .3 + k * .35); add('ping', S0('result') + 2.2); add('ping', S0('result') + 3.0); add('thunk', S0('result') + 5.0);
  add('silence', T.silence, { d: .4 });
  add('impact', T.hit); add('whoosh', T.hit - .25);
  add('birds', S0('ibu'), { d: S0('tante') - S0('ibu') });
  add('crowd', S0('tante'), { d: S0('cv') - S0('tante') });
  add('tap', S0('cv') + 2.6);
  T.notify.forEach(x => add('notify', x));
  add('birds', S0('taaruf'), { d: S0('endcard') - S0('taaruf') });
  add('brass', T.title);
  return s;
})();
