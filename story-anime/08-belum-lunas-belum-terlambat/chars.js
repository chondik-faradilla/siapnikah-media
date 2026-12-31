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

// ——— film 02: Fajri (cobalt work shirt, short hair) and Salma (rose hijab) ———
export const FAJ = makePal({
  skin: { f: '#efc2a0', s: '#c98d6e', h: '#ffe4cc', l: '#5a2e22' },
  hair: { f: '#2a2632', s: '#17141e', h: '#625a78', l: '#0e0b14' },
  jacket: { f: '#3a7fd8', s: '#24539a', h: '#8cc0ff', l: '#10264e' },
  eye: { f: '#5a3a2a', s: '#2e1a10', h: '#b08060', l: '#180a04' },
}, { f: '#d8b8aa', s: '#8a72a0', h: '#fff0e8' });
export const SAL = makePal({
  skin: { f: '#ffd8c0', s: '#e0a090', h: '#fff1e6', l: '#5a2e2e' },
  hair: { f: '#3a2834', s: '#22161e', h: '#6a5060', l: '#160c12' },
  jacket: { f: '#8a7ac8', s: '#5e4f98', h: '#c4b8f4', l: '#261c4e' },     // lavender gamis
  scarf: { f: '#ff7aa2', s: '#d04e7a', h: '#ffc0d2', l: '#6a1a38' },      // rose hijab (her accent)
  eye: { f: '#6a3a2a', s: '#3a1a10', h: '#c08a6a', l: '#1c0a04' },
});
export const AYAH = makePal({
  skin: { f: '#e8b898', s: '#c08468', h: '#fbdcc4', l: '#4e2a1e' },
  hair: { f: '#6a6670', s: '#4a4652', h: '#9a96a2', l: '#222028' },
  jacket: { f: '#5a8a6a', s: '#3a6048', h: '#9ac8a8', l: '#16301e' },
  eye: { f: '#4a3020', s: '#2a180e', h: '#a07858', l: '#140804' },
});
export function fajri(g, P, o = {}) { head80(g, P, { ...RAKO, ...o }); }
const NOHAIR = Object.fromEntries(Object.entries(HAIR_SHORT).map(([v, H]) => [v, { ...H, locks: [], strays: [], side: [], back: [[0, 0], [1, 0], [0, 1]] }]));
// Salma: head80 (hair hidden) + a hijab drawn over it with a face opening (3/4 view facing right; side view facing right)
export function salma(g, P, o = {}) {
  const view = o.view || 'q';
  head80(g, P, { ...RAKO, hair: NOHAIR, ...o, view });
  const H = P.scarf, k = LWK.k;
  const outer = view === 'side'
    ? [[-40, -104], [20, -112], [66, -88], [84, -56], [86, -20], [80, 40], [84, 100], [96, 150], [130, 220], [150, 330], [-210, 330], [-180, 220], [-110, 120], [-90, 40], [-92, -40], [-74, -86]]
    : [[-30, -112], [30, -110], [70, -82], [82, -40], [80, 20], [74, 80], [70, 124], [108, 170], [150, 250], [170, 330], [-196, 330], [-170, 230], [-120, 150], [-104, 70], [-108, -10], [-90, -74]];
  const inner = view === 'side'
    ? [[14, -56], [40, -60], [66, -46], [76, -24], [78, 10], [74, 30], [84, 48], [78, 58], [80, 72], [74, 86], [74, 102], [60, 116], [30, 112], [6, 96], [10, 60], [10, 10], [12, -30]]
    : [[-52, -50], [-14, -60], [24, -58], [52, -44], [57, -10], [57, 30], [52, 62], [40, 92], [20, 112], [4, 119], [-22, 108], [-42, 88], [-55, 58], [-60, 20], [-60, -20]];
  const P2 = new Path2D(); P2.addPath(path(outer)); P2.addPath(path(inner));
  g.save(); g.fillStyle = H.f; g.fill(P2, 'evenodd');
  g.save(); g.clip(P2, 'evenodd');
  const sh = new Path2D(); sh.addPath(path(outer.map(([x, y]) => [x - 16, y - 14]))); g.fillStyle = H.s; g.fill(P2, 'evenodd');
  g.fillStyle = H.f; g.fill(sh); g.fillStyle = H.s; g.fill(path(inner.map(([x, y]) => [x - 8, y + 6])));   // shade inside the opening edge
  g.fillStyle = H.h; g.fill(path([[-60, -96], [-20, -108], [10, -106], [-30, -96], [-70, -70]]));          // highlight on the crown
  g.restore();
  // inner cap band along the forehead
  g.strokeStyle = mix(H.s, '#000000', .25); g.lineWidth = 7 * k; g.lineCap = 'round'; g.beginPath(); const fi = inner.slice(0, 4); g.moveTo(fi[0][0], fi[0][1] - 3); for (const [x, y] of fi.slice(1)) g.lineTo(x, y - 3); g.stroke();
  // fold lines on the drape
  line(g, [[view === 'side' ? -60 : 40, 150], [view === 'side' ? -100 : 70, 300]], H.l, 1.2); line(g, [[-90, 160], [-130, 300]], H.l, 1.2);
  g.strokeStyle = H.l; g.lineWidth = 1.6 * k; g.lineJoin = 'round'; g.stroke(P2);
  g.restore();
}
// small full figure with a hijab (woman) or peci (man) — wraps figure()
export function figure2(g, P, x, y, s, ph = 0, o = {}) {
  if (o.hijab) {
    figure(g, P, x, y, s, ph, { ...o, mom: false });
    g.save(); g.translate(x, y); g.scale(s * (o.flip ? -1 : 1), s);
    cel(g, [[-26, -230], [-24, -252], [4, -260], [30, -246], [32, -214], [30, -186], [22, -168], [-22, -170], [-30, -200]], { f: P.scarf.f, s: P.scarf.s, so: [-4, -4], l: P.scarf.l, lw: 1.8 });
    const F = new Path2D(); F.ellipse(12, -220, 14, 18, 0, 0, TAU); cel(g, F, { f: P.skin.f, l: P.skin.l, lw: 1.4 });
    g.restore(); return;
  }
  figure(g, P, x, y, s, ph, o);
  if (o.peci) { g.save(); g.translate(x, y); g.scale(s * (o.flip ? -1 : 1), s); cel(g, poly([[-20, -240], [26, -244], [26, -262], [-18, -258]]), { f: '#1a1a22', h: '#4a4a5a', ho: [2, 2], l: '#06060a', lw: 1.6 }); g.restore(); }
}

