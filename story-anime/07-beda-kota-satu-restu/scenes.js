// "Beda Kota, Satu Restu" — one function per shot. S = { t, lt, u, d, g (colour), e (emissive), A (plates) }
import { canvas, W, H, TAU, rgba, mix, vgrad, airbrush, rng, hash, poly, path, cel, line, LWK } from './cel.js';
import { skylinePlate } from './bg.js';
import { speedLines, flare, lamp } from './fx.js';
import { RIZ, DEW, AMK, IBD, AYAH, rizal, dewi, phone, handHold, figure, figure2 } from './chars.js';
import { T, S0, q8, LINES, shotAt } from './story.js';

const f12 = t => Math.floor(t * 12 + 1e-6);
const f8 = t => Math.floor(t * 8 + 1e-6);
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const seg = (t, a, b) => clamp((t - a) / (b - a));
const eio = t => { t = clamp(t); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
const lerp = (a, b, t) => a + (b - a) * t;
const GREEN = '#105C43', CREAM = '#F8F4E3', ORANGE = '#F04E30';
const FCOL = '#ff9a9a', SCOL = '#9ad0ff', KCOL = '#ffd27a';   // Rizal red, Dewi sky blue, Amak gold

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
    phone(c, null, 285, 980, 420, 800, -.05, CREAM, { draw: uiF }); handHold(c, RIZ.night, 220, 1330, 2.4, -.3);
    phone(c, null, 795, 940, 420, 800, .05, CREAM, { draw: uiS }); handHold(c, DEW.night, 870, 1290, 2.4, .3);
  });
  e.fillStyle = rgba('#fff4d8', .07); e.fillRect(95, 600, 380, 760); e.fillRect(605, 560, 380, 760);
  label(g, 'RIZAL', 285, 520, FCOL, 58, 'center'); label(g, 'DEWI', 795, 480, SCOL, 58, 'center');
  tx('lbl', 'RIZAL DEWI', 100, 420, 880, 120);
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

