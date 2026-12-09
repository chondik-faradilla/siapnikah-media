// The two leads: colour models, busts (head80), small full figures, phone, scooter
import { cel, line, poly, path, rgba, mix, TAU, LWK } from './cel.js';
import { makePal } from './pal.js';
import { head80, HAIR_SHORT } from './head80.js';

// Nadia: dark brown hair in a ponytail, charcoal blazer, TEAL scarf (her accent)
export const NAD = makePal({
  hair: { f: '#4a3040', s: '#2c1a28', h: '#8e6a86', l: '#24101e' },
  jacket: { f: '#3d4366', s: '#262a44', h: '#6d76a6', l: '#121530' },
  scarf: { f: '#1fc4b2', s: '#12857c', h: '#8ff5e8', l: '#0b3e3a' },
  eye: { f: '#7a4a32', s: '#3e2216', h: '#d6a07a', l: '#200e06' },
});
// Raka: short black hair, ORANGE rain jacket (his accent), warmer skin
export const RAK = makePal({
  skin: { f: '#f2c7a8', s: '#cf9278', h: '#ffe6d2', l: '#5a2e22' },
  hair: { f: '#2e2838', s: '#1a1624', h: '#6a6080', l: '#120e1a' },
  jacket: { f: '#ff8a3c', s: '#c85a2a', h: '#ffc08a', l: '#5a2410' },
  eye: { f: '#5a3a2a', s: '#2e1a10', h: '#b08060', l: '#180a04' },
}, { f: '#dcbcae', s: '#8f78a2', h: '#fff0e8' });
export const RAK_SHIRT = makePal({
  skin: { f: '#f2c7a8', s: '#cf9278', h: '#ffe6d2', l: '#5a2e22' },
  hair: { f: '#2e2838', s: '#1a1624', h: '#6a6080', l: '#120e1a' },
  jacket: { f: '#e8eef8', s: '#a8b4cc', h: '#ffffff', l: '#3a4660' },
  eye: { f: '#5a3a2a', s: '#2e1a10', h: '#b08060', l: '#180a04' },
});

const NADO = { headset: false, goggles: false, stripes: false };
const RAKO = { headset: false, goggles: false, stripes: false, scarf: false, ponytail: false, hair: HAIR_SHORT };
export function nadia(g, P, o = {}) { head80(g, P, { ...NADO, ...o }); }
export function raka(g, P, o = {}) { head80(g, P, { ...RAKO, ...o }); }

// a phone (screen colour on the colour canvas, its glow on the emissive one)
export function phone(g, e, x, y, w, h, ang, screen = '#9fe8ff', o = {}) {
  for (const [c, glow] of [[g, 0], [e, 1]]) {
    if (!c) continue;
    c.save(); c.translate(x, y); c.rotate(ang);
    if (!glow) cel(c, poly([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]]), { f: '#22222c', l: '#08080c', lw: 2.4 });
    c.fillStyle = glow ? rgba(screen, o.glowA ?? .8) : screen; c.fillRect(-w / 2 + w * .07, -h / 2 + h * .06, w * .86, h * .88);
    if (!glow && o.draw) o.draw(c, -w / 2 + w * .07, -h / 2 + h * .06, w * .86, h * .88);
    c.restore();
  }
}
// a hand holding something, very simple: palm + thumb in skin with the cel treatment
export function handHold(g, P, x, y, s, ang = 0) {
  g.save(); g.translate(x, y); g.rotate(ang); g.scale(s, s);
  cel(g, [[-30, 10], [-34, -20], [-18, -34], [20, -30], [30, -8], [24, 22], [-10, 28]], { f: P.skin.f, s: P.skin.s, so: [-4, -6], l: P.skin.l, lw: 2 });
  cel(g, [[-30, -10], [-44, -34], [-36, -44], [-20, -26]], { f: P.skin.f, s: P.skin.s, so: [-2, -3], l: P.skin.l, lw: 2 });
  g.restore();
}

