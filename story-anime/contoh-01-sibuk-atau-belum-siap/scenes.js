// One function per shot. S = { t, lt, u, d, g (colour), e (emissive), A (plates) }
import { canvas, W, H, TAU, rgba, mix, vgrad, airbrush, rng, hash, poly, path, cel, line, LWK } from './cel.js';
import { streetPlate, skylinePlate, smear, reflectPlate, drawLoop, NEON } from './bg.js';
import { rain, splashes, speedLines, flare, lamp } from './fx.js';
import { NAD, RAK, RAK_SHIRT, nadia, raka, phone, handHold, figure, scooter } from './chars.js';
import { T, S0, q12, q8, bar, BEAT } from './story.js';

const f12 = t => Math.floor(t * 12 + 1e-6);
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const seg = (t, a, b) => clamp((t - a) / (b - a));
const ss = t => { t = clamp(t); return t * t * (3 - 2 * t); };
const eio = t => { t = clamp(t); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
const lerp = (a, b, t) => a + (b - a) * t;

// cel layer: drawn offscreen, pasted, and stamped black into the emissive canvas so glow can't bleed through it
const [LC, LG] = canvas(W, H), [MC, MG] = canvas(W, H);
function celLayer(S, fn, o = {}) {
  LG.setTransform(1, 0, 0, 1, 0, 0); LG.clearRect(0, 0, W, H); LG.globalAlpha = 1; LG.globalCompositeOperation = 'source-over';
  fn(LG);
  S.g.drawImage(LC, 0, 0);
  if (o.occlude !== false) { MG.setTransform(1, 0, 0, 1, 0, 0); MG.globalCompositeOperation = 'source-over'; MG.clearRect(0, 0, W, H); MG.drawImage(LC, 0, 0); MG.globalCompositeOperation = 'source-in'; MG.fillStyle = '#000'; MG.fillRect(0, 0, W, H); MG.globalCompositeOperation = 'source-over'; S.e.drawImage(MC, 0, 0); }
}
// light bands sweeping across a held cel (source-atop on the cel layer)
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
const blinkAt = (t, t0) => Math.floor(q8(t) * 8) === Math.floor(t0 * 8);

// ——— plates painted once ———
export function assets() {
  const A = {};
  A.street = smear(streetPlate(4200, 700, 3, 'night'), 16, 8); A.refl = reflectPlate(A.street, 420, .8);
  A.sky = skylinePlate(3600, 620, 9, 'night');
  A.skyDusk = skylinePlate(3600, 700, 5, 'dawn');
  // the office tower: tall interior plate for the crane-down (colour + emissive)
  { const Hh = 3000, [c, g] = canvas(W, Hh), [ec, e] = canvas(W, Hh), R = rng(41);
    vgrad(g, 0, 0, W, 1500, [[0, '#05041a'], [.6, '#120a38'], [1, '#2a1250']]); e.fillStyle = '#000'; e.fillRect(0, 0, W, Hh);
    for (let i = 0; i < 140; i++) { g.fillStyle = rgba('#ffffff', .2 + R() * .5); g.fillRect(R() * W, R() * 700, 2, 2); }
    // city through the glass wall
    for (let x = -40; x < W;) { const w = 70 + R() * 150, h = 400 + R() * 700, y = 1500 - h; g.fillStyle = R() < .5 ? '#1a1440' : '#241a50'; g.fillRect(x, y, w, h);
      for (let yy = y + 16; yy < 1480; yy += 24) for (let xx = x + 8; xx < x + w - 10; xx += 18) if (R() < .22) { const cc = R() < .8 ? '#ffcf80' : '#8fdcff'; g.fillStyle = rgba(cc, .7); g.fillRect(xx, yy, 8, 10); e.fillStyle = rgba(cc, .3); e.fillRect(xx, yy, 8, 10); }
      x += w + R() * 20; }
    vgrad(g, 0, 1100, W, 400, [[0, rgba('#ff4fa8', 0)], [1, rgba('#ff4fa8', .25)]]);
    // window mullions
    g.fillStyle = '#0c0a1e'; for (let x = 0; x <= W; x += 270) g.fillRect(x - 8, 0, 16, 1520); g.fillRect(0, 1500, W, 30);
    // office floor
    vgrad(g, 0, 1530, W, Hh - 1530, [[0, '#1a1630'], [1, '#0a0814']]);
    for (let r = 0; r < 4; r++) for (let k = 0; k < 3; k++) {   // dark desks with off monitors
      const y = 1820 + r * 300, x = 90 + k * 330 + (r % 2) * 60;
      g.fillStyle = '#26223e'; g.fillRect(x, y, 250, 24); g.fillStyle = '#14122a'; g.fillRect(x + 20, y + 24, 12, 120); g.fillRect(x + 218, y + 24, 12, 120);
      g.fillStyle = '#0e0c1e'; g.fillRect(x + 80, y - 90, 110, 80); g.fillRect(x + 128, y - 10, 14, 10);
    }
    A.office = { c, e: ec, h: Hh };
  }
  // sunset street (one long strip, side tracking)
  { const LW = 3600, [c, g] = canvas(LW, H), [ec, e] = canvas(LW, H), R = rng(77);
    vgrad(g, 0, 0, LW, H, [[0, '#3a2a6a'], [.35, '#c25a7a'], [.6, '#ff9a5a'], [.72, '#ffd08a'], [1, '#6a3a5a']]); e.fillStyle = '#000'; e.fillRect(0, 0, LW, H);
    for (let i = 0; i < 12; i++) airbrush(g, R() * LW, 300 + R() * 500, 260 + R() * 300, 50 + R() * 40, R() < .5 ? '#ffb08a' : '#ff8aa0', .35, .8);
    for (let x = 0; x < LW;) { const w = 140 + R() * 260, h = 500 + R() * 600; g.fillStyle = mix('#5a2a5a', '#3a1a40', R()); g.fillRect(x, 1360 - h, w, h);
      g.fillStyle = rgba('#ffb070', .5); g.fillRect(x, 1360 - h, 4, h);
      for (let yy = 1360 - h + 20; yy < 1330; yy += 28) for (let xx = x + 12; xx < x + w - 14; xx += 22) if (R() < .12) { g.fillStyle = '#ffd890'; g.fillRect(xx, yy, 9, 12); e.fillStyle = rgba('#ffd890', .4); e.fillRect(xx, yy, 9, 12); }
      x += w + R() * 30; }
    vgrad(g, 0, 1360, LW, H - 1360, [[0, '#7a4a5a'], [1, '#3a2034']]);
    g.fillStyle = '#ffcf9a'; g.fillRect(0, 1360, LW, 6);
    A.sunset = { c, e: ec, w: LW };
  }
  // apartment facade at dusk for the crane-up
  { const Hh = 3400, [c, g] = canvas(W, Hh), [ec, e] = canvas(W, Hh), R = rng(55);
    vgrad(g, 0, 0, W, Hh, [[0, '#0a0a34'], [.3, '#2a1a5a'], [.6, '#a04a7a'], [.8, '#ff9a6a'], [1, '#ffc88a']]); e.fillStyle = '#000'; e.fillRect(0, 0, W, Hh);
    for (let i = 0; i < 160; i++) { const y = R() * 1000; g.fillStyle = rgba('#ffffff', .15 + R() * .6 * (1 - y / 1000)); g.fillRect(R() * W, y, 2, 2); }
    // far skyline at the bottom
    for (let x = 0; x < W;) { const w = 50 + R() * 120, h = 200 + R() * 400; g.fillStyle = '#4a2a5a'; g.fillRect(x, Hh - h, w, h); x += w; }
    // two apartment blocks (left low, right taller)
    const block = (x0, w, top) => { g.fillStyle = '#3a2e5a'; g.fillRect(x0, top, w, Hh - top); g.fillStyle = rgba('#ffb080', .35); g.fillRect(x0 + w - 6, top, 6, Hh - top);
      for (let y = top + 60; y < Hh - 40; y += 190) { g.fillStyle = '#2a2244'; g.fillRect(x0 - 16, y + 120, w + 32, 16); g.strokeStyle = '#1a1430'; g.lineWidth = 4; for (let xx = x0; xx < x0 + w; xx += 28) { g.beginPath(); g.moveTo(xx, y + 80); g.lineTo(xx, y + 120); g.stroke(); } g.fillRect(x0 - 16, y + 76, w + 32, 6);
        for (let xx = x0 + 30; xx < x0 + w - 60; xx += 110) { const lit = R() < .5; g.fillStyle = lit ? '#ffd890' : '#4a3e6e'; g.fillRect(xx, y + 10, 60, 64); if (lit) { e.fillStyle = rgba('#ffd890', .5); e.fillRect(xx, y + 10, 60, 64); } } } };
    block(40, 440, 1500); block(600, 440, 1100);
    A.apt = { c, e: ec, h: Hh };
  }
  return A;
}
// draw a section of a tall plate: world y offset oy
const tall = (S, P, oy) => { S.g.drawImage(P.c, 0, -oy); S.e.drawImage(P.e, 0, -oy); };

// ——— on-screen texts (for readcheck) ———
let TX = [];
const tx = (id, text, x0, y0, w, h, pass) => TX.push({ id, text, x0, y0, x1: x0 + w, y1: y0 + h, ...(pass ? { pass: true } : {}) });

// ——— shots ———

// 80s name card: a slanted colour band slides in on 12 fps steps, name in chrome italic, details beneath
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
  tx('card' + name, name + ' ' + line2 + ' ' + line3, 0, y, 900, 230);
}