// ——— film 03: Dimas (olive work shirt), Nayla (teal hijab), Ibu Dimas (plum hijab) ———
export const DIM = makePal({
  skin: { f: '#e6b48e', s: '#bf8262', h: '#fbd8bc', l: '#52281c' },
  hair: { f: '#221e2a', s: '#120f18', h: '#5a5270', l: '#0a080e' },
  jacket: { f: '#5f8a4a', s: '#3e6030', h: '#a6d088', l: '#16280e' },
  eye: { f: '#4a3020', s: '#2a180e', h: '#a07858', l: '#140804' },
}, { f: '#d0b8a8', s: '#8a7a98', h: '#fff0e8' });
export const NAY = makePal({
  skin: { f: '#ffdcc4', s: '#e2a492', h: '#fff2e8', l: '#5a2e2e' },
  hair: { f: '#3a2834', s: '#22161e', h: '#6a5060', l: '#160c12' },
  jacket: { f: '#3e4f8e', s: '#2a3668', h: '#8a9ad8', l: '#10183a' },     // navy gamis
  scarf: { f: '#3ec8b8', s: '#22968a', h: '#a6f2e8', l: '#0c4a44' },      // teal hijab (her accent)
  eye: { f: '#6a3a2a', s: '#3a1a10', h: '#c08a6a', l: '#1c0a04' },
});
export const IBU = makePal({
  skin: { f: '#e8b898', s: '#c08468', h: '#fbdcc4', l: '#4e2a1e' },
  hair: { f: '#6a6670', s: '#4a4652', h: '#9a96a2', l: '#222028' },
  jacket: { f: '#a07a5a', s: '#76563c', h: '#d8b898', l: '#2e1e10' },
  scarf: { f: '#9a5a8a', s: '#6e3a62', h: '#d8a0c8', l: '#30142a' },
  eye: { f: '#4a3020', s: '#2a180e', h: '#a07858', l: '#140804' },
});
export const dimas = (g, P, o) => fajri(g, P, o), nayla = (g, P, o) => salma(g, P, o);

