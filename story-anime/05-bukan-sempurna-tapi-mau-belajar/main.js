// Bukan Sempurna, Tapi Mau Belajar — 80s cel anime, 1080×1920
import { canvas, W, H, LWK } from './cel.js';
import { makePost } from './post.js';
import { DUR, shotAt, T } from './story.js';
import { hud, spans } from './hud.js';
import * as SC from './scenes.js';
import { HAN as FAJ, ZAH as SAL, AYAH, IBU, hanif as fajri, zahra as salma, figure2 } from './chars.js';

const qs = new URLSearchParams(location.search);
const [sc, g] = canvas(W, H), [gc, e] = canvas(W, H), [ovc, ov] = canvas(W, H);
const post = makePost(document.getElementById('gl'));
for (const f of ['500 36px "Barlow SC"', '600 56px "Barlow SC"', '700 50px "Barlow SC"', '700 28px "Barlow SC"', 'italic 800 56px Kanit', 'italic 900 56px Kanit', '60px "Dela Gothic One"']) await document.fonts.load(f, 'ABCabc123');
const A = SC.assets(); window.__A = A;
let DURS = {}; try { const r = await fetch('voice/dur.json'); if (r.ok) DURS = await r.json(); } catch (x) { }
const SP = spans(DURS);
const RAW = { bloom: 0, halo: 0, soft: 0, flick: 0, lift: 0, contrast: 0, fade: 0, sat: 1, tint: [1, 1, 1], scan: 0, grille: 0, bleed: 1, rshift: 0, glow: 0, corner: 0, noiseA: 0, power: 1, track: 0, expo: 1 };

function test(t) {
  g.fillStyle = '#cfcad6'; g.fillRect(0, 0, W, H);
  const cells = [[SAL.day, salma, 'q', 'neutral'], [SAL.day, salma, 'side', 'smile'], [FAJ.day, fajri, 'q', 'determined'], [FAJ.day, fajri, 'side', 'neutral'], [SAL.night, salma, 'q', 'surprised'], [FAJ.night, fajri, 'q', 'smileopen']];
  cells.forEach(([P, fn, view, expr], i) => { g.save(); g.translate(270 + (i % 2) * 540, 260 + Math.floor(i / 2) * 640); g.scale(1.3, 1.3); fn(g, P, { view, expr, wind: .15 }); g.restore(); });
  figure2(g, SAL.day, 300, 1900, 1, 0, { woman: true, hijab: true }); figure2(g, AYAH.day, 500, 1900, 1, 0, { peci: true }); figure2(g, FAJ.day, 700, 1900, 1, .3, {});
}
function render(t) {
  for (const x of [g, e]) { x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.filter = 'none'; }
  g.fillStyle = '#000'; g.fillRect(0, 0, W, H); e.fillStyle = '#000'; e.fillRect(0, 0, W, H);
  const fr = Math.round(t * 24); let over = {};
  if (qs.get('test')) test(t);
  else { const [t0, t1, name] = shotAt(t); over = SC.SHOT[qs.get('shot') || name]({ t, lt: t - t0, u: (t - t0) / (t1 - t0), d: t1 - t0, g, e, A }) || {}; }
  hud(ov, t, SP, qs.get('nosub') || qs.get('test'));
  post.render(sc, gc, fr, ovc, qs.get('raw') ? RAW : { power: Math.min(1, t / .6), ...over });
}
function events() {
  const ev = [], add = (type, t, o = {}) => ev.push({ type, t: +t.toFixed(3), ...o });
  add('crton', .02);
  for (const [k, v] of Object.entries(SC.SFX)) for (const x of v) add(k, x.t, x);
  return ev.sort((a, b) => a.t - b.t);
}
window.EV = events(); window.render = render; window.DUR = DUR;
window.TEXTS = t => SC.texts(t);
render(parseFloat(qs.get('t') ?? '1'));
window.READY = true;
