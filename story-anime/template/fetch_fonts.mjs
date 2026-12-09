// Google Fonts (OFL) → fonts/*.woff2 + fonts/fonts.css; family names as the engine uses them
import fs from 'fs';
const UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36';
const get = async (u, o) => { const r = await fetch(u, o); if (!r.ok) throw new Error(u + ' ' + r.status); return r; };
const fams = [['Barlow+Semi+Condensed:wght@500;600;700', 'Barlow Semi Condensed', 'Barlow SC'], ['Kanit:ital,wght@1,600;1,800;1,900', 'Kanit', 'Kanit'], ['Dela+Gothic+One', 'Dela Gothic One', 'Dela Gothic One']];
let out = '', n = 0;
for (const [q, from, to] of fams) {
  let css = await (await get(`https://fonts.googleapis.com/css2?family=${q}&display=block`, { headers: { 'User-Agent': UA } })).text();
  css = css.split(`'${from}'`).join(`'${to}'`);
  for (const u of [...new Set(css.match(/https:\/\/[^)]+/g) || [])]) { const nm = `g${n++}.woff2`; fs.writeFileSync('fonts/' + nm, Buffer.from(await (await get(u)).arrayBuffer())); css = css.split(u).join(nm); }
  out += css;
}
fs.writeFileSync('fonts/fonts.css', out); console.log('fonts', n);
