// "Yang Mahal Itu Gengsi" — one function per shot. S = { t, lt, u, d, g (colour), e (emissive), A (plates) }
import { canvas, W, H, TAU, rgba, mix, vgrad, airbrush, rng, hash, poly, path, cel, line, LWK } from './cel.js';
import { skylinePlate } from './bg.js';
import { speedLines, flare, lamp } from './fx.js';
import { FAJ, SAL, AYAH, fajri, salma, phone, handHold, figure, figure2 } from './chars.js';
import { T, S0, q8, LINES, shotAt } from './story.js';

const f12 = t => Math.floor(t * 12 + 1e-6);
const f8 = t => Math.floor(t * 8 + 1e-6);
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const seg = (t, a, b) => clamp((t - a) / (b - a));
const eio = t => { t = clamp(t); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
const lerp = (a, b, t) => a + (b - a) * t;
const GREEN = '#105C43', CREAM = '#F8F4E3', ORANGE = '#F04E30';
const FCOL = '#5aa8ff', SCOL = '#ff7aa2';   // Fajri cobalt, Salma rose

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
    phone(c, null, 285, 980, 420, 800, -.05, CREAM, { draw: uiF }); handHold(c, FAJ.night, 220, 1330, 2.4, -.3);
    phone(c, null, 795, 940, 420, 800, .05, CREAM, { draw: uiS }); handHold(c, SAL.night, 870, 1290, 2.4, .3);
  });
  e.fillStyle = rgba('#fff4d8', .07); e.fillRect(95, 600, 380, 760); e.fillRect(605, 560, 380, 760);
  label(g, 'FAJRI', 285, 520, FCOL, 58, 'center'); label(g, 'SALMA', 795, 480, SCOL, 58, 'center');
  tx('lbl', 'FAJRI SALMA', 100, 420, 880, 120);
}

