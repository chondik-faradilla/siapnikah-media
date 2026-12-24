// Subtitles on the tape: Barlow Semi Condensed 600, cream-yellow (Nadia), peach (Raka), cyan + tag (phone), boxed caption cards
import { W, H, rgba } from './cel.js';
import { LINES, T, shotAt } from './story.js';
export function spans(durs = {}) {
  const S = LINES.map((v, i) => ({ ...v, i })).filter(v => !v.nosub).map(v => ({ ...v, a: v.t - .05, b: v.t + Math.max((durs[v.i] ?? v.d) + .6, 1.9) }));
  S.forEach((s, i) => { if (S[i + 1]) s.b = Math.min(s.b, S[i + 1].a); });
  return S;
}
function wrap(c, s, maxW) { const w = s.split(' '), out = []; let cur = ''; for (const x of w) { const n = cur ? cur + ' ' + x : x; if (c.measureText(n).width > maxW && cur) { out.push(cur); cur = x; } else cur = n; } out.push(cur); return out; }
export function hud(c, t, SP, hide) {
  c.clearRect(0, 0, W, H);
  if (hide) return;
  const v = SP.find(s => t >= s.a && t < s.b); if (!v) return;
  c.save(); c.textBaseline = 'middle'; c.lineJoin = 'round'; c.textAlign = 'center';
  if (v.who === 'C') {   // caption card
    c.font = '700 50px "Barlow SC"'; const tw = c.measureText(v.text).width, cy0 = ['intro', 'split', 'later'].includes(shotAt(t)[2]) ? 960 : 300;
    c.fillStyle = rgba('#0a0614', .72); c.beginPath(); c.roundRect(540 - tw / 2 - 34, cy0 - 44, tw + 68, 88, 10); c.fill();
    c.strokeStyle = '#fff0a0'; c.lineWidth = 3; c.stroke(); c.fillStyle = '#fff0a0'; c.fillText(v.text, 540, cy0 + 2); c.restore(); return;
  }
  c.font = '600 56px "Barlow SC"';
  const lines = wrap(c, v.text, 900), y0 = H - 230 - (lines.length - 1) * 66;
  if (v.who === 'P') {
    const ty = y0 - 76; c.fillStyle = rgba('#07121a', .78); c.beginPath(); c.roundRect(540 - 110, ty - 24, 220, 48, 8); c.fill();
    c.strokeStyle = '#8ff4ff'; c.lineWidth = 2.5; c.stroke(); c.fillStyle = '#ff4a4a'; c.beginPath(); c.arc(540 - 84, ty, 8, 0, 7); c.fill();
    c.font = '700 28px "Barlow SC"'; c.fillStyle = '#8ff4ff'; c.fillText('TELEPON', 540 + 12, ty + 1); c.font = '600 56px "Barlow SC"';
  }
  const col = v.who === 'V' ? '#ffffff' : v.who === 'R' ? '#ffd2a8' : v.who === 'P' ? '#8ff4ff' : v.who === 'I' ? '#ffc8e8' : v.who === 'T' ? '#c8ffd0' : v.who === 'A' ? '#ffc0dc' : '#fff0a0';
  lines.forEach((s, i) => {
    const y = y0 + i * 66;
    c.shadowColor = 'rgba(0,0,0,.55)'; c.shadowBlur = 10; c.shadowOffsetY = 3; c.strokeStyle = '#120a1e'; c.lineWidth = 10; c.strokeText(s, 540, y);
    c.shadowColor = 'transparent'; c.fillStyle = col; c.fillText(s, 540, y);
  });
  c.restore();
}