// small full figure (wide shots): side view, walking phase ph (0..1); pal, opts {woman, sit, look}
export function figure(g, P, x, y, s, ph = 0, o = {}) {
  g.save(); g.translate(x, y); g.scale(s * (o.flip ? -1 : 1), s);
  const sw = Math.sin(ph * TAU), sw2 = Math.sin(ph * TAU + Math.PI), lw = 2.2;
  const leg = (k, col) => { const a = (k ? sw : sw2) * (o.sit ? 0 : .45); cel(g, poly([[-9, -100], [9, -100], [9 + Math.sin(a) * 100, -100 + Math.cos(a) * 100], [-5 + Math.sin(a) * 100, -100 + Math.cos(a) * 100]]), { f: col.f, s: col.s, so: [-3, 0], l: col.l, lw }); };
  const pants = o.woman ? { f: '#2a2e48', s: '#181a2e', l: '#0a0a18' } : { f: '#3a3f5a', s: '#22253a', l: '#0c0d18' };
  if (o.sit) {
    cel(g, poly([[-14, -100], [60, -104], [62, -86], [-10, -82]]), { f: pants.f, l: pants.l, lw });
    cel(g, poly([[50, -100], [64, -100], [66, -4], [52, -4]]), { f: pants.f, l: pants.l, lw });
  } else { leg(0, pants); leg(1, { f: mix(pants.f, '#000000', .2), s: pants.s, l: pants.l }); }
  if (o.woman) cel(g, [[-22, -96], [22, -96], [20, -150], [-20, -150]], { f: P.jacket.s, l: P.jacket.l, lw });   // skirt / blazer hem
  cel(g, [[-20, -100], [-24, -160], [-16, -196], [16, -196], [24, -160], [20, -100]], { f: P.jacket.f, s: P.jacket.s, so: [-6, -4], h: P.jacket.h, ho: [3, 3], l: P.jacket.l, lw });
  const arm = o.armA ?? sw * .5;
  cel(g, poly([[-6, -190], [6, -190], [6 + Math.sin(arm) * 80, -190 + Math.cos(arm) * 80], [-6 + Math.sin(arm) * 80, -190 + Math.cos(arm) * 80]]), { f: P.jacket.s, l: P.jacket.l, lw });
  if (o.woman) { cel(g, [[-6, -200], [20, -200], [14, -184], [-2, -184]], { f: P.scarf.f, l: P.scarf.l, lw: 1.6 }); }
  // head
  const H = new Path2D(); H.ellipse(4, -222, 22, 26, 0, 0, TAU);
  cel(g, H, { f: P.skin.f, s: P.skin.s, so: [-4, -4], l: P.skin.l, lw: 1.8 });
  cel(g, [[-20, -224], [-22, -244], [-4, -252], [18, -248], [26, -232], [16, -238], [-2, -236]], { f: P.hair.f, s: P.hair.s, so: [-3, -3], l: P.hair.l, lw: 1.8 });
  if (o.woman && !o.mom) cel(g, [[-18, -238], [-40, -224 + sw * 3], [-46, -200 + sw * 4], [-30, -214], [-16, -226]], { f: P.hair.f, l: P.hair.l, lw: 1.6 });
  if (o.mom) { cel(g, [[-26, -230], [-24, -252], [4, -260], [30, -246], [32, -214], [24, -190], [-20, -186], [-30, -206]], { f: '#a8708a', s: '#7a4a62', so: [-4, -4], l: '#3a1a2a', lw: 1.8 }); const F = new Path2D(); F.ellipse(10, -220, 15, 19, 0, 0, TAU); cel(g, F, { f: P.skin.f, l: P.skin.l, lw: 1.4 }); }
  g.restore();
}

// Raka's scooter (side view, facing right), rider seated
export function scooter(g, P, x, y, s, ph) {
  g.save(); g.translate(x, y); g.scale(s, s);
  const W2 = (cx) => { const C = new Path2D(); C.arc(cx, -38, 38, 0, TAU); cel(g, C, { f: '#202028', s: '#101014', so: [-6, -6], h: '#5a5a70', ho: [3, 3], l: '#06060a', lw: 2.4 }); const R = new Path2D(); R.arc(cx, -38, 16, 0, TAU); cel(g, R, { f: '#9aa2b8', l: '#2a3040', lw: 1.6 }); line(g, [[cx + Math.cos(ph * 9) * 14, -38 + Math.sin(ph * 9) * 14], [cx - Math.cos(ph * 9) * 14, -38 - Math.sin(ph * 9) * 14]], '#2a3040', 2); };
  W2(-100); W2(110);
  cel(g, [[-150, -70], [-120, -110], [20, -110], [40, -80], [70, -86], [90, -170], [110, -172], [96, -80], [140, -60], [120, -40], [-140, -40]], { f: '#e8eaf2', s: '#9aa0b8', so: [-6, -10], h: '#ffffff', ho: [3, 4], l: '#2a3048', lw: 2.4 });
  cel(g, poly([[-150, -110], [-60, -110], [-60, -150], [-150, -150]]), { f: '#ff8a3c', s: '#c85a2a', so: [-4, -6], l: '#5a2410', lw: 2.2 });   // delivery box
  line(g, [[96, -170], [78, -196], [60, -196]], '#2a3048', 4);
  // rider (raincoat + helmet)
  cel(g, [[-40, -108], [-30, -170], [-10, -210], [30, -212], [50, -170], [60, -120], [20, -104]], { f: P.jacket.f, s: P.jacket.s, so: [-6, -6], h: P.jacket.h, ho: [3, 3], l: P.jacket.l, lw: 2.2 });
  cel(g, poly([[20, -170], [64, -194], [70, -186], [30, -160]]), { f: P.jacket.s, l: P.jacket.l, lw: 2 });
  cel(g, poly([[0, -110], [50, -104], [70, -60], [56, -56], [36, -90], [-6, -92]]), { f: '#2a2e48', l: '#0a0a18', lw: 2 });
  const Hm = new Path2D(); Hm.ellipse(14, -236, 30, 28, 0, 0, TAU);
  cel(g, Hm, { f: '#26283a', s: '#14141e', so: [-6, -6], h: '#6a6e90', ho: [4, 4], l: '#06060a', lw: 2.2 });
  cel(g, poly([[22, -244], [44, -240], [44, -222], [22, -226]]), { f: '#7fd8ff', l: '#06060a', lw: 1.6 });
  g.restore();
}