export const SHOT = {

  intro(S) {
    const { g, e, t, lt, u } = S;
    // split: the office tower at night (top) / the rainy street (bottom)
    g.save(); g.beginPath(); g.rect(0, 0, W, 950); g.clip(); e.save(); e.beginPath(); e.rect(0, 0, W, 950); e.clip();
    tall(S, S.A.office, 700 + u * 80);
    const dx = 620, dy = 2300 - (700 + u * 80); airbrush(e, dx + 40, dy - 120, 200, 160, '#35e7ff', .45, .8); e.fillStyle = rgba('#9fe8ff', .8); e.fillRect(dx, dy - 112, 122, 90);
    g.fillStyle = '#9fe8ff'; g.fillRect(dx, dy - 112, 122, 90);
    g.restore(); e.restore();
    g.save(); g.beginPath(); g.rect(0, 970, W, 950); g.clip(); e.save(); e.beginPath(); e.rect(0, 970, W, 950); e.clip();
    g.translate(0, 600); e.translate(0, 600);
    const fx = -t * 300; vgrad(g, 0, 0, W, 900, [[0, '#06051c'], [1, '#5a2a6a']]);
    drawLoop(g, S.A.street.c, S.A.street.w, fx, 1180 - 700); drawLoop(e, S.A.street.e, S.A.street.w, fx, 1180 - 700);
    vgrad(g, 0, 1180, W, 400, [[0, '#140d24'], [1, '#08050e']]); drawLoop(g, S.A.refl.c, S.A.refl.w, fx, 1180);
    g.restore(); e.restore();
    rain(g, e, f12(t), { n: 120, ang: .3, len: [60, 140], a: .3, seed: 2 });
    g.fillStyle = '#0a0614'; g.fillRect(0, 950, W, 20);
    // labels for the two halves
    g.save(); g.font = 'italic 800 64px Kanit'; g.textAlign = 'left'; g.lineJoin = 'round';
    for (const [txt, y, col] of [['NADIA', 120, '#1fc4b2'], ['RAKA', 1090, '#ff8a3c']]) { const a = seg(lt, 1.0, 1.4); g.globalAlpha = a; g.strokeStyle = '#0a0614'; g.lineWidth = 10; g.strokeText(txt, 50, y); g.fillStyle = col; g.fillText(txt, 50, y); }
    g.restore();
    if (lt > 1.0) { tx('i1', 'NADIA', 40, 60, 260, 90); tx('i2', 'RAKA', 40, 1030, 220, 90); }
  },
  split(S) {
    const { g, e, t, lt } = S;
    const half = (y0, P, handPal, caseCol, sel, who) => {
      g.save(); g.beginPath(); g.rect(0, y0, W, 950); g.clip();
      vgrad(g, 0, y0, W, 950, who ? [[0, '#14081e'], [1, '#2a1030']] : [[0, '#0a0820'], [1, '#1a1030']]);
      bokeh(g, null, who ? 71 : 72, 10, who ? ['#ffb060', '#ff4fa8'] : ['#8fdcff', '#ffcf80'], y0, y0 + 950, [40, 100], .25);
      g.restore();
      const ui = (c, x, y, w, h) => {
        c.fillStyle = '#F8F4E3'; c.fillRect(x, y, w, h); c.fillStyle = '#105C43'; c.fillRect(x, y, w, 64); c.fillStyle = '#ffffff'; c.font = '700 30px "Barlow SC"'; c.textAlign = 'center'; c.fillText('siapnikah.id', x + w / 2, y + 44);
        c.fillStyle = '#105C43'; c.font = '700 36px "Barlow SC"'; c.fillText('Cermin Diri Pranikah', x + w / 2, y + 130);
        c.fillStyle = '#d8d2bc'; c.fillRect(x + 30, y + 160, w - 60, 10); c.fillStyle = '#F04E30'; c.fillRect(x + 30, y + 160, (w - 60) * (.2 + .5 * seg(lt, 1, 5)), 10);
        c.fillStyle = '#2a2a3a'; c.font = '600 28px "Barlow SC"'; c.fillText('Apa yang membuatmu', x + w / 2, y + 220); c.fillText('menunda menikah?', x + w / 2, y + 254);
        ['Pekerjaan', 'Belum mapan', 'Belum siap diri'].forEach((s2, i) => { const yy = y + 290 + i * 64, on = lt > 3 && i === sel; c.fillStyle = on ? '#105C43' : '#ffffff'; c.fillRect(x + 30, yy, w - 60, 50); c.strokeStyle = '#105C43'; c.lineWidth = 2; c.strokeRect(x + 30, yy, w - 60, 50); c.fillStyle = on ? '#ffffff' : '#105C43'; c.font = '600 26px "Barlow SC"'; c.fillText(s2, x + w / 2, yy + 34); });
      };
      celLayer(S, c => { c.save(); c.beginPath(); c.rect(0, y0, W, 950); c.clip();
        phone(c, null, who ? 640 : 440, y0 + 470, 360, 640, who ? .06 : -.06, '#F8F4E3', { draw: ui });
        cel(c, poly([[who ? 815 : 255, y0 + 150], [who ? 840 : 280, y0 + 150], [who ? 840 : 280, y0 + 790], [who ? 815 : 255, y0 + 790]]), { f: caseCol, l: '#0a0a12', lw: 2 });
        handHold(c, handPal, who ? 740 : 340, y0 + 760, 2.4, who ? .3 : -.3); c.restore(); });
      e.fillStyle = rgba('#fff4d8', .07); e.fillRect(who ? 470 : 270, y0 + 160, 340, 620);
    };
    half(0, NAD, NAD.night, '#1fc4b2', 0, 0); half(970, RAK, RAK.night, '#ff8a3c', 1, 1);
    g.fillStyle = '#0a0614'; g.fillRect(0, 950, W, 20);
    g.save(); g.font = 'italic 800 54px Kanit'; g.lineJoin = 'round'; g.textAlign = 'left';
    for (const [txt, y, col] of [['NADIA', 90, '#1fc4b2'], ['RAKA', 1060, '#ff8a3c']]) { g.strokeStyle = '#0a0614'; g.lineWidth = 9; g.strokeText(txt, 40, y); g.fillStyle = col; g.fillText(txt, 40, y); }
    g.restore();
    TX.push({ id: 'sui', text: 'siapnikah.id Cermin Diri Pranikah', x0: 0, y0: 0, x1: W, y1: H, pass: true });
  },
  cafe(S) {
    const { g, e, t, lt, u } = S, z = 1 + .05 * eio(u);
    for (const c of [g, e]) { c.translate(540, 1000); c.scale(z, z); c.translate(-540, -1000); }
    // warm café by day: big window, plants, hanging lamps
    vgrad(g, 0, 0, W, H, [[0, '#f6d8b0'], [.6, '#e8c09a'], [1, '#a8785a']]);
    cel(g, poly([[120, 140], [960, 140], [960, 820], [120, 820]]), { f: '#cfe8f4', l: '#6a4a32', lw: 10 });
    airbrush(g, 540, 420, 380, 220, '#ffffff', .55, .8); g.fillStyle = '#6a4a32'; g.fillRect(535, 140, 10, 680); g.fillRect(120, 470, 840, 10);
    for (const x of [260, 820]) { line(g, [[x, 0], [x, 160]], '#3a2a1a', 3); cel(g, poly([[x - 50, 160], [x + 50, 160], [x + 30, 210], [x - 30, 210]]), { f: '#e2b24e', l: '#4d3210', lw: 2 }); airbrush(e, x, 220, 70, 50, '#ffd890', .5, .6); }
    // her mother, seated in the background, between them
    celLayer(S, c => {
      figure(c, { ...NAD.day, jacket: { f: '#c08aa2', s: '#9a6680', h: '#e0b0c4', l: '#4a2232' }, scarf: { f: '#a8708a', l: '#3a1a2a' } }, 520, 1480, 1.9, 0, { woman: true, sit: true, armA: -.4, mom: true });
    });
    // table
    cel(g, poly([[60, 1300], [1020, 1300], [1060, 1420], [20, 1420]]), { f: '#8a5a3a', s: '#5a3a22', so: [0, -18], h: '#b88a5a', ho: [0, 4], l: '#3a2210', lw: 3 });
    g.fillStyle = '#5a3a22'; g.fillRect(20, 1420, 1040, 500);
    celLayer(S, c => {
      for (const [x, col] of [[360, '#1fc4b2'], [720, '#ff8a3c']]) { cel(c, poly([[x - 40, 1230], [x + 40, 1230], [x + 32, 1310], [x - 32, 1310]]), { f: '#f4f2ec', s: '#c8c0b0', so: [-6, 0], l: '#4a4238', lw: 2.4 }); c.fillStyle = col; c.fillRect(x - 40, 1250, 80, 10); }
      const k = f12(t), smileN = lt > 3.2, smileR = lt > 4.6;
      c.save(); c.translate(200, 960); c.scale(1.65, 1.65); nadia(c, NAD.day, { view: 'q', expr: smileN ? 'smile' : 'neutral', mouth: lt > 3.4 && lt < 4.6 ? ['talk', 'closed', 'oh'][k % 3] : undefined, wind: .1, ph: (k % 6) / 6, look: [.6, 0] }); c.restore();
      c.save(); c.translate(880, 975); c.scale(-1.65, 1.65); raka(c, RAK_SHIRT.day, { view: 'q', expr: smileR ? 'smile' : 'neutral', mouth: lt > 4.8 && lt < 5.7 ? ['talk', 'closed', 'oh'][k % 3] : undefined, wind: .05, look: [.6, 0] }); c.restore();
    });
    return { lift: .03, tint: [1.03, 1, .96] };
  },
  clock(S) {
    const { g, e, t, lt } = S, z = 1 + .14 * eio(S.u);
    for (const c of [g, e]) { c.translate(540, 900); c.scale(z, z); c.translate(-540, -900); }
    vgrad(g, 0, 0, W, H, [[0, '#06051a'], [1, '#160c2e']]);
    bokeh(g, e, 3, 26, ['#ffcf80', '#8fdcff', '#ff4fa8'], 0, H, [30, 110], .25);
    const cx = 540, cy = 860, R0 = 330;
    const F = new Path2D(); F.arc(cx, cy, R0, 0, TAU);
    cel(g, F, { f: '#e8e6f4', s: '#9a98c0', so: [-18, -24], l: '#2a2848', lw: 6 });
    const F2 = new Path2D(); F2.arc(cx, cy, R0 + 22, 0, TAU); g.strokeStyle = '#3a3660'; g.lineWidth = 30; g.stroke(F2);
    for (let k = 0; k < 60; k++) { const a = k / 60 * TAU, r1 = R0 - (k % 5 ? 18 : 42); line(g, [[cx + Math.cos(a) * r1, cy + Math.sin(a) * r1], [cx + Math.cos(a) * (R0 - 8), cy + Math.sin(a) * (R0 - 8)]], '#2a2848', k % 5 ? 3 : 9); }
    const sec = Math.floor(lt * 1) ; const hand = (a, L, w, col) => { const A = a - Math.PI / 2; cel(g, poly([[cx + Math.cos(A + 1.57) * w, cy + Math.sin(A + 1.57) * w], [cx + Math.cos(A) * L, cy + Math.sin(A) * L], [cx + Math.cos(A - 1.57) * w, cy + Math.sin(A - 1.57) * w], [cx - Math.cos(A) * 30, cy - Math.sin(A) * 30]]), { f: col, l: '#14122a', lw: 3 }); };
    hand((11 + 40 / 60) / 12 * TAU, 190, 14, '#2a2848'); hand((40 + lt / 60) / 60 * TAU, 280, 10, '#2a2848'); hand((sec * 6 + 12) / 360 * TAU, 300, 4, '#ff4a5a');
    const C = new Path2D(); C.arc(cx, cy, 14, 0, TAU); cel(g, C, { f: '#ff4a5a', l: '#14122a', lw: 3 });
    // monitor glow from below
    airbrush(g, 300, H + 100, 900, 600, '#35e7ff', .22, .9); airbrush(e, 300, H + 100, 900, 600, '#35e7ff', .3, .9);
    return { power: Math.min(1, t / .6) };
  },
  office(S) {
    const { g, e, t, lt, u } = S, oy = lerp(0, 3000 - H, eio(seg(u, 0, .9)));
    tall(S, S.A.office, oy);
    // the one lit desk, Nadia seated, small
    const dy = 2300 - oy, dx = 620;
    airbrush(g, dx + 40, dy - 120, 260, 200, '#35e7ff', .3, .8); airbrush(e, dx + 40, dy - 120, 200, 160, '#35e7ff', .45, .8);
    celLayer(S, c => {
      c.fillStyle = '#3a3460'; c.fillRect(dx - 160, dy, 330, 26); c.fillStyle = '#1e1a36'; c.fillRect(dx - 140, dy + 26, 14, 150); c.fillRect(dx + 140, dy + 26, 14, 150);
      cel(c, poly([[dx - 10, dy - 120], [dx + 130, dy - 120], [dx + 130, dy - 14], [dx - 10, dy - 14]]), { f: '#14122a', l: '#06060c', lw: 3 });
      c.fillStyle = '#9fe8ff'; c.fillRect(dx, dy - 112, 122, 90); c.fillRect(dx + 55, dy - 14, 12, 14);
      figure(c, NAD.night, dx - 90, dy + 170, 1.05, 0, { woman: true, sit: true, armA: -1.3 });
    });
    e.fillStyle = rgba('#9fe8ff', .8); e.fillRect(dx, dy - 112, 122, 90);
  },
  invite(S) {
    const { g, e, t, lt, u } = S;
    vgrad(g, 0, 0, W, H, [[0, '#0c0820'], [.6, '#1a1236'], [1, '#2a1a3a']]);
    bokeh(g, e, 9, 18, ['#ffcf80', '#8fdcff'], 0, 900, [40, 140], .3, lt * 20);
    // desk surface
    vgrad(g, 0, 980, W, H - 980, [[0, '#3a2a3a'], [1, '#1a1220']]);
    airbrush(g, 200, 900, 700, 300, '#35e7ff', .18, .9);
    const x = 540 + Math.sin(lt * .4) * 6, y = 1180, ang = -.12 + u * .03;
    celLayer(S, c => {
      c.translate(x, y); c.rotate(ang);
      cel(c, poly([[-330, -230], [330, -230], [330, 230], [-330, 230]]), { f: '#f6efe0', s: '#c9bca4', so: [-14, -18], l: '#5a4a32', lw: 3 });
      c.strokeStyle = '#c9a24e'; c.lineWidth = 6; c.strokeRect(-300, -200, 600, 400); c.lineWidth = 2; c.strokeRect(-286, -186, 572, 372);
      c.textAlign = 'center'; c.fillStyle = '#8a6a3a'; c.font = '600 34px "Barlow SC"'; c.fillText('UNDANGAN PERNIKAHAN', 0, -110);
      c.fillStyle = '#5a3a22'; c.font = 'italic 800 86px Kanit'; c.fillText('Dinda & Fajar', 0, 10);
      c.font = '600 32px "Barlow SC"'; c.fillStyle = '#8a6a3a'; c.fillText('Sabtu, 14 Desember', 0, 90);
      // envelope corner with teal ribbon (her colour, she hasn't opened her own story yet)
      cel(c, poly([[-330, 230], [-150, 230], [-330, 100]]), { f: '#e6dcc6', l: '#5a4a32', lw: 2 });
      bands(c, lt, ['#ffffff'], 600, .35, 1);
    });
    tx('inv', 'UNDANGAN PERNIKAHAN Dinda & Fajar', 210, 950, 660, 460);
  },
  momcall(S) {
    const { g, e, t, lt } = S, P = NAD.night;
    vgrad(g, 0, 0, W, H, [[0, '#0a0820'], [1, '#22163a']]);
    bokeh(g, e, 17, 14, ['#ffcf80', '#8fdcff'], 0, 1200, [40, 120], .25);
    const flipped = t >= T.flip, buzz = !flipped && Math.floor(lt * 12) % 3 !== 0;
    celLayer(S, c => {
      c.translate(600, 780); c.scale(3.0, 3.0);
      const look = flipped ? [.1, .4] : [-.5, .5], blink = blinkAt(t, S0('momcall') + 1.9);
      nadia(c, P, { view: 'q', expr: blink ? 'closed' : 'neutral', E: { lid: flipped ? .42 : .25, brow: [-4, 3, 1] }, look, wind: .1, ph: (f12(t) % 6) / 6, rim: { c: '#35e7ff', d: [-2, 1] } });
      c.setTransform(1, 0, 0, 1, 0, 0); bands(c, lt, ['#35e7ff'], 300, .14);
    });
    // desk + phone (lower left), buzzing, then turned face down
    vgrad(g, 0, 1500, W, H - 1500, [[0, '#2e2034'], [1, '#140c1a']]);
    const px = 300 + (buzz ? (hash(f12(t)) - .5) * 10 : 0);
    if (!flipped) {
      phone(g, e, px, 1620, 200, 360, -1.3, '#2ad07a', { draw: (c, x, y, w, h) => { c.fillStyle = '#0a2a18'; c.fillRect(x, y, w, h * .35); c.fillStyle = '#ffffff'; c.font = '700 52px "Barlow SC"'; c.textAlign = 'center'; c.fillText('Ibu', x + w / 2, y + h * .22); c.fillStyle = '#ffffff'; c.beginPath(); c.arc(x + w / 2, y + h * .72, 34, 0, TAU); c.fill(); } });
      airbrush(e, px, 1620, 260, 160, '#2ad07a', .3 * (buzz ? 1 : .6), .8);
      tx('ibu', 'Ibu', 160, 1500, 260, 220);
    } else cel(g, poly([[180, 1580], [470, 1530], [490, 1640], [200, 1690]]), { f: '#22222c', s: '#101016', so: [-6, -8], h: '#5c5c70', ho: [3, 4], l: '#08080c', lw: 3 });
    nameCard(S, T.cardN[0], T.cardN[1], 'NADIA, 31', 'Manajer pemasaran', 'Terlalu sibuk untuk menikah', '#1fc4b2', 200);
  },
  rideRain(S) {
    const { g, e, t, lt } = S, V = 900, fx = -t * V * .6;
    vgrad(g, 0, 0, W, 900, [[0, '#06051c'], [.6, '#1e1248'], [1, '#5a2a6a']]);
    drawLoop(g, S.A.sky.c, S.A.sky.w, -t * 50, 880 - S.A.sky.h); drawLoop(e, S.A.sky.e, S.A.sky.w, -t * 50, 880 - S.A.sky.h);
    drawLoop(g, S.A.street.c, S.A.street.w, fx, 1180 - 700); drawLoop(e, S.A.street.e, S.A.street.w, fx, 1180 - 700);
    vgrad(g, 0, 1180, W, H - 1180, [[0, '#140d24'], [1, '#08050e']]);
    drawLoop(g, S.A.refl.c, S.A.refl.w, fx, 1180); drawLoop(e, S.A.refl.e, S.A.refl.w, fx, 1180);
    const fr = f12(t), bob = (fr % 2) * 3;
    celLayer(S, c => scooter(c, RAK.night, 520, 1460 + bob, 1.55, t));
    airbrush(e, 520 + 1.55 * 140, 1460 - 1.55 * 70, 120, 60, '#fff2c0', .8, .5);   // headlight
    splashes(g, fr % 3, 1300, 1600, 30); rain(g, e, fr, { n: 260, ang: .3, len: [60, 160], a: .35, seed: 4 });
    nameCard(S, T.cardR[0], T.cardR[1], 'RAKA, 27', 'Kurir paruh waktu', 'Ingin menikah, belum dapat kerja', '#ff8a3c', 200);
  },
  emails(S) {
    const { g, e, t, lt } = S, P = RAK.night;
    vgrad(g, 0, 0, W, H, [[0, '#0a0820'], [1, '#1a1030']]);
    bokeh(g, e, 23, 22, NEON, 0, H, [40, 140], .3, lt * 30);
    const n = Math.min(4, 1 + Math.floor((lt - .5) / .9));
    celLayer(S, c => {
      phone(c, null, 540, 900, 600, 1080, .04, '#e9f0ff', { draw: (cc, x, y, w, h) => {
        cc.fillStyle = '#2a3a6a'; cc.fillRect(x, y, w, 110); cc.fillStyle = '#ffffff'; cc.font = '700 46px "Barlow SC"'; cc.textAlign = 'left'; cc.fillText('Kotak Masuk', x + 30, y + 72);
        for (let i = 0; i < n; i++) { const yy = y + 150 + i * 190; cc.fillStyle = '#ffffff'; cc.fillRect(x + 20, yy, w - 40, 170); cc.fillStyle = '#ff4a4a'; cc.fillRect(x + 20, yy, 10, 170);
          cc.fillStyle = '#2a2a3a'; cc.font = '700 40px "Barlow SC"'; cc.fillText(['PT Maju Jaya', 'CV Sinar Abadi', 'PT Nusantara Logistik', 'Bank Mandala'][i], x + 50, yy + 56);
          cc.fillStyle = '#6a6a80'; cc.font = '500 36px "Barlow SC"'; cc.fillText('Mohon maaf, Anda belum lolos…', x + 50, yy + 112); }
      } });
      handHold(c, P, 380, 1360, 3.2, -.2);
      // raindrops on the screen
      const R = rng(5); for (let i = 0; i < 26; i++) { const x = 270 + R() * 540, y = 400 + R() * 1000, r = 6 + R() * 14; c.fillStyle = rgba('#ffffff', .35); c.beginPath(); c.ellipse(x, y, r * .8, r, 0, 0, TAU); c.fill(); }
    });
    e.fillStyle = rgba('#c0d8ff', .08); e.fillRect(280, 400, 520, 1000);
    tx('mail', 'Kotak Masuk Mohon maaf, Anda belum lolos', 260, 380, 560, 1040, true);
  },
  shopWindow(S) {
    const { g, e, t, lt, u } = S, P = RAK.night, z = 1 + .06 * u;
    for (const c of [g, e]) { c.translate(540, 900); c.scale(z, z); c.translate(-540, -900); }
    vgrad(g, 0, 0, W, H, [[0, '#0e0a26'], [1, '#2a1640']]);
    bokeh(g, e, 31, 16, ['#ff4fa8', '#35e7ff', '#ffcf80'], 0, 1000, [50, 140], .3);
    // Raka behind the glass, wet, looking down at the display
    celLayer(S, c => { c.translate(560, 820); c.scale(2.7, 2.7); const blink = blinkAt(t, S0('shopWindow') + 2.6);
      raka(c, P, { view: 'q', expr: blink ? 'closed' : 'neutral', E: { lid: .35, brow: [-5, 4, 1] }, look: [-.2, .6], wind: .05, rim: { c: '#ff4fa8', d: [2, 1] } }); });
    rain(g, e, f12(t), { n: 120, ang: .15, len: [50, 120], a: .25, seed: 9 });
    // the glass: reflections + droplets
    g.save(); g.globalAlpha = .18; g.fillStyle = '#bfe6ff'; for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(-200 + k * 380, 0); g.lineTo(-60 + k * 380, 0); g.lineTo(-360 + k * 380, H); g.lineTo(-500 + k * 380, H); g.fill(); } g.restore();
    // the display shelf in the foreground, inside the shop: velvet + ring box + price tag
    vgrad(g, 0, 1380, W, H - 1380, [[0, '#4a1030'], [1, '#200818']]);
    celLayer(S, c => {
      cel(c, poly([[330, 1420], [750, 1420], [790, 1640], [290, 1640]]), { f: '#6a1a3a', s: '#3a0a20', so: [-8, -12], l: '#200410', lw: 3 });
      cel(c, poly([[430, 1300], [650, 1300], [650, 1440], [430, 1440]]), { f: '#2a0a20', s: '#14040e', so: [0, -10], h: '#5a2040', ho: [0, 4], l: '#0a0208', lw: 3 });
      const Rg = new Path2D(); Rg.ellipse(540, 1350, 46, 30, 0, 0, TAU); Rg.ellipse(540, 1350, 30, 18, 0, 0, TAU);
      c.fillStyle = '#e2b24e'; c.fill(Rg, 'evenodd'); c.strokeStyle = '#4d3210'; c.lineWidth = 3; c.stroke(Rg);
      const D = new Path2D(); D.moveTo(540, 1300); D.lineTo(556, 1318); D.lineTo(540, 1330); D.lineTo(524, 1318); D.closePath(); cel(c, D, { f: '#dff6ff', l: '#4a6a98', lw: 2 });
      cel(c, poly([[700, 1500], [900, 1470], [910, 1560], [710, 1590]]), { f: '#fff6e0', l: '#5a4a32', lw: 2 });
      c.save(); c.translate(805, 1530); c.rotate(-.14); c.fillStyle = '#3a2a1a'; c.font = '700 38px "Barlow SC"'; c.textAlign = 'center'; c.fillText('Rp 4.500.000', 0, 12); c.restore();
    });
    flare(e, 540, 1300, .25 + .1 * Math.sin(lt * 3), '#fff0c0', { ghosts: false, streak: 300 });
    tx('price', 'Rp 4.500.000', 690, 1460, 230, 140);
  },
  taxi(S) {
    const { g, e, t, lt } = S, P = NAD.night;
    vgrad(g, 0, 0, W, H, [[0, '#0e0824'], [1, '#2a1034']]);
    const R = rng(61);
    for (let i = 0; i < 30; i++) { const y = R() * H * .8, h = 6 + R() * 40, L = 300 + R() * 700, v = 900 + R() * 1400, col = NEON[i % NEON.length], x = ((R() * 3000 - lt * v) % 3400 + 3400) % 3400 - 900;
      for (const [c, a] of [[g, .3], [e, .35]]) { const gr = c.createLinearGradient(x, 0, x + L, 0); gr.addColorStop(0, rgba(col, 0)); gr.addColorStop(.5, rgba(col, a)); gr.addColorStop(1, rgba(col, 0)); c.fillStyle = gr; c.fillRect(x, y, L, h); } }
    // window frame + seat
    g.fillStyle = '#0a0812'; g.fillRect(0, 0, 70, H); g.fillRect(0, 0, W, 80); vgrad(g, 0, 1450, W, H - 1450, [[0, '#140e20'], [1, '#08060e']]);
    celLayer(S, c => { c.translate(520, 860); c.scale(3.0, 3.0); const blink = blinkAt(t, S0('taxi') + 2.8);
      nadia(c, P, { view: 'side', expr: blink ? 'closed' : 'neutral', E: { lid: .3, brow: [-3, 2, 1] }, wind: .08, ph: (f12(t) % 6) / 6, rim: { c: '#ff6ad0', d: [1.6, 1.2] } });
      c.setTransform(1, 0, 0, 1, 0, 0); bands(c, lt, ['#ff3fa4', '#35e7ff', '#ffd23f'], 1100, .26); });
    rain(g, e, f12(t), { n: 60, ang: -.9, len: [40, 120], a: .18, seed: 12 });
  },
  bridge(S) {
    const { g, e, t, lt, u } = S, P = RAK.night;
    // low angle: underside of the flyover, sodium lamps
    vgrad(g, 0, 0, W, H, [[0, '#1a1024'], [.5, '#2a1a3a'], [1, '#100a1a']]);
    g.fillStyle = '#2a2236'; g.beginPath(); g.moveTo(0, 0); g.lineTo(W, 0); g.lineTo(W, 380); g.lineTo(0, 520); g.fill();
    g.fillStyle = '#1a1424'; for (let k = 0; k < 6; k++) { g.fillRect(k * 220 - 40, 380 - k * 28, 60, 70); }
    for (const [x, w] of [[60, 160], [880, 180]]) { g.fillStyle = '#3a3048'; g.fillRect(x, 440, w, H); g.fillStyle = rgba('#ffb060', .25); g.fillRect(x + w - 14, 440, 14, H); }
    lamp(g, e, 820, 430, 30, '#ffb060', 1); airbrush(g, 820, 700, 500, 500, '#ffb060', .18, .9); airbrush(e, 820, 430, 160, 120, '#ffb060', .6, .7);
    const fr = f12(t);
    celLayer(S, c => { c.translate(560, 1180 - u * 30); c.scale(3.1, 3.1); c.rotate(-.06);
      raka(c, P, { view: 'q', expr: 'neutral', E: { lid: .4, brow: [-3, 2, 1.5] }, look: [-.3, .7], wind: .05, rim: { c: '#ffb060', d: [2, 1] }, light: [1, -.4] });
      c.setTransform(1, 0, 0, 1, 0, 0);
      phone(c, null, 470, 1740, 180, 300, .2, '#9fe8ff');
      handHold(c, P, 470, 1840, 2.4, .2);
    });
    airbrush(e, 470, 1700, 220, 200, '#9fe8ff', .35, .7); airbrush(g, 600, 1160, 300, 240, '#9fe8ff', .12, .8);
    rain(g, e, fr, { n: 160, ang: .05, len: [70, 160], a: .32, seed: 21 });
  },
  screen(S) {
    const { g, e, t, lt, u } = S, z = lerp(1, 2.05, eio(seg(u, 0, .45)));
    vgrad(g, 0, 0, W, H, [[0, '#0a0820'], [1, '#1a1030']]);
    for (const c of [g, e]) { c.translate(540, 960); c.scale(z, z); c.translate(-540, -960); }
    const ui = (c, x, y, w, h) => {
      c.fillStyle = '#F8F4E3'; c.fillRect(x, y, w, h);
      c.fillStyle = '#105C43'; c.fillRect(x, y, w, 70); c.fillStyle = '#ffffff'; c.font = '700 30px "Barlow SC"'; c.textAlign = 'left'; c.fillText('siapnikah.id', x + 64, y + 46);
      c.fillStyle = '#F04E30'; c.beginPath(); c.arc(x + 38, y + 36, 12, 0, TAU); c.fill();
      c.fillStyle = '#105C43'; c.font = '700 40px "Barlow SC"'; c.textAlign = 'center'; c.fillText('Cermin Diri Pranikah', x + w / 2, y + 150);
      c.fillStyle = '#d8d2bc'; c.fillRect(x + 40, y + 180, w - 80, 12); c.fillStyle = '#F04E30'; c.fillRect(x + 40, y + 180, (w - 80) * (.2 + .5 * seg(lt, 1, 4)), 12);
      c.fillStyle = '#2a2a3a'; c.font = '600 30px "Barlow SC"'; c.fillText('Apa yang membuatmu', x + w / 2, y + 260); c.fillText('menunda menikah?', x + w / 2, y + 298);
      ['Pekerjaan', 'Belum mapan', 'Belum ketemu', 'Belum siap diri'].forEach((s, i) => { const yy = y + 340 + i * 70, sel = lt > 2.6 && i === 3; c.fillStyle = sel ? '#105C43' : '#ffffff'; c.fillRect(x + 40, yy, w - 80, 56); c.strokeStyle = '#105C43'; c.lineWidth = 2; c.strokeRect(x + 40, yy, w - 80, 56); c.fillStyle = sel ? '#ffffff' : '#105C43'; c.font = '600 28px "Barlow SC"'; c.fillText(s, x + w / 2, yy + 38); });
    };
    celLayer(S, c => { phone(c, null, 540, 960, 420, 760, 0, '#F8F4E3', { draw: ui }); handHold(c, NAD.night, 400, 1260, 2.6, -.3); });
    e.fillStyle = rgba('#fff4d8', .08); e.fillRect(370, 645, 380, 670);
    TX.push({ id: 'ui', text: 'siapnikah.id Cermin Diri Pranikah Apa yang membuatmu menunda menikah?', x0: 0, y0: 300, x1: W, y1: 1600, pass: true });
  },
  eyesN(S) { return eyes(S, NAD.night, nadia, '#9fe8ff', S0('eyesN')); },
  eyesR(S) { return eyes(S, RAK.night, raka, '#9fe8ff', S0('eyesR'), true); },
  sunset(S) {
    const { g, e, t, lt, u } = S, P = NAD.dawn, V = 260, x = -(lt * V) % S.A.sunset.w;
    g.drawImage(S.A.sunset.c, x, 0); g.drawImage(S.A.sunset.c, x + S.A.sunset.w, 0); e.drawImage(S.A.sunset.e, x, 0); e.drawImage(S.A.sunset.e, x + S.A.sunset.w, 0);
    airbrush(g, 820, 1180, 260, 260, '#fff0b0', .85, .6); airbrush(e, 820, 1180, 220, 220, '#fff0b0', .9, .6);
    const fr = f12(t), ph = (fr % 8) / 8;
    celLayer(S, c => {
      c.fillStyle = rgba('#3a1a30', .35); c.beginPath(); c.ellipse(420, 1700, 200, 18, 0, 0, TAU); c.fill();   // shadow
      figure(c, P, 460, 1700, 2.1, ph, { woman: true });
    });
    flare(e, 820, 1180, .55, '#ffd8a0', { ghosts: true });
  },
  call(S) {
    const { g, e, t, lt, u } = S, P = RAK.day, talk = false, k = f12(t) % 3;
    vgrad(g, 0, 0, W, H, [[0, '#cfe6ff'], [.5, '#e8eefc'], [1, '#c0b8d8']]);
    // a rented room by day: window with curtain
    cel(g, poly([[600, 180], [1000, 180], [1000, 900], [600, 900]]), { f: '#9fd8ff', l: '#3a4660', lw: 6 });
    airbrush(g, 800, 400, 200, 120, '#ffffff', .6, .8); g.fillStyle = '#3a4660'; g.fillRect(795, 180, 10, 720); g.fillRect(600, 535, 400, 10);
    cel(g, poly([[560, 160], [660, 160], [640, 940], [540, 940]]), { f: '#ffb070', s: '#e08a50', so: [10, 0], l: '#7a3a20', lw: 3 });
    celLayer(S, c => {
      c.translate(520, 900); c.scale(3.0, 3.0);
      const mouth = talk ? ['talk', 'closed', 'oh'][k] : null;
      raka(c, P, { view: 'q', expr: lt > 3.2 ? 'surprised' : 'neutral', mouth: lt > 3.2 ? undefined : (mouth || 'closed'), E: lt > 3.2 ? {} : { brow: [-2, 1, 2] }, wind: .05 });
      c.setTransform(1, 0, 0, 1, 0, 0);
      phone(c, null, 330, 960, 170, 300, -.35, '#2a2a3a'); handHold(c, P, 330, 1080, 1.7, -.5);
    });
    return { lift: .02, tint: [1.02, 1, .98] };
  },
  impact(S) {
    const { g, e, t, lt, u } = S, fr = Math.floor(lt * 24);
    if (fr < 2) {   // impact frames: inverted silhouette over radial lines
      g.fillStyle = '#ffffff'; g.fillRect(0, 0, W, H); speedLines(g, fr, { type: 'radial', cx: 540, cy: 900, n: 120, col: '#000000', a: .9 });
      celLayer(S, c => { c.translate(540, 900); c.scale(3.1, 3.1); raka(c, RAK.sil, { view: 'q', expr: 'surprised' }); }, { occlude: false });
      return { power: 1 };
    }
    vgrad(g, 0, 0, W, H, [[0, '#ff8a3c'], [.5, '#ffb070'], [1, '#ffd890']]);
    speedLines(g, f12(t), { type: 'radial', cx: 540, cy: 1000, n: 110, col: '#ffffff', a: .7 }); speedLines(e, f12(t), { type: 'radial', cx: 540, cy: 1000, n: 40, col: '#fff0c0', a: .35 });
    const bounce = Math.abs(Math.sin(lt * 7)) * 30 * Math.exp(-lt * 1.5);
    celLayer(S, c => { c.translate(540, 1080 - bounce); c.scale(3.0, 3.0); raka(c, RAK.day, { view: 'q', expr: 'smileopen', wind: .3, ph: (f12(t) % 4) / 4 }); });
    const sc = Math.min(1, .5 + lt * 3), y = 420;
    g.save(); g.translate(540, y); g.scale(sc, sc); g.textAlign = 'center'; g.font = 'italic 900 190px Kanit'; g.lineJoin = 'round';
    const gr = g.createLinearGradient(0, -170, 0, 10); gr.addColorStop(0, '#e8f6ff'); gr.addColorStop(.46, '#7fc8ff'); gr.addColorStop(.5, '#ffffff'); gr.addColorStop(.54, '#3a2a7a'); gr.addColorStop(.8, '#ff6aa0'); gr.addColorStop(1, '#ffd08a');
    g.strokeStyle = '#120830'; g.lineWidth = 24; g.strokeText('DITERIMA', 0, 0); g.strokeStyle = '#ff3fa4'; g.lineWidth = 9; g.strokeText('DITERIMA', 0, 0); g.fillStyle = gr; g.fillText('DITERIMA', 0, 0); g.restore();
    e.save(); e.translate(540, y); e.scale(sc, sc); e.textAlign = 'center'; e.font = 'italic 900 190px Kanit'; e.strokeStyle = rgba('#ff3fa4', .9); e.lineWidth = 14; e.strokeText('DITERIMA', 0, 0); e.restore();
    if (lt < .4) flare(e, 860, 300, 1 - lt * 2, '#fff0c0', { ghosts: false, streak: 900 });
    tx('dit', 'DITERIMA', 60, 230, 960, 230);
  },
  later(S) {
    const { g, e, t, lt } = S;
    // two panels: Nadia's desk by day (top), Raka at his new desk (bottom)
    const panel = (y0, fn) => { g.save(); g.beginPath(); g.rect(0, y0, W, 950); g.clip(); fn(); g.restore(); };
    panel(0, () => { vgrad(g, 0, 0, W, 950, [[0, '#bfe0ff'], [1, '#f0e6f6']]); g.fillStyle = '#a8c8ec'; for (let x = 0; x < W; x += 270) g.fillRect(x, 0, 10, 600); vgrad(g, 0, 640, W, 310, [[0, '#d8c8b0'], [1, '#b8a08a']]); });
    panel(970, () => { vgrad(g, 0, 970, W, 950, [[0, '#ffe8c8'], [1, '#f6e0ea']]); vgrad(g, 0, 1620, W, 300, [[0, '#c8b8d0'], [1, '#a898b8']]); });
    celLayer(S, c => {
      c.save(); c.beginPath(); c.rect(0, 0, W, 950); c.clip(); c.translate(380, 420); c.scale(2.3, 2.3); nadia(c, NAD.day, { view: 'q', expr: 'smile', wind: .1, ph: (f12(t) % 6) / 6 }); c.restore();
      // the invitation, now with her RSVP
      c.save(); c.translate(820, 790); c.rotate(.08); cel(c, poly([[-160, -110], [160, -110], [160, 110], [-160, 110]]), { f: '#f6efe0', l: '#5a4a32', lw: 2.4 }); c.strokeStyle = '#c9a24e'; c.lineWidth = 4; c.strokeRect(-144, -94, 288, 188);
      c.fillStyle = '#5a3a22'; c.font = 'italic 800 40px Kanit'; c.textAlign = 'center'; c.fillText('Dinda & Fajar', 0, -10); c.fillStyle = '#105C43'; c.font = '700 34px "Barlow SC"'; c.fillText('HADIR ✓', 0, 56); c.restore();
      c.save(); c.beginPath(); c.rect(0, 970, W, 950); c.clip(); c.translate(660, 1420); c.scale(2.3, 2.3); raka(c, RAK_SHIRT.day, { view: 'q', expr: 'smile', wind: .05 }); c.restore();
      cel(c, poly([[80, 1560], [360, 1560], [360, 1740], [80, 1740]]), { f: '#2a2a3a', l: '#0a0a12', lw: 3 }); c.fillStyle = '#9fe8ff'; c.fillRect(96, 1576, 248, 148);
      c.fillStyle = '#2a3a6a'; c.font = '700 30px "Barlow SC"'; c.textAlign = 'center'; c.fillText('Hari pertama', 220, 1660);
    });
    g.fillStyle = '#0a0614'; g.fillRect(0, 950, W, 20);
    tx('hadir', 'Dinda & Fajar HADIR', 660, 680, 330, 230); tx('hari', 'Hari pertama', 96, 1576, 248, 148);
    return { lift: .03 };
  },
  phones(S) {
    const { g, e, t, lt } = S;
    vgrad(g, 0, 0, W, H, [[0, '#2a1a4a'], [1, '#6a3a6a']]);
    bokeh(g, e, 44, 20, ['#ffd890', '#ff9ab0'], 0, H, [40, 120], .3);
    const pings = T.notify.map(x => seg(t, x, x + .35));
    const ui = k => (c, x, y, w, h) => {
      c.fillStyle = '#F8F4E3'; c.fillRect(x, y, w, h); c.fillStyle = '#105C43'; c.fillRect(x, y, w, 60);
      c.fillStyle = '#ffffff'; c.font = '700 26px "Barlow SC"'; c.textAlign = 'center'; c.fillText('siapnikah.id', x + w / 2, y + 40);
      c.fillStyle = '#105C43'; c.font = '700 32px "Barlow SC"'; c.fillText('CV Taaruf', x + w / 2, y + 140); c.font = '600 26px "Barlow SC"'; c.fillStyle = '#2a2a3a'; c.fillText('tersimpan ✓', x + w / 2, y + 180);
      for (let i = 0; i < 5; i++) { c.fillStyle = '#d8d2bc'; c.fillRect(x + 40, y + 230 + i * 50, w - 80 - (i % 2) * 60, 16); }
      const p = pings[k]; if (p > 0) { const yy = y - 120 + 200 * Math.min(1, p * 1.3); c.fillStyle = '#ffffff'; c.fillRect(x + 14, yy, w - 28, 120); c.strokeStyle = '#F04E30'; c.lineWidth = 4; c.strokeRect(x + 14, yy, w - 28, 120);
        c.fillStyle = '#F04E30'; c.beginPath(); c.arc(x + 50, yy + 60, 16, 0, TAU); c.fill(); c.fillStyle = '#2a2a3a'; c.textAlign = 'left'; c.font = '700 24px "Barlow SC"'; c.fillText(k ? 'Nadia tertarik' : 'Raka tertarik', x + 76, yy + 50); c.font = '600 22px "Barlow SC"'; c.fillText('dengan CV taarufmu', x + 76, yy + 84); c.textAlign = 'center'; }
    };
    celLayer(S, c => {
      phone(c, null, 290, 960, 380, 700, -.08, '#F8F4E3', { draw: ui(0) }); handHold(c, NAD.day, 210, 1260, 2.4, -.3);
      cel(c, poly([[110, 600], [140, 600], [140, 1320], [110, 1320]]), { f: '#1fc4b2', l: '#0b3e3a', lw: 2 });   // teal case edge
      phone(c, null, 790, 900, 380, 700, .08, '#F8F4E3', { draw: ui(1) }); handHold(c, RAK.day, 880, 1200, 2.4, .3);
      cel(c, poly([[960, 540], [990, 545], [975, 1260], [945, 1255]]), { f: '#ff8a3c', l: '#5a2410', lw: 2 });
    });
    e.fillStyle = rgba('#fff4d8', .07); e.fillRect(120, 620, 340, 680); e.fillRect(620, 560, 340, 680);
    g.save(); g.font = 'italic 800 54px Kanit'; g.textAlign = 'center'; g.lineJoin = 'round'; for (const [txt, x, y, col] of [['NADIA', 290, 520, '#1fc4b2'], ['RAKA', 790, 460, '#ff8a3c']]) { g.strokeStyle = '#0a0614'; g.lineWidth = 9; g.strokeText(txt, x, y); g.fillStyle = col; g.fillText(txt, x, y); } g.restore();
    tx('cv', 'Raka tertarik. Nadia tertarik.', 80, 500, 920, 900);
  },
  balcony(S) {
    const { g, e, t, lt, u } = S, P = S.A.apt, oy = lerp(P.h - H, 760, eio(u));
    tall(S, P, oy);
    const NAx = 320, NAy = 1500 + 60 + 190 * 4 + 120, RKx = 860, RKy = 1100 + 60 + 190 * 3 + 120;
    celLayer(S, c => {
      figure(c, NAD.dawn, NAx, NAy - oy, .85, 0, { woman: true, armA: -2.2 });
      figure(c, RAK.dawn, RKx, RKy - oy, .85, 0, { armA: -2.2, flip: true });
    });
    airbrush(e, NAx + 40 * .85, NAy - oy - 200 * .85, 30, 30, '#fff4d8', .9, .4); airbrush(e, RKx - 40 * .85, RKy - oy - 200 * .85, 30, 30, '#fff4d8', .9, .4);
  },
  endcard(S) {
    const { g, e, t, lt } = S;
    tall(S, S.A.apt, 0);
    g.fillStyle = rgba('#05041a', .45); g.fillRect(0, 0, W, H);
    const flick = (() => { const k = Math.floor(lt * 12); return k < 2 ? 0 : k === 3 ? .3 : k === 5 ? .6 : 1; })(), cy = 860;
    g.save(); g.globalAlpha = flick ? 1 : 0; g.textAlign = 'center'; g.font = 'italic 900 150px Kanit'; g.lineJoin = 'round';
    const gr = g.createLinearGradient(0, cy - 130, 0, cy + 10); gr.addColorStop(0, '#e8f6ff'); gr.addColorStop(.46, '#7fe0c8'); gr.addColorStop(.5, '#ffffff'); gr.addColorStop(.54, '#105C43'); gr.addColorStop(.8, '#ff8a6a'); gr.addColorStop(1, '#ffd08a');
    g.strokeStyle = '#08120e'; g.lineWidth = 22; g.strokeText('siapnikah.id', W / 2, cy); g.strokeStyle = '#F04E30'; g.lineWidth = 8; g.strokeText('siapnikah.id', W / 2, cy); g.fillStyle = gr; g.fillText('siapnikah.id', W / 2, cy);
    g.font = '600 50px "Barlow SC"'; g.fillStyle = '#fff0a0'; g.strokeStyle = '#120a1e'; g.lineWidth = 9; const a1 = seg(lt, .8, 1.3);
    g.globalAlpha = a1; g.strokeText('Bukan cari jodoh.', W / 2, cy + 130); g.fillText('Bukan cari jodoh.', W / 2, cy + 130); g.strokeText('Tapi siap untuk yang tepat.', W / 2, cy + 196); g.fillText('Tapi siap untuk yang tepat.', W / 2, cy + 196);
    g.globalAlpha = seg(lt, 1.6, 2.0); g.font = '700 42px "Barlow SC"'; g.fillStyle = '#8ff4ff'; g.strokeText('Mulai dari Cermin Diri', W / 2, cy + 330); g.fillText('Mulai dari Cermin Diri', W / 2, cy + 330);
    g.restore();
    e.save(); e.textAlign = 'center'; e.font = 'italic 900 150px Kanit'; e.lineJoin = 'round'; e.strokeStyle = rgba('#F04E30', .85 * flick); e.lineWidth = 14; e.strokeText('siapnikah.id', W / 2, cy); e.fillStyle = rgba('#9fffe0', .3 * flick); e.fillText('siapnikah.id', W / 2, cy); e.restore();
    const sx = -300 + seg(lt, .4, 1.4) * 1700; e.save(); e.globalCompositeOperation = 'lighter'; const sg = e.createLinearGradient(sx - 100, 0, sx + 100, 0); sg.addColorStop(0, rgba('#ffffff', 0)); sg.addColorStop(.5, rgba('#ffffff', .7)); sg.addColorStop(1, rgba('#ffffff', 0)); e.fillStyle = sg; e.fillRect(sx - 100, cy - 150, 200, 180); e.restore();
    const ga = Math.sin(seg(lt, 1.3, 1.8) * Math.PI); if (ga > 0) flare(e, W / 2 - 390, cy - 110, .5 * ga, '#bfe6ff', { ghosts: false, streak: 500 });
    if (lt > .15) { tx('title', 'siapnikah.id', 60, cy - 150, 960, 180); }
    if (lt > 1.3) tx('tag', 'Bukan cari jodoh. Tapi siap untuk yang tepat.', 120, cy + 90, 840, 140);
    if (lt > 2.0) tx('cta', 'Mulai dari Cermin Diri', 200, cy + 300, 680, 60);
  },
};
function eyes(S, P, fn, refl, t0, him) {
  const { g, e, t, lt } = S, k = Math.min(2, Math.floor(Math.max(0, lt - .5) * 8)), open = [.35, .7, 1.05][k];
  vgrad(g, 0, 0, W, H, [[0, '#0a0820'], [1, '#1a1030']]);
  LWK.k = .55;
  celLayer(S, c => { c.translate(him ? 470 : 480, 760); c.scale(9.5, 9.5); fn(c, P, { view: 'q', expr: 'neutral', E: { open, lid: .1 - k * .08, brow: [-4 - k * 2, -2, 3] }, reflect: refl, wind: 0, look: [0, .1] }); });
  LWK.k = 1;
  airbrush(e, 540, 1020, 500, 220, refl, .15, .9);
}