// ——— film 04: Arya (rust mechanic jacket), Laras (lilac hijab, mustard gamis), Tante (green hijab) ———
export const ARY = makePal({
  skin: { f: '#eab894', s: '#c4866a', h: '#fcdcc2', l: '#54291c' },
  hair: { f: '#262230', s: '#14111a', h: '#5e5674', l: '#0b090f' },
  jacket: { f: '#b8583a', s: '#843a24', h: '#f09a72', l: '#3a160c' },
  eye: { f: '#4a3020', s: '#2a180e', h: '#a07858', l: '#140804' },
}, { f: '#d4b8a6', s: '#8a7698', h: '#fff0e8' });
export const LAR = makePal({
  skin: { f: '#ffdac2', s: '#e2a490', h: '#fff2e8', l: '#5a2e2e' },
  hair: { f: '#3a2834', s: '#22161e', h: '#6a5060', l: '#160c12' },
  jacket: { f: '#c8963a', s: '#966a20', h: '#f4cc7a', l: '#3e2a08' },     // mustard gamis
  scarf: { f: '#b48ae8', s: '#8462c0', h: '#e0ccff', l: '#36205e' },      // lilac hijab (her accent)
  eye: { f: '#6a3a2a', s: '#3a1a10', h: '#c08a6a', l: '#1c0a04' },
});
export const TAN = makePal({
  skin: { f: '#eebc9c', s: '#c8886c', h: '#fcdcc6', l: '#4e2a1e' },
  hair: { f: '#3a3036', s: '#221a20', h: '#6a5e66', l: '#140c10' },
  jacket: { f: '#d86a7a', s: '#a84858', h: '#ffa8b4', l: '#4a1420' },
  scarf: { f: '#4aa86a', s: '#2e7a4a', h: '#9ae0b0', l: '#103a1e' },
  eye: { f: '#4a3020', s: '#2a180e', h: '#a07858', l: '#140804' },
});
export const KID = makePal({
  skin: { f: '#eab894', s: '#c4866a', h: '#fcdcc2', l: '#54291c' },
  hair: { f: '#262230', s: '#14111a', h: '#5e5674', l: '#0b090f' },
  jacket: { f: '#e8d8a0', s: '#b8a870', h: '#fff4c8', l: '#4a3e18' },
  eye: { f: '#4a3020', s: '#2a180e', h: '#a07858', l: '#140804' },
});
export const arya = (g, P, o) => fajri(g, P, o), laras = (g, P, o) => salma(g, P, o);