// ——— film 07 helpers ———
// a rumah gadang silhouette: body + horned (bagonjong) roof, curved spires
function rumahGadang(g, x, y, s, col, roof, lit) {
  g.save(); g.translate(x, y); g.scale(s, s);
  g.fillStyle = col; g.fillRect(-150, -120, 300, 120);
  for (const xx of [-130, -70, 0, 70, 130]) g.fillRect(xx - 6, 0, 12, 40);
  const P = new Path2D(); P.moveTo(-210, -260); P.quadraticCurveTo(-150, -150, -80, -150); P.quadraticCurveTo(-60, -210, -40, -240); P.quadraticCurveTo(-10, -150, 40, -150);
  P.quadraticCurveTo(60, -210, 80, -240); P.quadraticCurveTo(110, -150, 150, -150); P.quadraticCurveTo(190, -150, 220, -260); P.lineTo(170, -120); P.lineTo(-170, -120); P.closePath();
  g.fillStyle = roof; g.fill(P);
  if (lit) { g.fillStyle = lit; for (const xx of [-110, -40, 30, 100]) g.fillRect(xx, -95, 34, 44); }
  g.restore();
}
function padangDusk(g, e, lt, y0, hh) {
  vgrad(g, 0, y0, W, hh, [[0, '#2a1a5a'], [.45, '#c0507a'], [.75, '#ff9a5a'], [1, '#ffd08a']]);
  airbrush(e, 760, y0 + hh * .62, 160, 160, '#ffb070', .5, .8); g.fillStyle = '#ffe0a0'; g.beginPath(); g.arc(760, y0 + hh * .62, 70, 0, TAU); g.fill();
  g.fillStyle = '#3a2a6a'; g.fillRect(0, y0 + hh * .66, W, hh * .34);   // sea
  for (let k = 0; k < 8; k++) { g.fillStyle = rgba('#ffd890', .5); g.fillRect(700 - k * 6 + Math.sin(lt * 2 + k) * 10, y0 + hh * .68 + k * 18, 120 + k * 12, 4); }
  g.fillStyle = '#1e1640'; g.fillRect(0, y0 + hh * .8, W, hh * .2);
  rumahGadang(g, 280, y0 + hh * .8, 1.2, '#2a1e48', '#1a1232', '#ffd890');
  rumahGadang(g, 640, y0 + hh * .82, .7, '#2a1e48', '#1a1232', '#ffd890');
  for (const xx of [280, 640]) airbrush(e, xx, y0 + hh * .8 - 80, 120, 50, '#ffd890', .25, .8);
}
function classroom(g, e, lt) {
  vgrad(g, 0, 0, W, H, [[0, '#e8d8b0'], [.6, '#d4bc8a'], [1, '#8a6a42']]);
  // window onto the rumah gadang at dusk
  cel(g, poly([[600, 140], [1020, 140], [1020, 620], [600, 620]]), { f: '#3a2a5a', l: '#4a3018', lw: 10 });
  g.save(); g.beginPath(); g.rect(606, 146, 408, 468); g.clip(); padangDusk(g, e, lt, 146, 468); g.restore();
  g.fillStyle = '#4a3018'; g.fillRect(806, 140, 8, 480);
  // chalkboard
  cel(g, poly([[50, 160], [540, 160], [540, 560], [50, 560]]), { f: '#2a4a3a', l: '#6a4a2a', lw: 12 });
  g.fillStyle = '#e8f0e0'; g.font = 'italic 700 48px Kanit'; g.textAlign = 'left'; g.fillText('Kelas XI', 90, 240);
  g.font = '600 34px "Barlow SC"'; ['Dasar jaringan', '1. Topologi', '2. Kabel & router'].forEach((s, i) => g.fillText(s, 90, 310 + i * 60));
  // desks
  for (const x of [80, 420, 760]) cel(g, poly([[x, 1500], [x + 260, 1500], [x + 240, 1560], [x + 20, 1560]]), { f: '#b8864e', s: '#8a5a32', so: [0, -6], l: '#3a2210', lw: 3 });
}
// Dewi's sewing room: batik cloths on a line, sewing machine on the table
function batik(g, x, y, w, h, col, ink, seed) {
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.fillStyle = col; g.fillRect(x, y, w, h);
  g.strokeStyle = ink; g.lineWidth = 6; for (let k = -h; k < w; k += 46) { g.beginPath(); g.moveTo(x + k, y + h); g.lineTo(x + k + h, y); g.stroke(); }
  const R = rng(seed); g.fillStyle = ink; for (let i = 0; i < 18; i++) { g.beginPath(); g.arc(x + R() * w, y + R() * h, 6 + R() * 6, 0, TAU); g.fill(); }
  g.restore(); g.strokeStyle = '#2a1a10'; g.lineWidth = 3; g.strokeRect(x, y, w, h);
}
function sewingRoom(g, e, lt, y0, hh) {
  vgrad(g, 0, y0, W, hh, [[0, '#f0d8b8'], [.6, '#e0b890'], [1, '#9a6a4a']]);
  line(g, [[0, y0 + 120], [W, y0 + 140]], '#5a3a22', 4);
  batik(g, 40, y0 + 124, 260, 360, '#8a5a2a', '#3a2410', 3); batik(g, 330, y0 + 130, 240, 330, '#2a4a6a', '#e8d8a0', 7); batik(g, 600, y0 + 134, 260, 380, '#c89a4a', '#5a3410', 11);
  for (const x of [60, 280, 350, 550, 620, 840]) { g.fillStyle = '#d8d0c0'; g.fillRect(x, y0 + 112, 12, 28); }
  lamp(g, e, 960, y0 + 60, 26, '#ffe0a0', .55);
  airbrush(g, 540, y0 + hh * .5, 500, 300, '#fff0d0', .12, .9);
}
function sewingMachine(g, x, y, s) {
  g.save(); g.translate(x, y); g.scale(s, s);
  cel(g, poly([[-160, 0], [160, 0], [160, -40], [-160, -40]]), { f: '#f0ece0', s: '#c0b8a8', so: [0, -6], l: '#2a2a2a', lw: 2.4 });
  cel(g, [[-140, -40], [-140, -170], [120, -170], [140, -150], [140, -110], [-60, -110], [-60, -40]], { f: '#2a2a34', s: '#14141a', so: [-8, -6], h: '#6a6a80', ho: [4, 4], l: '#06060a', lw: 2.4 });
  g.fillStyle = '#e8c060'; g.font = 'italic 700 26px Kanit'; g.textAlign = 'center'; g.fillText('JAHIT', 30, -134);
  line(g, [[110, -110], [110, -60]], '#c0c0c8', 6);
  const C = new Path2D(); C.arc(-110, -190, 22, 0, TAU); cel(g, C, { f: '#e04a4a', l: '#3a0a0a', lw: 2 });
  g.restore();
}
function mapScene(g, e, lt, prog) {
  vgrad(g, 0, 0, W, H, [[0, '#0e2a4a'], [.6, '#1a4a6a'], [1, '#0e2a3a']]);
  for (let y = 0; y < H; y += 80) { g.fillStyle = rgba('#8fdcff', .05); g.fillRect(0, y, W, 2); }
  const sum = [[110, 520], [220, 560], [420, 760], [560, 900], [660, 1080], [600, 1140], [470, 1050], [300, 880], [160, 700], [90, 580]];
  const jav = [[540, 1250], [700, 1240], [880, 1270], [1040, 1300], [1040, 1360], [860, 1370], [680, 1340], [540, 1310]];
  const kal = [[700, 600], [880, 560], [1060, 620], [1080, 900], [900, 1020], [760, 960], [700, 800]];
  for (const P of [sum, jav, kal]) cel(g, P, { f: '#3a8a5a', s: '#2a6a44', so: [-8, 8], h: '#7ac890', ho: [4, -4], l: '#0a2a18', lw: 4 });
  const pA = [300, 820], pB = [830, 1300];
  // dashed arc from Padang to Solo, drawn as prog goes 0..1
  g.save(); g.setLineDash([22, 16]); g.strokeStyle = '#fff0a0'; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath();
  const N = 60, cx = 640, cy = 820; for (let i = 0; i <= N * prog; i++) { const u = i / N, x = (1 - u) * (1 - u) * pA[0] + 2 * u * (1 - u) * cx + u * u * pB[0], y = (1 - u) * (1 - u) * pA[1] + 2 * u * (1 - u) * cy + u * u * pB[1]; i ? g.lineTo(x, y) : g.moveTo(x, y); }
  g.stroke(); g.restore();
  e.save(); e.setLineDash([22, 16]); e.strokeStyle = rgba('#fff0a0', .5); e.lineWidth = 16; e.beginPath(); for (let i = 0; i <= N * prog; i++) { const u = i / N, x = (1 - u) * (1 - u) * pA[0] + 2 * u * (1 - u) * cx + u * u * pB[0], y = (1 - u) * (1 - u) * pA[1] + 2 * u * (1 - u) * cy + u * u * pB[1]; i ? e.lineTo(x, y) : e.moveTo(x, y); } e.stroke(); e.restore();
  for (const [[x, y], col, on] of [[pA, FCOL, 1], [pB, SCOL, prog >= 1]]) { if (!on) continue; g.fillStyle = col; g.beginPath(); g.arc(x, y, 24, 0, TAU); g.fill(); g.strokeStyle = '#0a0614'; g.lineWidth = 5; g.stroke(); airbrush(e, x, y, 70, 70, col, .6, .6); }
  label(g, 'PADANG', 300, 760, FCOL, 54, 'center'); if (prog >= 1) label(g, 'SOLO', 830, 1240, SCOL, 54, 'center');
}