export const SHOT = {

  intro(S) {
    const { g, e, t, lt } = S;
    // top: Fajri at dusk over the city / bottom: Salma in her kindergarten classroom
    g.save(); g.beginPath(); g.rect(0, 0, W, 950); g.clip(); e.save(); e.beginPath(); e.rect(0, 0, W, 950); e.clip();
    vgrad(g, 0, 0, W, 950, [[0, '#1a1650'], [.6, '#6a3a7a'], [1, '#e07a6a']]);
    g.drawImage(S.A.skyDusk.c, -lt * 30, 950 - S.A.skyDusk.h); e.drawImage(S.A.skyDusk.e, -lt * 30, 950 - S.A.skyDusk.h);
    g.restore(); e.restore();
    g.save(); g.beginPath(); g.rect(0, 970, W, 950); g.clip();
    vgrad(g, 0, 970, W, 950, [[0, '#ffe2b8'], [1, '#f4c08a']]);
    cel(g, poly([[60, 1300], [560, 1300], [560, 1620], [60, 1620]]), { f: '#2f5a44', s: '#244634', so: [-10, -10], l: '#3a2a1a', lw: 8 });   // chalkboard
    g.fillStyle = rgba('#ffffff', .8); g.font = '600 64px "Barlow SC"'; g.textAlign = 'left'; g.fillText('A  B  C', 110, 1420); g.fillText('1  2  3', 110, 1520);
    for (let k = 0; k < 9; k++) { const x = 40 + k * 120; cel(g, poly([[x, 1250], [x + 100, 1250], [x + 50, 1300]]), { f: ['#ff7aa2', '#ffd23f', '#5aa8ff'][k % 3], l: '#5a3a22', lw: 2 }); }
    g.restore();
    celLayer(S, c => {
      c.save(); c.beginPath(); c.rect(0, 0, W, 950); c.clip(); c.translate(700, 560); c.scale(1.75, 1.75); fajri(c, FAJ.dawn, { view: 'q', expr: 'neutral', E: { brow: [-3, 2, 1.5] }, look: [-.2, .2], wind: .1 }); c.restore();
      c.save(); c.beginPath(); c.rect(0, 970, W, 950); c.clip(); c.translate(720, 1440); c.scale(1.75, 1.75); salma(c, SAL.day, { view: 'q', expr: blinkAt(t, 3.4) ? 'closed' : 'neutral', E: { brow: [-3, 2, 1.5] }, look: [-.2, .3] }); c.restore();
    });
    g.fillStyle = '#0a0614'; g.fillRect(0, 950, W, 20);
    nameCard(S, T.cardF[0], T.cardF[1], 'FAJRI, 28', 'Teknisi AC', 'Takut biaya nikah', FCOL, 40);
    nameCard(S, T.cardS[0], T.cardS[1], 'SALMA, 26', 'Guru TK', 'Cemas resepsi harus mewah', SCOL, 1000);
  },

  reception(S) {
    const { g, e, t, lt, u } = S, z = 1 + .06 * eio(u);
    for (const c of [g, e]) { c.translate(540, 800); c.scale(z, z); c.translate(-540, -800); }
    vgrad(g, 0, 0, W, H, [[0, '#2a0a1a'], [.5, '#6a1a2a'], [1, '#2a0c14']]);
    bokeh(g, e, 7, 30, ['#ffd890', '#fff0c0', '#ff9a6a'], 0, 1100, [20, 80], .4, lt * 15);
    const ax = 540, ay = 900;
    for (const [c, glow] of [[g, 0], [e, 1]]) {
      c.save(); c.lineWidth = glow ? 30 : 22; c.strokeStyle = glow ? rgba('#ffd890', .5) : '#e2b24e'; c.beginPath(); c.arc(ax, ay, 380, Math.PI, 0); c.stroke();
      c.lineWidth = glow ? 14 : 8; c.strokeStyle = glow ? rgba('#fff0c0', .5) : '#fff0b0'; c.beginPath(); c.arc(ax, ay, 330, Math.PI, 0); c.stroke(); c.restore();
    }
    g.fillStyle = '#e2b24e'; g.fillRect(150, 900, 30, 420); g.fillRect(900, 900, 30, 420);
    const R = rng(3); for (let i = 0; i < 26; i++) { const a = Math.PI + (i / 25) * Math.PI, x = ax + Math.cos(a) * 380, y = ay + Math.sin(a) * 380; const F = new Path2D(); F.arc(x, y, 26 + R() * 12, 0, TAU); cel(g, F, { f: ['#ff9ab8', '#fff4f0', '#ff6a90'][i % 3], s: '#c04a70', so: [-4, -4], l: '#6a1a34', lw: 2 }); }
    vgrad(g, 0, 1300, W, 120, [[0, '#8a2a3a'], [1, '#4a101e']]);
    celLayer(S, c => {
      cel(c, poly([[380, 1050], [480, 1050], [490, 1300], [370, 1300]]), { f: '#f6e6c0', l: '#6a4a22', lw: 2 }); cel(c, poly([[600, 1050], [700, 1050], [710, 1300], [590, 1300]]), { f: '#f6e6c0', l: '#6a4a22', lw: 2 });
      figure2(c, { ...SAL.day, scarf: { f: '#fff4f0', s: '#d8c8c0', l: '#6a4a4a' }, jacket: { f: '#fff4f0', s: '#d8c8c0', h: '#ffffff', l: '#6a4a4a' } }, 430, 1300, .85, 0, { woman: true, hijab: true, sit: true });
      figure2(c, { ...FAJ.day, jacket: { f: '#f6e6c0', s: '#c8b088', h: '#ffffff', l: '#5a4422' } }, 650, 1300, .85, 0, { sit: true, peci: true, flip: true });
    });
    const C = rng(11); for (let i = 0; i < 16; i++) { const x = C() * W, y = 1380 + C() * 60; const P = new Path2D(); P.ellipse(x, y, 40, 48, 0, 0, TAU); P.ellipse(x, y + 110, 80, 70, 0, 0, TAU); g.fillStyle = '#1a0810'; g.fill(P); }
    celLayer(S, c => { c.translate(820, 1300); c.scale(2.1, 2.1); fajri(c, FAJ.night, { view: 'q', expr: lt > 2 ? 'surprised' : 'neutral', look: [-.6, -.4], wind: .05, rim: { c: '#ffd890', d: [-2, -1] } }); });
    flare(e, 540, 640, .35, '#fff0c0', { ghosts: false, streak: 400 });
  },

  chat(S) {
    const { g, e, t, lt } = S;
    vgrad(g, 0, 0, W, H, [[0, '#0a0820'], [1, '#1a1030']]);
    bokeh(g, e, 23, 22, ['#ffd890', '#ff9a6a', '#8fdcff'], 0, H, [40, 140], .3, lt * 30);
    const n = lt > 3.3 ? 3 : lt > .9 ? 2 : 1;
    celLayer(S, c => {
      phone(c, null, 540, 860, 620, 1100, .03, '#e9eef6', { draw: (cc, x, y, w, h) => {
        cc.fillStyle = '#2a5a4a'; cc.fillRect(x, y, w, 110); cc.fillStyle = '#ffffff'; cc.font = '700 44px "Barlow SC"'; cc.textAlign = 'left'; cc.fillText('Bang Rizal', x + 30, y + 72);
        const bub = (yy, lines, me) => { const bw = w - 90, bx = me ? x + w - bw - 20 : x + 20; cc.fillStyle = me ? '#d8f6c8' : '#ffffff'; cc.beginPath(); cc.roundRect(bx, yy, bw, 40 + lines.length * 52, 18); cc.fill();
          cc.fillStyle = '#2a2a3a'; cc.font = '600 40px "Barlow SC"'; cc.textAlign = 'left'; lines.forEach((s, i) => cc.fillText(s, bx + 24, yy + 64 + i * 52)); };
        bub(y + 150, ['Alhamdulillah, resepsi', 'kemarin lancar.'], 0);
        if (n > 1) bub(y + 330, ['Habisnya 150 juta, Jri.', 'Gedung, katering, dekor.'], 0);
        if (n > 2) bub(y + 510, ['150 juta?!'], 1);
      } });
      handHold(c, FAJ.night, 360, 1330, 3.2, -.2);
    });
    e.fillStyle = rgba('#c0d8ff', .08); e.fillRect(250, 320, 580, 1080);
    tx('chat', 'Bang Rizal Alhamdulillah resepsi lancar Habisnya 150 juta', 220, 290, 640, 1140, true);
  },

  savings(S) {
    const { g, e, t, lt } = S, P = FAJ.night;
    vgrad(g, 0, 0, W, H, [[0, '#0a0a24'], [1, '#22183a']]);
    bokeh(g, e, 17, 12, ['#8fdcff', '#ffcf80'], 0, 1100, [40, 120], .22);
    celLayer(S, c => {
      c.save(); c.translate(640, 700); c.scale(2.7, 2.7);
      fajri(c, P, { view: 'q', expr: blinkAt(t, S0('savings') + 2.4) ? 'closed' : 'panting', mouth: 'closed', look: [-.4, .7], wind: .05, rim: { c: '#5aa8ff', d: [-2, 1] } });
      c.restore(); bands(c, lt, ['#5aa8ff'], 300, .12);
      phone(c, null, 290, 1240, 400, 660, -.1, CREAM, { draw: (cc, x, y, w, h) => {
        cc.fillStyle = '#1d3a6a'; cc.fillRect(x, y, w, 80); cc.fillStyle = '#ffffff'; cc.font = '700 34px "Barlow SC"'; cc.textAlign = 'center'; cc.fillText('m-Banking', x + w / 2, y + 54);
        cc.fillStyle = '#4a4a5a'; cc.font = '600 34px "Barlow SC"'; cc.fillText('Saldo tabungan', x + w / 2, y + 170);
        cc.fillStyle = '#1d3a6a'; cc.font = '700 50px "Barlow SC"'; cc.fillText('Rp9.000.000', x + w / 2, y + 240);
        cc.fillStyle = '#d8d2bc'; for (let i = 0; i < 3; i++) cc.fillRect(x + 30, y + 310 + i * 60, w - 60, 30);
      } });
      handHold(c, P, 240, 1510, 2.6, -.2);
    });
    tx('saldo', 'm-Banking Saldo tabungan Rp9.000.000', 100, 900, 400, 420, true);
  },

  salmaHome(S) {
    const { g, e, t, lt } = S, P = SAL.night;
    vgrad(g, 0, 0, W, H, [[0, '#2a1a2a'], [.6, '#5a3040'], [1, '#2a1620']]);
    lamp(g, e, 160, 300, 40, '#ffc880', 1); airbrush(g, 160, 400, 500, 500, '#ffc880', .2, .9);
    cel(g, poly([[700, 120], [1020, 120], [1020, 560], [700, 560]]), { f: '#1a1a40', l: '#3a2430', lw: 8 }); airbrush(g, 860, 300, 120, 80, '#8fdcff', .3, .8);
    const n = lt > 1.6 ? 2 : lt > .4 ? 1 : 0;
    celLayer(S, c => {
      c.save(); c.translate(380, 800); c.scale(2.4, 2.4); salma(c, P, { view: 'q', expr: blinkAt(t, S0('salmaHome') + 3.2) ? 'closed' : 'neutral', E: { lid: .3, brow: [-5, 4, 1] }, look: [.6, .6], rim: { c: '#ffc880', d: [-2, -1] } }); c.restore();
      phone(c, null, 800, 1220, 420, 700, .08, '#e9eef6', { draw: (cc, x, y, w, h) => {
        cc.fillStyle = '#2a5a4a'; cc.fillRect(x, y, w, 90); cc.fillStyle = '#ffffff'; cc.font = '700 34px "Barlow SC"'; cc.textAlign = 'left'; cc.fillText('Keluarga Besar', x + 22, y + 58);
        const bub = (yy, who, s) => { cc.fillStyle = '#ffffff'; cc.beginPath(); cc.roundRect(x + 12, yy, w - 24, 120, 14); cc.fill(); cc.fillStyle = '#c04a70'; cc.font = '700 28px "Barlow SC"'; cc.textAlign = 'left'; cc.fillText(who, x + 28, yy + 40); cc.fillStyle = '#2a2a3a'; cc.font = '600 29px "Barlow SC"'; s.forEach((q, i) => cc.fillText(q, x + 28, yy + 80 + i * 34)); };
        if (n > 0) bub(y + 120, 'Tante Ina', ['Resepsi di gedung ya, Sal']);
        if (n > 1) bub(y + 260, 'Om Hadi', ['Undang 1.000 orang!']);
      } });
      handHold(c, P, 880, 1540, 2.4, .3);
    });
    e.fillStyle = rgba('#fff4d8', .07); e.fillRect(630, 900, 340, 640);
    tx('wa', 'Keluarga Besar Tante Ina Resepsi di gedung ya, Sal Om Hadi Undang 1.000 orang!', 570, 860, 460, 740, true);
  },

  bus(S) {
    const { g, e, t, lt } = S, P = SAL.dawn;
    vgrad(g, 0, 0, W, H, [[0, '#3a1a4a'], [.5, '#c25a6a'], [1, '#3a1a30']]);
    const R = rng(61);
    for (let i = 0; i < 22; i++) { const y = 200 + R() * 1000, h = 10 + R() * 50, L = 300 + R() * 600, v = 500 + R() * 900, col = ['#ffd08a', '#ff9a6a', '#fff0c0'][i % 3], x = ((R() * 3000 - lt * v) % 3400 + 3400) % 3400 - 900;
      for (const [c, a] of [[g, .3], [e, .3]]) { const gr = c.createLinearGradient(x, 0, x + L, 0); gr.addColorStop(0, rgba(col, 0)); gr.addColorStop(.5, rgba(col, a)); gr.addColorStop(1, rgba(col, 0)); c.fillStyle = gr; c.fillRect(x, y, L, h); } }
    g.fillStyle = '#1a1020'; g.fillRect(0, 0, W, 110); g.fillRect(990, 0, 90, H); vgrad(g, 0, 1420, W, H - 1420, [[0, '#2a1a2a'], [1, '#120a12']]);
    g.fillStyle = '#4a3a4a'; g.fillRect(0, 100, W, 14); line(g, [[100, 110], [100, 300]], '#8a8a9a', 6); line(g, [[60, 300], [140, 300]], '#8a8a9a', 6);
    celLayer(S, c => { c.translate(470, 880); c.scale(2.9, 2.9); const blink = blinkAt(t, S0('bus') + 1.6);
      salma(c, P, { view: 'side', expr: blink ? 'closed' : 'neutral', mouth: lips(t, 'N'), E: { lid: .3, brow: [-4, 3, 1] }, rim: { c: '#ffb070', d: [1.6, 1] } });
      c.setTransform(1, 0, 0, 1, 0, 0); bands(c, lt, ['#ffd08a', '#ff9ab0'], 900, .22); });
  },

  rooftop(S) {
    const { g, e, t, lt } = S, P = FAJ.night;
    vgrad(g, 0, 0, W, H, [[0, '#04041a'], [.55, '#1a1248'], [1, '#3a1e5a']]);
    const R = rng(9); for (let i = 0; i < 120; i++) { const y = R() * 900; g.fillStyle = rgba('#ffffff', .2 + R() * .6); g.fillRect(R() * W, y, 2, 2); }
    const M = new Path2D(); M.arc(820, 300, 60, 0, TAU); cel(g, M, { f: '#fff6d8', l: '#c0b090', lw: 2 }); airbrush(e, 820, 300, 160, 160, '#fff0c0', .5, .7);
    g.drawImage(S.A.sky.c, -lt * 18 - 200, 1150 - S.A.sky.h); e.drawImage(S.A.sky.e, -lt * 18 - 200, 1150 - S.A.sky.h);
    vgrad(g, 0, 1150, W, H - 1150, [[0, '#2a2236'], [1, '#100c18']]);
    g.fillStyle = '#3a3248'; g.fillRect(0, 1150, W, 16);
    for (const x of [60, 840]) { cel(g, poly([[x, 1180], [x + 200, 1180], [x + 200, 1330], [x, 1330]]), { f: '#8a8aa0', s: '#5a5a70', so: [-8, -8], l: '#2a2a3a', lw: 3 }); const F = new Path2D(); F.arc(x + 80, 1255, 52, 0, TAU); cel(g, F, { f: '#3a3a4a', l: '#1a1a24', lw: 2 }); }
    celLayer(S, c => { c.translate(520, 980); c.scale(2.9, 2.9);
      fajri(c, P, { view: 'side', expr: blinkAt(t, S0('rooftop') + 1.4) ? 'closed' : 'neutral', mouth: lips(t, 'R'), E: { lid: .42, brow: [-4, 3, 1.5] }, wind: .15, ph: (f12(t) % 6) / 6, rim: { c: '#b0a8ff', d: [1.6, -1] } }); });
  },

  split(S) {
    const { lt } = S;
    const ui = sel => (c, x, y, w, h) => {
      appHead(c, x, y, w, 'Kalkulator', h);
      c.fillStyle = GREEN; c.font = '700 38px "Barlow SC"'; c.textAlign = 'center'; c.fillText('Biaya Nikah', x + w / 2, y + 172);
      c.fillStyle = ORANGE; c.font = '700 28px "Barlow SC"'; c.fillText('Gratis · tanpa daftar', x + w / 2, y + 222);
      ['Lokasi akad', 'Jumlah tamu', 'Mahar', 'Seserahan', 'Dekorasi'].forEach((s, i) => { const yy = y + 270 + i * 66, on = lt > 2.2 + sel * .3 && i <= Math.floor((lt - 2.2) * 2); c.fillStyle = on ? '#e4efe8' : '#ffffff'; c.fillRect(x + 24, yy, w - 48, 52); c.strokeStyle = GREEN; c.lineWidth = 2; c.strokeRect(x + 24, yy, w - 48, 52); c.fillStyle = GREEN; c.font = '600 28px "Barlow SC"'; c.textAlign = 'left'; c.fillText(s, x + 40, yy + 36); });
    };
    twoPhones(S, ui(0), ui(1));
    TX.push({ id: 'sui', text: 'siapnikah.id Kalkulator Biaya Nikah', x0: 0, y0: 0, x1: W, y1: H, pass: true });
  },

  calc(S) {
    const { g, e, t, lt } = S, z = lerp(1, 1.2, eio(seg(lt, 0, 2.5)));
    vgrad(g, 0, 0, W, H, [[0, '#0a0820'], [1, '#1a1030']]);
    bokeh(g, e, 5, 14, ['#ffd890', '#8fdcff'], 0, H, [40, 120], .2);
    for (const c of [g, e]) { c.translate(540, 820); c.scale(z, z); c.translate(-540, -820); }
    const rows = [['Akad di KUA, jam kerja', 0], ['100 tamu × Rp60.000', 6e6], ['Mahar', 3e6], ['Seserahan', 2.5e6], ['Tempat (rumah)', 2e6], ['Dekorasi', 3e6], ['Busana & rias', 4e6], ['Foto & video', 3e6], ['Lain-lain', 5e6]];
    const shown = lt < 3.9 ? 1 : Math.min(rows.length, 2 + Math.floor((lt - 3.9) / .5));
    const total = rows.slice(0, shown).reduce((a, r) => a + r[1], 0);
    const ui = (c, x, y, w, h) => {
      appHead(c, x, y, w, 'Kalkulator Biaya Nikah', h);
      rows.slice(0, shown).forEach(([s, v], i) => { const yy = y + 170 + i * 56, kua = i === 0; c.fillStyle = kua ? '#e4efe8' : '#ffffff'; c.fillRect(x + 14, yy, w - 28, 48); c.fillStyle = '#2a2a3a'; c.font = '600 25px "Barlow SC"'; c.textAlign = 'left'; c.fillText(s, x + 26, yy + 33); c.textAlign = 'right'; c.fillStyle = kua ? ORANGE : GREEN; c.font = '700 25px "Barlow SC"'; c.fillText(rp(v), x + w - 26, yy + 33); });
      const yb = y + 690; c.fillStyle = GREEN; c.fillRect(x, yb, w, 130); c.fillStyle = '#ffffff'; c.textAlign = 'center'; c.font = '600 26px "Barlow SC"'; c.fillText('Perkiraan total biaya', x + w / 2, yb + 40); c.font = '700 46px "Barlow SC"'; c.fillText(rp(total), x + w / 2, yb + 96);
    };
    celLayer(S, c => { phone(c, null, 540, 820, 500, 960, 0, CREAM, { draw: ui }); });
    e.fillStyle = rgba('#fff4d8', .07); e.fillRect(320, 370, 440, 900);
    if (lt > .9 && lt < 3.9) { const k = Math.min(1, (lt - .9) * 6), sc = 1.6 - .6 * k;
      g.save(); g.translate(780, 470); g.rotate(-.12); g.scale(sc, sc); g.globalAlpha = k; g.fillStyle = rgba(CREAM, .9); g.beginPath(); g.roundRect(-150, -70, 300, 140, 16); g.fill(); g.strokeStyle = ORANGE; g.lineWidth = 10; g.stroke();
      g.font = 'italic 900 100px Kanit'; g.textAlign = 'center'; g.fillStyle = ORANGE; g.fillText('Rp0', 0, 36); g.restore(); }
    TX.push({ id: 'calc', text: 'Kalkulator Biaya Nikah Rp0', x0: 0, y0: 0, x1: W, y1: H, pass: true });
  },

  total(S) {
    const { g, e, t, lt } = S, fr = Math.floor(lt * 24);
    if (fr < 2) {
      g.fillStyle = '#ffffff'; g.fillRect(0, 0, W, H); speedLines(g, fr, { type: 'radial', cx: 540, cy: 900, n: 120, col: '#000000', a: .9 });
      celLayer(S, c => { c.translate(540, 1000); c.scale(3, 3); fajri(c, FAJ.sil, { view: 'q', expr: 'surprised' }); }, { occlude: false });
      return { power: 1 };
    }
    vgrad(g, 0, 0, W, H, [[0, '#1e8a66'], [.55, '#7fd0a8'], [1, '#ffe6a8']]);
    speedLines(g, f12(t), { type: 'radial', cx: 540, cy: 520, n: 110, col: '#ffffff', a: .55 }); speedLines(e, f12(t), { type: 'radial', cx: 540, cy: 520, n: 40, col: '#fff0c0', a: .3 });
    const bounce = Math.abs(Math.sin(lt * 7)) * 30 * Math.exp(-lt * 1.5);
    celLayer(S, c => { c.translate(560, 1180 - bounce); c.scale(2.9, 2.9); fajri(c, FAJ.day, { view: 'q', expr: lt > 3.3 ? 'smile' : 'smileopen', wind: .3, ph: (f12(t) % 4) / 4 }); });
    g.save(); g.textAlign = 'center'; g.font = 'italic 800 74px Kanit'; g.lineJoin = 'round'; g.strokeStyle = '#120830'; g.lineWidth = 12; g.strokeText('Rp150 JUTA', 540, 190); g.fillStyle = '#ffd2d2'; g.fillText('Rp150 JUTA', 540, 190);
    const k = seg(lt, .5, .9); g.strokeStyle = ORANGE; g.lineWidth = 14; g.beginPath(); g.moveTo(300, 165); g.lineTo(300 + 480 * k, 165); g.stroke(); g.restore();
    const sc = Math.min(1, .5 + lt * 3), y = 440;
    g.save(); g.translate(540, y); g.scale(sc, sc); g.textAlign = 'center'; g.font = 'italic 900 140px Kanit'; g.lineJoin = 'round';
    const gr = g.createLinearGradient(0, -130, 0, 10); gr.addColorStop(0, '#e8f6ff'); gr.addColorStop(.46, '#7fe0c8'); gr.addColorStop(.5, '#ffffff'); gr.addColorStop(.54, '#105C43'); gr.addColorStop(.8, '#ff8a6a'); gr.addColorStop(1, '#ffd08a');
    g.strokeStyle = '#08120e'; g.lineWidth = 22; g.strokeText('Rp28,5 JUTA', 0, 0); g.strokeStyle = ORANGE; g.lineWidth = 8; g.strokeText('Rp28,5 JUTA', 0, 0); g.fillStyle = gr; g.fillText('Rp28,5 JUTA', 0, 0); g.restore();
    e.save(); e.translate(540, y); e.scale(sc, sc); e.textAlign = 'center'; e.font = 'italic 900 140px Kanit'; e.strokeStyle = rgba(ORANGE, .8); e.lineWidth = 14; e.strokeText('Rp28,5 JUTA', 0, 0); e.restore();
    if (lt > 1.2) { const a = seg(lt, 1.2, 1.5); g.save(); g.globalAlpha = a; g.fillStyle = rgba('#0a0614', .8); g.beginPath(); g.roundRect(170, 520, 740, 90, 12); g.fill(); g.strokeStyle = '#fff0a0'; g.lineWidth = 3; g.stroke();
      g.font = '700 46px "Barlow SC"'; g.fillStyle = '#fff0a0'; g.textAlign = 'center'; g.fillText('Tabung Rp1,6 juta/bulan', 540, 582); g.restore(); if (a >= 1) tx('tab', 'Tabung Rp1,6 juta/bulan', 170, 520, 740, 90); }
    if (lt < .4) flare(e, 860, 300, 1 - lt * 2, '#fff0c0', { ghosts: false, streak: 900 });
    if (lt > .3) tx('tot', 'Rp150 JUTA Rp28,5 JUTA', 40, 100, 1000, 380);
  },

  jar(S) {
    const { g, e, t, lt } = S, P = FAJ.day;
    vgrad(g, 0, 0, W, H, [[0, '#cfe6ff'], [.5, '#f0ecfa'], [1, '#d8c8e0']]);
    cel(g, poly([[620, 160], [1010, 160], [1010, 860], [620, 860]]), { f: '#ffe6b0', l: '#3a4660', lw: 6 });
    airbrush(g, 820, 400, 220, 160, '#ffffff', .7, .8); g.fillStyle = '#3a4660'; g.fillRect(810, 160, 10, 700); g.fillRect(620, 505, 390, 10);
    airbrush(e, 820, 400, 260, 200, '#fff0c0', .3, .8);
    celLayer(S, c => { c.translate(420, 780); c.scale(2.5, 2.5); fajri(c, P, { view: 'q', expr: lt > 1 ? 'determined' : 'neutral', wind: .05, look: [.4, .6] }); });
    vgrad(g, 0, 1380, W, H - 1380, [[0, '#a87850'], [1, '#6a4a32']]);
    const fill = .15 + .75 * seg(lt, .8, 4.6), month = Math.min(12, 1 + Math.floor(seg(lt, .8, 4.6) * 11.99));
    celLayer(S, c => {
      cel(c, poly([[660, 1080], [940, 1080], [960, 1420], [640, 1420]]), { f: '#cfe6f0', l: '#4a6a98', lw: 3 });
      cel(c, poly([[650, 1420 - 320 * fill], [950, 1420 - 320 * fill], [958, 1414], [646, 1414]]), { f: '#e2b24e', s: '#9a6c28', so: [-6, -6], l: '#4d3210', lw: 2 });
      cel(c, poly([[690, 1040], [910, 1040], [910, 1084], [690, 1084]]), { f: '#5aa8ff', l: '#10264e', lw: 2 });
      cel(c, poly([[670, 1190], [930, 1190], [930, 1290], [670, 1290]]), { f: CREAM, l: '#5a4a32', lw: 2 });
      c.fillStyle = GREEN; c.font = '700 36px "Barlow SC"'; c.textAlign = 'center'; c.fillText('Tabungan Nikah', 800, 1253);
      cel(c, poly([[90, 1160], [420, 1160], [420, 1400], [90, 1400]]), { f: '#ffffff', l: '#3a4660', lw: 3 }); c.fillStyle = ORANGE; c.fillRect(90, 1160, 330, 60);
      c.fillStyle = '#ffffff'; c.font = '700 36px "Barlow SC"'; c.fillText('BULAN KE', 255, 1203); c.fillStyle = '#2a2a3a'; c.font = 'italic 900 120px Kanit'; c.fillText(String(month), 255, 1360);
    });
    if (lt > .8) { const k = f8(t) % 6; if (k < 2) flare(e, 700 + k * 60, 1420 - 320 * fill, .25, '#fff0b0', { ghosts: false, streak: 200 }); }
    tx('jar', 'Tabungan Nikah', 670, 1190, 260, 100); tx('bln', 'BULAN KE', 90, 1160, 330, 240);
    return { lift: .02, tint: [1.02, 1, .98] };
  },

  family(S) {
    const { g, e, t, lt } = S;
    vgrad(g, 0, 0, W, H, [[0, '#f0d0b0'], [.6, '#e0b090'], [1, '#9a6a50']]);
    cel(g, poly([[380, 160], [700, 160], [700, 420], [380, 420]]), { f: '#f6e6c8', l: '#6a4a32', lw: 6 }); airbrush(g, 540, 290, 110, 80, '#c8e0c0', .6, .8);
    lamp(g, e, 900, 200, 36, '#ffd890', .8);
    const smile = lt > 4.1;
    celLayer(S, c => {
      c.save(); c.translate(270, 1000); c.scale(2.3, 2.3); salma(c, SAL.day, { view: 'q', expr: lt > 4.5 ? 'smile' : 'neutral', mouth: lips(t, 'N'), E: lt > 4.5 ? {} : { brow: [-3, 2, 1.5] }, look: [.5, 0] }); c.restore();
      c.save(); c.translate(850, 960); c.scale(-2.3, 2.3); fajri(c, AYAH.day, { view: 'q', expr: smile ? 'smile' : 'neutral', look: [.5, 0], wind: 0 }); peci(c); c.restore();
    });
    label(g, 'AYAH', 1040, 560, '#9ac8a8', 50, 'right');
    tx('ay', 'AYAH', 880, 500, 180, 80);
    return { lift: .03, tint: [1.03, 1, .96] };
  },

  cv(S) {
    const { lt } = S;
    const ui = who => (c, x, y, w, h) => {
      appHead(c, x, y, w, 'CV Taaruf', h);
      c.fillStyle = '#2a2a3a'; c.font = '600 28px "Barlow SC"'; c.textAlign = 'center'; c.fillText(who, x + w / 2, y + 176);
      for (let i = 0; i < 3; i++) { c.fillStyle = '#d8d2bc'; c.fillRect(x + 30, y + 210 + i * 40, w - 60 - (i % 2) * 50, 16); }
      const on = lt > 1.2; c.fillStyle = on ? '#e4efe8' : '#ffffff'; c.fillRect(x + 18, y + 350, w - 36, 210); c.strokeStyle = on ? ORANGE : GREEN; c.lineWidth = on ? 4 : 2; c.strokeRect(x + 18, y + 350, w - 36, 210);
      c.fillStyle = GREEN; c.font = '700 28px "Barlow SC"'; c.fillText('Rencana pernikahan', x + w / 2, y + 398);
      c.fillStyle = '#2a2a3a'; c.font = '600 28px "Barlow SC"'; c.fillText('Akad di KUA,', x + w / 2, y + 452); c.fillText('walimah sederhana', x + w / 2, y + 494);
      if (lt > 2.4) { c.fillStyle = GREEN; c.font = '700 28px "Barlow SC"'; c.fillText('Tersimpan', x + w / 2, y + 620); }
    };
    twoPhones(S, ui('Fajri, 28'), ui('Salma, 26'));
    TX.push({ id: 'cvui', text: 'CV Taaruf Rencana pernikahan', x0: 0, y0: 0, x1: W, y1: H, pass: true });
  },

  notify(S) {
    const { t } = S;
    const pings = T.notify.map(x => seg(t, x, x + .35));
    const ui = k => (c, x, y, w, h) => {
      appHead(c, x, y, w, 'Tertarik padamu', h);
      c.fillStyle = '#d8d2bc'; for (let i = 0; i < 5; i++) c.fillRect(x + 30, y + 190 + i * 50, w - 60 - (i % 2) * 60, 16);
      const p = pings[k]; if (p > 0) { const yy = y - 120 + 260 * Math.min(1, p * 1.3); c.fillStyle = '#ffffff'; c.fillRect(x + 10, yy, w - 20, 130); c.strokeStyle = ORANGE; c.lineWidth = 4; c.strokeRect(x + 10, yy, w - 20, 130);
        c.fillStyle = ORANGE; c.beginPath(); c.arc(x + 42, yy + 64, 14, 0, TAU); c.fill(); c.fillStyle = '#2a2a3a'; c.textAlign = 'left'; c.font = '700 29px "Barlow SC"'; c.fillText(k ? 'Fajri tertarik' : 'Salma tertarik', x + 66, yy + 54); c.font = '600 24px "Barlow SC"'; c.fillText('dengan CV taarufmu', x + 66, yy + 94); c.textAlign = 'center'; }
    };
    twoPhones(S, ui(0), ui(1));
    if (t > T.notify[0] + .3) tx('nt', 'Salma tertarik. Fajri tertarik.', 80, 420, 920, 980);
  },

  taaruf(S) {
    const { g, e, t, lt, u } = S, z = 1 + .05 * eio(u);
    for (const c of [g, e]) { c.translate(540, 1000); c.scale(z, z); c.translate(-540, -1000); }
    vgrad(g, 0, 0, W, H, [[0, '#f6dcb8'], [.6, '#e8c09a'], [1, '#a8785a']]);
    cel(g, poly([[300, 140], [780, 140], [780, 640], [300, 640]]), { f: '#cfe8f4', l: '#6a4a32', lw: 10 }); airbrush(g, 540, 380, 220, 160, '#ffffff', .6, .8); g.fillStyle = '#6a4a32'; g.fillRect(535, 140, 10, 500);
    for (const x of [230, 790]) cel(g, poly([[x, 120], [x + 60, 120], [x + 70, 700], [x - 10, 700]]), { f: '#c87a5a', s: '#9a5a40', so: [6, 0], l: '#5a2a1a', lw: 3 });
    cel(g, poly([[300, 1100], [780, 1100], [800, 1300], [280, 1300]]), { f: '#7a8a6a', s: '#5a6a4a', so: [0, -14], l: '#2a3020', lw: 3 });
    celLayer(S, c => { figure2(c, AYAH.day, 520, 1380, 1.9, 0, { sit: true, peci: true, armA: -.4 }); });
    cel(g, poly([[60, 1300], [1020, 1300], [1060, 1420], [20, 1420]]), { f: '#8a5a3a', s: '#5a3a22', so: [0, -18], h: '#b88a5a', ho: [0, 4], l: '#3a2210', lw: 3 });
    g.fillStyle = '#5a3a22'; g.fillRect(20, 1420, 1040, 500);
    celLayer(S, c => {
      for (const [x, col] of [[360, SCOL], [720, FCOL]]) { cel(c, poly([[x - 40, 1230], [x + 40, 1230], [x + 32, 1310], [x - 32, 1310]]), { f: '#f4f2ec', s: '#c8c0b0', so: [-6, 0], l: '#4a4238', lw: 2.4 }); c.fillStyle = col; c.fillRect(x - 40, 1250, 80, 10); }
      c.save(); c.translate(190, 960); c.scale(1.65, 1.65); salma(c, SAL.day, { view: 'q', expr: speaking(t, 'N') || lt > 4.6 ? 'smile' : 'neutral', mouth: lips(t, 'N'), look: [.6, .1] }); c.restore();
      c.save(); c.translate(890, 975); c.scale(-1.65, 1.65); fajri(c, FAJ.day, { view: 'q', expr: lt > 3.3 ? 'smile' : 'neutral', mouth: lips(t, 'R'), wind: .05, look: [.6, 0] }); c.restore();
    });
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
    g.globalAlpha = seg(lt, 1.6, 2.0); g.font = '700 44px "Barlow SC"'; g.fillStyle = '#8ff4ff'; g.strokeText('Hitung biaya nikahmu, gratis', W / 2, cy + 330); g.fillText('Hitung biaya nikahmu, gratis', W / 2, cy + 330);
    g.restore();
    e.save(); e.textAlign = 'center'; e.font = 'italic 900 150px Kanit'; e.lineJoin = 'round'; e.strokeStyle = rgba(ORANGE, .85 * flick); e.lineWidth = 14; e.strokeText('siapnikah.id', W / 2, cy); e.fillStyle = rgba('#9fffe0', .3 * flick); e.fillText('siapnikah.id', W / 2, cy); e.restore();
    const sx = -300 + seg(lt, .4, 1.4) * 1700; e.save(); e.globalCompositeOperation = 'lighter'; const sg = e.createLinearGradient(sx - 100, 0, sx + 100, 0); sg.addColorStop(0, rgba('#ffffff', 0)); sg.addColorStop(.5, rgba('#ffffff', .7)); sg.addColorStop(1, rgba('#ffffff', 0)); e.fillStyle = sg; e.fillRect(sx - 100, cy - 150, 200, 180); e.restore();
    const ga = Math.sin(seg(lt, 1.3, 1.8) * Math.PI); if (ga > 0) flare(e, W / 2 - 390, cy - 110, .5 * ga, '#bfe6ff', { ghosts: false, streak: 500 });
    if (lt > .5) tx('title', 'siapnikah.id', 60, cy - 150, 960, 180);
    if (lt > 1.3) tx('tag', 'Bukan cari jodoh. Tapi siap untuk yang tepat.', 120, cy + 90, 840, 140);
    if (lt > 2.0) tx('cta', 'Hitung biaya nikahmu, gratis', 160, cy + 290, 760, 60);
  },
};