// ——— film 05: Hanif (teal shirt + brown barista apron), Zahra (coral hijab, sage gamis), Ibu Zahra ———
export const HAN = makePal({
  skin: { f: '#e8b48e', s: '#c2826a', h: '#fbdabe', l: '#52281c' },
  hair: { f: '#241f2c', s: '#13101a', h: '#5c5472', l: '#0a080e' },
  jacket: { f: '#2f8f8a', s: '#1e625e', h: '#7ad8d0', l: '#0c2e2c' },
  eye: { f: '#4a3020', s: '#2a180e', h: '#a07858', l: '#140804' },
}, { f: '#d2b8a8', s: '#887898', h: '#fff0e8' });
export const ZAH = makePal({
  skin: { f: '#ffdcc4', s: '#e2a492', h: '#fff2e8', l: '#5a2e2e' },
  hair: { f: '#3a2834', s: '#22161e', h: '#6a5060', l: '#160c12' },
  jacket: { f: '#7fa07a', s: '#587a54', h: '#bcdcb4', l: '#1e3018' },     // sage gamis
  scarf: { f: '#ff8a6a', s: '#d8604a', h: '#ffc4b0', l: '#6a2414' },      // coral hijab (her accent)
  eye: { f: '#6a3a2a', s: '#3a1a10', h: '#c08a6a', l: '#1c0a04' },
});
export const hanif = (g, P, o) => fajri(g, P, o), zahra = (g, P, o) => salma(g, P, o);

// ——— film 06: Yusuf (indigo warung shirt), Fitri (mustard hijab, plum gamis), Aira (6, pink), Ibu & Ayah Fitri ———
export const YUS = makePal({
  skin: { f: '#e6b08c', s: '#c07e64', h: '#f8d6ba', l: '#50281a' },
  hair: { f: '#221e2a', s: '#120f18', h: '#58506c', l: '#09070d' },
  jacket: { f: '#4656a8', s: '#2e3a7a', h: '#8a98e4', l: '#121a40' },
  eye: { f: '#4a3020', s: '#2a180e', h: '#a07858', l: '#140804' },
}, { f: '#d0b4a6', s: '#867496', h: '#fff0e8' });
export const FIT = makePal({
  skin: { f: '#ffdcc6', s: '#e2a694', h: '#fff2ea', l: '#5a2e2e' },
  hair: { f: '#3a2834', s: '#22161e', h: '#6a5060', l: '#160c12' },
  jacket: { f: '#8a4e86', s: '#62345e', h: '#c48ac0', l: '#2a1028' },     // plum gamis
  scarf: { f: '#f2b64a', s: '#c88a2a', h: '#ffe0a0', l: '#5a3608' },      // mustard hijab (her accent)
  eye: { f: '#6a3a2a', s: '#3a1a10', h: '#c08a6a', l: '#1c0a04' },
});
export const AIR = makePal({
  skin: { f: '#f0bc98', s: '#cc8a6e', h: '#ffdcc4', l: '#54291c' },
  hair: { f: '#2a2030', s: '#16101a', h: '#5e5070', l: '#0b080f' },
  jacket: { f: '#ff8ab4', s: '#d0608a', h: '#ffc4da', l: '#5a1a34' },
  scarf: { f: '#fff0a0', s: '#d8c070', h: '#ffffff', l: '#4a3e18' },
  eye: { f: '#4a3020', s: '#2a180e', h: '#a07858', l: '#140804' },
});
export const yusuf = (g, P, o) => fajri(g, P, o), fitri = (g, P, o) => salma(g, P, o);