export const SHOT = {

  intro(S) {
    const { g, e, t, lt } = S; Aref = S.A;
    g.save(); g.beginPath(); g.rect(0, 0, W, 950); g.clip(); e.save(); e.beginPath(); e.rect(0, 0, W, 950); e.clip();
    padangDusk(g, e, lt, 0, 950); g.restore(); e.restore();
    g.save(); g.beginPath(); g.rect(0, 970, W, 950); g.clip(); e.save(); e.beginPath(); e.rect(0, 970, W, 950); e.clip();
    sewingRoom(g, e, lt, 970, 950); g.restore(); e.restore();
    celLayer(S, c => {
      c.save(); c.beginPath(); c.rect(0, 0, W, 950); c.clip(); c.translate(380, 700); c.scale(1.75, 1.75); rizal(c, RIZ.day, { view: 'q', expr: 'neutral', E: { brow: [-3, 2, 1.5] }, look: [.3, .2], wind: .1 }); c.restore();
      c.save(); c.beginPath(); c.rect(0, 970, W, 950); c.clip(); c.translate(380, 1500); c.scale(1.75, 1.75); dewi(c, DEW.day, { view: 'q', expr: blinkAt(t, 3.4) ? 'closed' : 'neutral', E: { brow: [-3, 2, 1.5] }, look: [.3, .3] }); c.restore();
    });
    g.fillStyle = '#0a0614'; g.fillRect(0, 950, W, 20);
    label(g, 'PADANG', 1030, 900, FCOL, 50, 'right'); label(g, 'SOLO', 1030, 1080, SCOL, 50, 'right');
    nameCard(S, T.cardF[0], T.cardF[1], 'RIZAL, 29', 'Guru SMK · Padang · orang Minang', 'Takut keluarga tak merestui', FCOL, 40);
    nameCard(S, T.cardS[0], T.cardS[1], 'DEWI, 27', 'Penjahit · Solo · orang Jawa', 'Takut jauh dari ibunya', SCOL, 1130);
    tx('kota', 'PADANG SOLO', 700, 840, 360, 260);
  },

  padang(S) {
    const { g, e, t, lt, u } = S, z = 1 + .06 * eio(u);
    for (const c of [g, e]) { c.translate(540, 900); c.scale(z, z); c.translate(-540, -900); }
    classroom(g, e, lt);
    celLayer(S, c => { c.save(); c.translate(560, 1260); c.scale(2.6, 2.6); rizal(c, RIZ.day, { view: 'q', expr: blinkAt(t, S0('padang') + 2.2) ? 'closed' : (lt < 2.8 ? 'smile' : 'neutral'), E: lt < 2.8 ? {} : { lid: .35, brow: [-3, 3, 1] }, look: [-.3, .4], wind: 0 }); c.restore(); });
    g.fillStyle = '#6a4a2a'; g.fillRect(0, 1780, W, 140);
    label(g, 'SMK · PADANG', 540, 1860, '#ffe0a0', 50, 'center'); tx('pd', 'SMK PADANG', 300, 1800, 480, 80);
    tx('cb', 'Kelas XI Dasar jaringan', 50, 160, 490, 400, true);
    return { lift: .02, tint: [1.03, 1, .96] };
  },

  rizal(S) {
    const { g, e, t, lt } = S, P = RIZ.night;
    vgrad(g, 0, 0, W, H, [[0, '#0a0820'], [.55, '#1a1238'], [1, '#2a1a3a']]);
    cel(g, poly([[560, 260], [1020, 260], [1020, 900], [560, 900]]), { f: '#0a0a2a', l: '#3a2a50', lw: 10 });
    g.save(); g.beginPath(); g.rect(570, 270, 440, 620); g.clip(); nightSky(g, e, 12, 900); rumahGadang(g, 800, 900, .9, '#0e0a24', '#0a0818', '#ffd890'); g.restore();
    g.fillStyle = '#3a2a50'; g.fillRect(785, 260, 10, 640);
    g.fillStyle = '#2a2232'; g.fillRect(0, 1450, W, 470); g.fillStyle = '#4a3a4a'; g.fillRect(0, 1440, W, 14);
    celLayer(S, c => { c.translate(400, 1020); c.scale(2.9, 2.9);
      rizal(c, P, { view: 'side', expr: blinkAt(t, S0('rizal') + 1.2) ? 'closed' : 'neutral', mouth: lips(t, 'R'), E: { lid: .42, brow: [-4, 3, 1.5] }, wind: 0, rim: { c: '#ffb0a0', d: [1.6, -1] } }); });
    label(g, 'RIZAL', 60, 200, FCOL, 58); tx('rl', 'RIZAL', 40, 140, 260, 80);
  },

  solo(S) {
    const { g, e, t, lt, u } = S, z = 1 + .05 * eio(u);
    for (const c of [g, e]) { c.translate(540, 1000); c.scale(z, z); c.translate(-540, -1000); }
    sewingRoom(g, e, lt, 0, H);
    celLayer(S, c => { c.save(); c.translate(360, 1240); c.scale(2.4, 2.4); dewi(c, DEW.day, { view: 'q', expr: blinkAt(t, S0('solo') + 1.8) ? 'closed' : (lt > 3.4 ? 'neutral' : 'smile'), E: lt > 3.4 ? { lid: .3, brow: [-4, 3, 1] } : {}, look: [.6, .4] }); c.restore(); });
    cel(g, poly([[0, 1480], [W, 1480], [W, H], [0, H]]), { f: '#b8864e', s: '#8a5a32', so: [0, -16], l: '#3a2418', lw: 3 });
    sewingMachine(g, 800, 1480, 1.3);
    label(g, 'PENJAHIT · SOLO', 540, 1860, '#fff0c8', 50, 'center'); tx('sl', 'PENJAHIT SOLO', 260, 1800, 560, 80);
    return { lift: .02, tint: [1.03, 1, .96] };
  },

  dewi(S) {
    const { g, e, t, lt } = S, P = DEW.night;
    vgrad(g, 0, 0, W, H, [[0, '#14142e'], [.6, '#2a2a4e'], [1, '#141224']]);
    cel(g, poly([[560, 160], [1040, 160], [1040, 900], [560, 900]]), { f: '#0a0a2a', l: '#3a2a40', lw: 10 });
    g.save(); g.beginPath(); g.rect(570, 170, 460, 720); g.clip(); g.drawImage(S.A.sky.c, -lt * 10 - 600, 890 - S.A.sky.h); e.save(); e.beginPath(); e.rect(570, 170, 460, 720); e.clip(); e.drawImage(S.A.sky.e, -lt * 10 - 600, 890 - S.A.sky.h); e.restore(); g.restore();
    g.fillStyle = '#3a2a40'; g.fillRect(795, 160, 10, 740); g.fillRect(560, 520, 480, 10);
    lamp(g, e, 140, 980, 30, '#ffc880', .6);
    celLayer(S, c => { c.translate(470, 1200); c.scale(2.6, 2.6);
      dewi(c, P, { view: 'side', expr: blinkAt(t, S0('dewi') + 1.4) ? 'closed' : 'neutral', mouth: lips(t, 'N'), E: { lid: .34, brow: [-4, 3, 1] }, rim: { c: '#b0c8ff', d: [1.6, -1] } }); });
    label(g, 'DEWI', 60, 200, SCOL, 58); tx('dl', 'DEWI', 40, 140, 220, 80);
  },

  cvmeet(S) {
    const { lt } = S;
    const ui = (who, job, kota, hi) => (c, x, y, w, h) => {
      appHead(c, x, y, w, 'CV Taaruf', h);
      [['Nama', who], ['Pekerjaan', job], ['Domisili', kota]].forEach(([a, b], i) => { const yy = y + 160 + i * 140, on = lt > .5 + i * .5; if (!on) return; const hl = i === 2 && lt > hi;
        c.fillStyle = hl ? '#ffe8dc' : '#ffffff'; c.fillRect(x + 16, yy, w - 32, 118); c.strokeStyle = hl ? ORANGE : GREEN; c.lineWidth = hl ? 4 : 2; c.strokeRect(x + 16, yy, w - 32, 118);
        c.fillStyle = GREEN; c.font = '700 26px "Barlow SC"'; c.textAlign = 'left'; c.fillText(a, x + 32, yy + 40); c.fillStyle = '#20202e'; c.font = '600 34px "Barlow SC"'; c.fillText(b, x + 32, yy + 90); });
    };
    const hi = LINES[7].t - S0('cvmeet');
    twoPhones(S, ui('Dewi, 27', 'Penjahit', 'Solo', hi), ui('Rizal, 29', 'Guru SMK', 'Padang', hi));
    TX.push({ id: 'cvui', text: 'CV Taaruf Nama Pekerjaan Domisili Solo Padang', x0: 0, y0: 0, x1: W, y1: H, pass: true });
  },

  pendamping(S) {
    const { lt } = S, tt = LINES[9].t - S0('pendamping');
    const ui = q => (c, x, y, w, h) => {
      appHead(c, x, y, w, 'Pendamping Pranikah', h);
      const a1 = seg(lt, .4, .8); if (a1 > 0) { c.globalAlpha = a1; c.fillStyle = '#e4efe8'; c.beginPath(); c.roundRect(x + w - 300, y + 180, 284, 130, 18); c.fill(); c.fillStyle = '#20302a'; c.font = '600 26px "Barlow SC"'; c.textAlign = 'left'; q.forEach((s, i) => c.fillText(s, x + w - 284, y + 228 + i * 38)); c.globalAlpha = 1; }
      const a2 = seg(lt, tt - .2, tt + .2); if (a2 > 0) { c.globalAlpha = a2; c.fillStyle = '#ffe8dc'; c.beginPath(); c.roundRect(x + 14, y + 350, w - 60, 230, 18); c.fill(); c.strokeStyle = ORANGE; c.lineWidth = 3; c.stroke();
        c.fillStyle = '#2a2a3a'; c.font = '600 29px "Barlow SC"'; ['Libatkan keluarga', 'sejak awal.', 'Ceritakan dengan', 'jujur, pelan-pelan.'].forEach((s, i) => c.fillText(s, x + 34, y + 400 + i * 44)); c.globalAlpha = 1; }
    };
    twoPhones(S, ui(['Bagaimana kalau', 'keluarga ragu?']), ui(['Aku takut jauh', 'dari ibu.']));
    TX.push({ id: 'pdui', text: 'Pendamping Pranikah Libatkan keluarga sejak awal Ceritakan dengan jujur', x0: 0, y0: 0, x1: W, y1: H, pass: true });
  },

  tanda(S) {
    const { g, e, t, lt } = S;
    vgrad(g, 0, 0, W, H, [[0, '#0a0820'], [1, '#2a1030']]);
    bokeh(g, e, 23, 22, ['#ffd890', '#ff9a9a', '#8fdcff'], 0, H, [40, 140], .3, lt * 30);
    const steps = ['Cermin Diri Pranikah', 'Kelas Pranikah', 'Pendamping Pranikah'], badge = eio(seg(lt, 2.2, 2.8));
    celLayer(S, c => {
      phone(c, null, 540, 900, 640, 1140, -.03, '#f4efe0', { draw: (cc, x, y, w, h) => {
        appHead(cc, x, y, w, 'Perjalanan belajarku', h);
        steps.forEach((s, i) => { const yy = y + 170 + i * 104, on = lt > .4 + i * .5; cc.fillStyle = '#ffffff'; cc.fillRect(x + 22, yy, w - 44, 86); cc.strokeStyle = GREEN; cc.lineWidth = 2; cc.strokeRect(x + 22, yy, w - 44, 86);
          cc.fillStyle = '#20302a'; cc.font = '600 32px "Barlow SC"'; cc.textAlign = 'left'; cc.fillText(s, x + 44, yy + 54); if (on) { cc.fillStyle = GREEN; cc.font = '700 40px "Barlow SC"'; cc.textAlign = 'right'; cc.fillText('✓', x + w - 44, yy + 58); } });
        if (badge > 0) { const cx = x + w / 2, cy = y + 610; cc.save(); cc.translate(cx, cy); cc.scale(badge, badge);
          cc.fillStyle = ORANGE; cc.beginPath(); cc.arc(0, 0, 92, 0, TAU); cc.fill(); cc.fillStyle = '#ffd08a'; cc.beginPath(); cc.arc(0, 0, 70, 0, TAU); cc.fill(); cc.fillStyle = GREEN; cc.font = '900 70px "Barlow SC"'; cc.textAlign = 'center'; cc.fillText('✓', 0, 24); cc.restore();
          cc.globalAlpha = badge; cc.fillStyle = GREEN; cc.font = '700 40px "Barlow SC"'; cc.textAlign = 'center'; cc.fillText('Tanda Siap Menikah', cx, y + 760); cc.fillStyle = '#4a4a5a'; cc.font = '600 28px "Barlow SC"'; cc.fillText('Bisa ditunjukkan ke keluarga', cx, y + 810); cc.fillText('dan wali', cx, y + 848); cc.globalAlpha = 1; }
      } });
      handHold(c, RIZ.night, 340, 1380, 3.2, -.2);
    });
    e.fillStyle = rgba('#ffe0c0', .08); e.fillRect(250, 360, 580, 1080);
    if (badge > 0) airbrush(e, 540, 1000, 180, 180, '#ffb070', .5 * badge, .7);
    label(g, 'RIZAL', 540, 250, FCOL, 58, 'center'); tx('lbR', 'RIZAL', 400, 190, 280, 80);
    tx('tdui', 'Perjalanan belajarku Cermin Diri Pranikah Kelas Pranikah Pendamping Pranikah Tanda Siap Menikah Bisa ditunjukkan ke keluarga dan wali', 220, 330, 640, 1140, true);
  },

  total(S) {
    const { g, e, t, lt } = S, fr = Math.floor(lt * 24);
    if (fr < 2) {
      g.fillStyle = '#ffffff'; g.fillRect(0, 0, W, H); speedLines(g, fr, { type: 'radial', cx: 540, cy: 900, n: 120, col: '#000000', a: .9 });
      celLayer(S, c => { c.translate(540, 1000); c.scale(3, 3); rizal(c, RIZ.sil, { view: 'q', expr: 'surprised' }); }, { occlude: false });
      return { power: 1 };
    }
    vgrad(g, 0, 0, W, H, [[0, '#1e8a66'], [.55, '#7fd0a8'], [1, '#ffe6a8']]);
    speedLines(g, f12(t), { type: 'radial', cx: 540, cy: 520, n: 110, col: '#ffffff', a: .55 }); speedLines(e, f12(t), { type: 'radial', cx: 540, cy: 520, n: 40, col: '#fff0c0', a: .3 });
    const bounce = Math.abs(Math.sin(lt * 7)) * 30 * Math.exp(-lt * 1.5);
    celLayer(S, c => { c.translate(560, 1200 - bounce); c.scale(2.7, 2.7); rizal(c, RIZ.day, { view: 'q', expr: lt > 2.4 ? 'smile' : 'smileopen', wind: .3, ph: (f12(t) % 4) / 4 }); });
    g.save(); g.textAlign = 'center'; g.font = 'italic 800 84px Kanit'; g.lineJoin = 'round'; g.strokeStyle = '#120830'; g.lineWidth = 12; g.strokeText('BEDA SUKU?', 540, 200); g.fillStyle = '#ffd2d2'; g.fillText('BEDA SUKU?', 540, 200);
    const k = seg(lt, .5, .9); g.strokeStyle = ORANGE; g.lineWidth = 14; g.beginPath(); g.moveTo(320, 172); g.lineTo(320 + 440 * k, 172); g.stroke(); g.restore();
    const sc = Math.min(1, .5 + lt * 3), yy = 420;
    g.save(); g.translate(540, yy); g.scale(sc, sc); g.textAlign = 'center'; g.font = 'italic 900 140px Kanit'; g.lineJoin = 'round';
    const gr = g.createLinearGradient(0, -135, 0, 10); gr.addColorStop(0, '#e8f6ff'); gr.addColorStop(.46, '#7fe0c8'); gr.addColorStop(.5, '#ffffff'); gr.addColorStop(.54, '#105C43'); gr.addColorStop(.8, '#ff8a6a'); gr.addColorStop(1, '#ffd08a');
    g.strokeStyle = '#08120e'; g.lineWidth = 22; g.strokeText('SATU IMAN', 0, 0); g.strokeStyle = ORANGE; g.lineWidth = 8; g.strokeText('SATU IMAN', 0, 0); g.fillStyle = gr; g.fillText('SATU IMAN', 0, 0); g.restore();
    e.save(); e.translate(540, yy); e.scale(sc, sc); e.textAlign = 'center'; e.font = 'italic 900 140px Kanit'; e.strokeStyle = rgba(ORANGE, .8); e.lineWidth = 14; e.strokeText('SATU IMAN', 0, 0); e.restore();
    if (lt > .5) { const a = seg(lt, .5, .75); g.save(); g.globalAlpha = a; g.fillStyle = rgba('#0a0614', .8); g.beginPath(); g.roundRect(170, 520, 740, 90, 12); g.fill(); g.strokeStyle = '#fff0a0'; g.lineWidth = 3; g.stroke();
      g.font = '700 46px "Barlow SC"'; g.fillStyle = '#fff0a0'; g.textAlign = 'center'; g.fillText('Beda adat, bukan halangan', 540, 582); g.restore(); if (a >= 1) tx('sisa', 'Beda adat, bukan halangan', 170, 520, 740, 90); }
    if (lt < .4) flare(e, 860, 300, 1 - lt * 2, '#fff0c0', { ghosts: false, streak: 900 });
    if (lt > .3) tx('tot', 'BEDA SUKU? SATU IMAN', 40, 100, 1000, 380);
  },

  amak(S) {
    const { g, e, t, lt } = S;
    livingRoom(g, e, lt);
    rumahGadang(g, 470, 380, .55, '#a0602a', '#5a2a1a', null);   // small framed picture of the family house
    celLayer(S, c => {
      c.save(); c.translate(820, 1080); c.scale(-2.2, 2.2); dewi(c, AMK.day, { view: 'q', expr: 'smile', mouth: lips(t, 'I'), E: { lid: .25 }, look: [.5, 0] }); c.restore();
      c.save(); c.translate(300, 1150); c.scale(2.2, 2.2); rizal(c, RIZ.day, { view: 'q', expr: lt > 4.0 ? 'smile' : 'neutral', E: lt > 4.0 ? {} : { brow: [-3, 2, 1] }, look: [.5, .1] }); c.restore();
      phone(c, null, 470, 1420, 150, 260, .15, CREAM, { draw: (cc, x, y, w, h) => { cc.fillStyle = ORANGE; cc.beginPath(); cc.arc(x + w / 2, y + 80, 34, 0, TAU); cc.fill(); cc.fillStyle = '#ffd08a'; cc.beginPath(); cc.arc(x + w / 2, y + 80, 24, 0, TAU); cc.fill(); } });
      handHold(c, RIZ.day, 420, 1500, 1.6, -.2);
    });
    label(g, 'AMAK (IBU RIZAL)', 1040, 1460, KCOL, 50, 'right'); tx('amk', 'AMAK (IBU RIZAL)', 560, 1400, 490, 80);
    return { lift: .03, tint: [1.03, 1, .96] };
  },

  ibud(S) {
    const { g, e, t, lt } = S;
    sewingRoom(g, e, lt, 0, H);
    celLayer(S, c => {
      c.save(); c.translate(800, 1120); c.scale(-2.2, 2.2); dewi(c, IBD.day, { view: 'q', expr: 'smile', E: { lid: .25 }, look: [.5, 0] }); c.restore();
      c.save(); c.translate(300, 1170); c.scale(2.2, 2.2); dewi(c, DEW.day, { view: 'q', expr: lt > 1.6 ? 'smile' : 'neutral', look: [.5, .1] }); c.restore();
    });
    g.fillStyle = '#8a5a32'; g.fillRect(0, 1780, W, 140);
    label(g, 'IBU DEWI', 1040, 1480, '#f0c8e0', 50, 'right'); tx('ibd', 'IBU DEWI', 740, 1420, 310, 80);
    return { lift: .03, tint: [1.03, 1, .96] };
  },

  notify(S) {
    const { t } = S;
    const pings = T.notify.map(x => seg(t, x, x + .35));
    const ui = k => (c, x, y, w, h) => {
      appHead(c, x, y, w, 'Tertarik padamu', h);
      c.fillStyle = '#d8d2bc'; for (let i = 0; i < 5; i++) c.fillRect(x + 30, y + 190 + i * 50, w - 60 - (i % 2) * 60, 16);
      const p = pings[k]; if (p > 0) { const yy = y - 120 + 260 * Math.min(1, p * 1.3); c.fillStyle = '#ffffff'; c.fillRect(x + 10, yy, w - 20, 130); c.strokeStyle = ORANGE; c.lineWidth = 4; c.strokeRect(x + 10, yy, w - 20, 130);
        c.fillStyle = ORANGE; c.beginPath(); c.arc(x + 42, yy + 64, 14, 0, TAU); c.fill(); c.fillStyle = '#2a2a3a'; c.textAlign = 'left'; c.font = '700 29px "Barlow SC"'; c.fillText(k ? 'Rizal tertarik' : 'Dewi tertarik', x + 66, yy + 54); c.font = '600 24px "Barlow SC"'; c.fillText('dengan CV taarufmu', x + 66, yy + 94); c.textAlign = 'center'; }
    };
    twoPhones(S, ui(0), ui(1));
    if (t > T.notify[0] + .05) tx('nt', 'Dewi tertarik. Rizal tertarik.', 80, 420, 920, 980);
  },

  taaruf(S) { return taarufRoom(S, 1 + .05 * eio(S.u)); },
  dialog(S) { return taarufRoom(S, 1.1 + .04 * eio(S.u)); },

  peta(S) {
    const { g, e, lt } = S;
    mapScene(g, e, lt, eio(seg(lt, .3, 2.2)));
    if (lt > 2.3) { const a = seg(lt, 2.3, 2.7); g.save(); g.globalAlpha = a; g.textAlign = 'center'; g.font = 'italic 900 110px Kanit'; g.lineJoin = 'round'; g.strokeStyle = '#08120e'; g.lineWidth = 18; g.strokeText('SATU NIAT', 540, 300); g.fillStyle = '#fff0a0'; g.fillText('SATU NIAT', 540, 300); g.restore(); if (a >= 1) tx('sn', 'SATU NIAT', 200, 200, 680, 130); }
    if (lt > .4) tx('pl', 'PADANG', 150, 700, 300, 80);
    if (lt > 2.2) tx('sl2', 'SOLO', 720, 1180, 220, 80);
    return { lift: .03 };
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
  add('wind', 0, { d: S0('padang') }); add('crowd', S0('padang'), { d: S0('rizal') - S0('padang') });
  add('wind', S0('rizal'), { d: S0('solo') - S0('rizal') });
  add('aircon', S0('solo'), { d: S0('cvmeet') - S0('solo') }); for (let i = 0; i < 6; i++) add('tick', S0('solo') + .6 + i * .18);
  for (let i = 0; i < 3; i++) add('tap', S0('cvmeet') + .5 + i * .5); add('ping', LINES[7].t - .1);
  add('ping', S0('pendamping') + .4); add('ping', LINES[9].t - .2);
  for (let i = 0; i < 3; i++) add('tap', S0('tanda') + .4 + i * .5); add('ping', S0('tanda') + 2.2);
  add('silence', T.silence, { d: .4 });
  add('impact', T.hit); add('whoosh', T.hit - .25);
  add('birds', S0('amak'), { d: S0('notify') - S0('amak') });
  T.notify.forEach(x => add('notify', x));
  add('birds', S0('taaruf'), { d: S0('peta') - S0('taaruf') });
  add('whoosh', S0('peta') + .3); add('ping', S0('peta') + 2.2);
  add('brass', T.title);
  return s;
})();