// on-screen texts at t (readcheck)
import { shotAt } from './story.js';
export function texts(t) { TX = []; const [t0, t1, name] = shotAt(t); const [c1, g1] = canvas(W, H), [c2, g2] = canvas(W, H); try { SHOT[name]({ t, lt: t - t0, u: (t - t0) / (t1 - t0), d: t1 - t0, g: g1, e: g2, A: window.__A || {} }); } catch (x) { } return TX; }

// sound events for the mixer
export const SFX = (() => {
  const s = {}, add = (k, t, o = {}) => (s[k] = s[k] || []).push({ t, ...o });
  add('rain', 0, { d: S0('clock') }); add('aircon', S0('clock'), { d: S0('rideRain') - S0('clock') });
  for (let k = 0; k < 5; k++) add('tick', S0('clock') + .4 + k);
  add('keys', S0('office') + .5, { d: 3 });
  add('buzz', T.phoneBuzz, { d: T.flip - T.phoneBuzz }); add('thunk', T.flip);
  add('whoosh', T.cardN[0]); add('whoosh', T.cardR[0]);
  add('rain', S0('rideRain') - .6, { d: S0('taxi') - S0('rideRain') + .6 }); add('engine', S0('rideRain'), { d: bar(2) });
  for (let k = 0; k < 4; k++) add('ping', S0('emails') + .5 + k * .9);
  add('carin', S0('taxi'), { d: bar(2) }); add('rain', S0('bridge'), { d: bar(2) });
  add('tap', S0('split') + 3.0); add('tap', S0('split') + 3.3);
  add('silence', T.silence, { d: BEAT });
  add('wind', S0('sunset'), { d: bar(3) }); for (let k = 0; k < 14; k++) add('step', S0('sunset') + .3 + k * .5);
  add('ring', T.ring, { d: .8 }); add('impact', T.hit); add('whoosh', T.hit - .25);
  add('birds', S0('later'), { d: bar(2) });
  T.notify.forEach(x => add('notify', x));
  add('cafe', S0('cafe'), { d: bar(3) });
  add('brass', T.title);
  return s;
})();