// ——— film 07: Rizal (deep red shirt), Dewi (sky-blue hijab, brown batik gamis), Amak (Rizal's mother), Ibu Dewi ———
export const RIZ = makePal({
  skin: { f: '#e8b490', s: '#c28066', h: '#fad8bc', l: '#52281c' },
  hair: { f: '#201c28', s: '#110e16', h: '#56506a', l: '#09070d' },
  jacket: { f: '#b8323a', s: '#842028', h: '#f07a80', l: '#3a0a10' },
  eye: { f: '#4a3020', s: '#2a180e', h: '#a07858', l: '#140804' },
}, { f: '#d2b6a6', s: '#887498', h: '#fff0e8' });
export const DEW = makePal({
  skin: { f: '#ffdac2', s: '#e2a490', h: '#fff2e8', l: '#5a2e2e' },
  hair: { f: '#3a2834', s: '#22161e', h: '#6a5060', l: '#160c12' },
  jacket: { f: '#9a6a3e', s: '#6e4622', h: '#d8a874', l: '#2e1a08' },     // brown batik gamis
  scarf: { f: '#7ab8ee', s: '#4a88c4', h: '#c4e2ff', l: '#14345a' },      // sky-blue hijab (her accent)
  eye: { f: '#6a3a2a', s: '#3a1a10', h: '#c08a6a', l: '#1c0a04' },
});
export const AMK = makePal({
  skin: { f: '#e4b090', s: '#bc7e62', h: '#f8d6be', l: '#4e2a1e' },
  hair: { f: '#6a6670', s: '#4a4652', h: '#9a96a2', l: '#222028' },
  jacket: { f: '#7a2a3a', s: '#561a28', h: '#c06a7a', l: '#2a0810' },     // maroon baju kurung
  scarf: { f: '#e8c04a', s: '#b8902a', h: '#fff0a8', l: '#4a3608' },      // gold selendang
  eye: { f: '#4a3020', s: '#2a180e', h: '#a07858', l: '#140804' },
});
export const IBD = makePal({
  skin: { f: '#eebc9c', s: '#c8886c', h: '#fcdcc6', l: '#4e2a1e' },
  hair: { f: '#3a3036', s: '#221a20', h: '#6a5e66', l: '#140c10' },
  jacket: { f: '#5a7a9a', s: '#3e5a78', h: '#9ab8d8', l: '#142438' },
  scarf: { f: '#c890b0', s: '#9a6488', h: '#f0c8e0', l: '#3e1a30' },
  eye: { f: '#4a3020', s: '#2a180e', h: '#a07858', l: '#140804' },
});
export const rizal = (g, P, o) => fajri(g, P, o), dewi = (g, P, o) => salma(g, P, o);

// ——— film 08: Bayu (mustard work shirt), Rani (lilac hijab, navy gamis), Ibu Rani (green hijab) ———
export const BAY = makePal({
  skin: { f: '#e6b08c', s: '#c07c60', h: '#f8d4b8', l: '#50281c' },
  hair: { f: '#221e2a', s: '#120f18', h: '#58526c', l: '#0a080e' },
  jacket: { f: '#d89a2a', s: '#a06a14', h: '#ffd27a', l: '#4a2a04' },
  eye: { f: '#4a3020', s: '#2a180e', h: '#a07858', l: '#140804' },
}, { f: '#d2b6a6', s: '#887498', h: '#fff0e8' });
export const RAN = makePal({
  skin: { f: '#ffd6bc', s: '#e09e8a', h: '#fff0e4', l: '#5a2e2e' },
  hair: { f: '#3a2834', s: '#22161e', h: '#6a5060', l: '#160c12' },
  jacket: { f: '#3a4a7a', s: '#263258', h: '#7a8ac0', l: '#101630' },     // navy gamis
  scarf: { f: '#b89ae8', s: '#8a6ac0', h: '#e4d4ff', l: '#30205a' },      // lilac hijab (her accent)
  eye: { f: '#6a3a2a', s: '#3a1a10', h: '#c08a6a', l: '#1c0a04' },
});
export const IBR = makePal({
  skin: { f: '#eebc9c', s: '#c8886c', h: '#fcdcc6', l: '#4e2a1e' },
  hair: { f: '#3a3036', s: '#221a20', h: '#6a5e66', l: '#140c10' },
  jacket: { f: '#8a5a7a', s: '#643e58', h: '#c08aac', l: '#2a1022' },
  scarf: { f: '#5aa88a', s: '#3a7a62', h: '#a0e0c4', l: '#123a2a' },
  eye: { f: '#4a3020', s: '#2a180e', h: '#a07858', l: '#140804' },
});
export const bayu = (g, P, o) => fajri(g, P, o), rani = (g, P, o) => salma(g, P, o);