function taarufRoom(S, z) {
  const { g, e, t, lt } = S;
  for (const c of [g, e]) { c.translate(540, 1000); c.scale(z, z); c.translate(-540, -1000); }
  vgrad(g, 0, 0, W, H, [[0, '#f6dcb8'], [.6, '#e8c09a'], [1, '#a8785a']]);
  cel(g, poly([[300, 140], [780, 140], [780, 640], [300, 640]]), { f: '#cfe8f4', l: '#6a4a32', lw: 10 }); airbrush(g, 540, 380, 220, 160, '#ffffff', .6, .8); g.fillStyle = '#6a4a32'; g.fillRect(535, 140, 10, 500);
  for (const x of [230, 790]) batik(g, x - 10, 120, 80, 580, '#8a5a2a', '#3a2410', x);
  cel(g, poly([[200, 1100], [880, 1100], [900, 1300], [180, 1300]]), { f: '#7a8a6a', s: '#5a6a4a', so: [0, -14], l: '#2a3020', lw: 3 });
  celLayer(S, c => { figure2(c, AYAH.day, 430, 1380, 1.9, 0, { sit: true, peci: true, armA: -.4 }); figure2(c, AMK.day, 660, 1380, 1.75, 0, { sit: true, woman: true, hijab: true, armA: -.3 }); });
  cel(g, poly([[60, 1300], [1020, 1300], [1060, 1420], [20, 1420]]), { f: '#8a5a3a', s: '#5a3a22', so: [0, -18], h: '#b88a5a', ho: [0, 4], l: '#3a2210', lw: 3 });
  g.fillStyle = '#5a3a22'; g.fillRect(20, 1420, 1040, 500);
  celLayer(S, c => {
    for (const [x, col] of [[360, SCOL], [720, FCOL]]) { cel(c, poly([[x - 40, 1230], [x + 40, 1230], [x + 32, 1310], [x - 32, 1310]]), { f: '#f4f2ec', s: '#c8c0b0', so: [-6, 0], l: '#4a4238', lw: 2.4 }); c.fillStyle = col; c.fillRect(x - 40, 1250, 80, 10); }
    c.save(); c.translate(190, 960); c.scale(1.65, 1.65); dewi(c, DEW.day, { view: 'q', expr: speaking(t, 'N') || t > LINES[18].t + LINES[18].d ? 'smile' : 'neutral', mouth: lips(t, 'N'), look: [.6, .1] }); c.restore();
    c.save(); c.translate(890, 975); c.scale(-1.65, 1.65); rizal(c, RIZ.day, { view: 'q', expr: t > LINES[18].t + LINES[18].d ? 'smile' : 'neutral', mouth: lips(t, 'R'), wind: .05, look: [.6, 0] }); c.restore();
  });
  label(g, 'AYAH DEWI', 400, 800, '#2e7a4a', 44, 'center'); label(g, 'AMAK', 700, 860, '#8a2a3a', 44, 'center');
  tx('ay', 'AYAH DEWI', 200, 750, 400, 70); tx('am', 'AMAK', 600, 810, 200, 70);
  return { lift: .03, tint: [1.03, 1, .96] };
}