// on-screen texts at t (readcheck)
export function texts(t) { TX = []; const [t0, t1, name] = shotAt(t); const [c1, g1] = canvas(W, H), [c2, g2] = canvas(W, H); try { SHOT[name]({ t, lt: t - t0, u: (t - t0) / (t1 - t0), d: t1 - t0, g: g1, e: g2, A: window.__A || {} }); } catch (x) { } return TX; }

// sound events for the mixer
export const SFX = (() => {
  const s = {}, add = (k, t, o = {}) => (s[k] = s[k] || []).push({ t, ...o });
  add('whoosh', T.cardF[0]); add('whoosh', T.cardS[0]);
  add('crowd', S0('reception') - .4, { d: S0('chat') - S0('reception') + .6 });
  add('ping', S0('chat') + .2); add('ping', S0('chat') + 1.0); add('tap', S0('chat') + 3.1); add('tap', S0('chat') + 3.2); add('ping', S0('chat') + 3.35);
  add('aircon', S0('savings'), { d: S0('salmaHome') - S0('savings') });
  add('ping', S0('salmaHome') + .45); add('ping', S0('salmaHome') + 1.65);
  add('carin', S0('bus'), { d: S0('rooftop') - S0('bus') });
  add('wind', S0('rooftop'), { d: S0('split') - S0('rooftop') });
  add('tap', S0('split') + 2.2); add('tap', S0('split') + 2.7);
  add('thunk', S0('calc') + .95); for (let k = 0; k < 8; k++) add('tick', S0('calc') + 4.4 + k * .5);
  add('silence', T.silence, { d: .5 });
  add('impact', T.hit); add('whoosh', T.hit - .25);
  add('birds', S0('jar'), { d: S0('family') - S0('jar') }); for (let k = 0; k < 6; k++) add('coin', S0('jar') + 1 + k * .65);
  add('tap', S0('cv') + 2.4);
  T.notify.forEach(x => add('notify', x));
  add('birds', S0('taaruf'), { d: S0('endcard') - S0('taaruf') });
  add('brass', T.title);
  return s;
})();
