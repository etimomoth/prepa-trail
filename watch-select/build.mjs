// node build.mjs → livrables/watch-select.html (autonome) et livrables/site/index.html (hébergement statique)
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const R = path.dirname(fileURLToPath(import.meta.url)), rd = f => fs.readFileSync(path.join(R, f), 'utf8'), b64 = f => fs.readFileSync(path.join(R, f)).toString('base64');
const MIME = { '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png' };
// assets/photos/photos.json : { "venu4": [{ "file":"venu4-face.webp", "alt":"…", "credit":"Garmin", "k":"cut|bleed|scene", "front":true }] }
// Absent (dépôt public) : l'application se construit avec les seuls schémas.
const pj = path.join(R, 'assets/photos/photos.json'), photos = fs.existsSync(pj) ? JSON.parse(fs.readFileSync(pj, 'utf8')) : {};
for (const id in photos) photos[id] = photos[id].map(p => ({ src: `data:${MIME[path.extname(p.file)]};base64,${b64('assets/photos/' + p.file)}`, alt: p.alt, credit: p.credit, k: p.k, front: p.front }));
const js = ['sources', 'data', 'scoring', 'visual', 'content', 'views', 'app'].map(f => `<script>\n${rd(`src/${f}.js`)}</script>`);
js.splice(3, 0, `<script>const PHOTOS = ${JSON.stringify(photos)};</script>`);
const css = rd('src/style.css').replace('__FONT__', () => 'data:font/woff2;base64,' + b64('assets/fonts/archivo-latin-wdth-normal.woff2'));
const html = rd('src/index.html').replace('/*__CSS__*/', () => css).replace('<!--__JS__-->', () => js.join('\n'));
fs.mkdirSync(path.join(R, 'livrables/site'), { recursive: true });
fs.writeFileSync(path.join(R, 'livrables/watch-select.html'), html); fs.writeFileSync(path.join(R, 'livrables/site/index.html'), html); fs.writeFileSync(path.join(R, 'livrables/site/.nojekyll'), '');
console.log('watch-select.html', (html.length / 1024).toFixed(0) + ' Ko,', Object.keys(photos).length, 'montres avec photos');
// sources.md, généré depuis les données pour ne jamais diverger
const D = new Function(['sources', 'data', 'scoring'].map(f => rd(`src/${f}.js`)).join('\n') + ';return {SRC,WATCHES,MORE,CHECKED,OUT}')(), K = { officiel: 'fabricant', test: 'test indépendant', fiche: 'fiche technique', prix: 'prix' };
let md = `# Sources, Watch Select\n\nConsultées le ${D.CHECKED}. Pages ouvertes et lues : Garmin France, COROS et Polar (fiches des modèles). Toutes les autres sources ont été lues **par extraits de moteur de recherche** : prix à confirmer sur le site du marchand.\n\nLes valeurs marquées « à vérifier » dans l'application relèvent de connaissances générales non recoupées : elles n'ont pas de lien ici.\n`;
for (const w of D.WATCHES) { const ids = [...new Set([...Object.values(w).filter(v => v && v.s).flatMap(v => v.s), ...Object.values(w.n).flatMap(e => e.s || []), ...w.offers.map(o => o[4]), ...(D.MORE[w.id] || [])])];
  md += `\n## ${w.brand} ${w.name}\n\n${ids.map(i => `- [${D.SRC[i].t}](${D.SRC[i].u}) (${K[D.SRC[i].k]})`).join('\n')}\n`;
  const v = Object.entries(w).filter(([, x]) => x && x.c === 'V').map(([k]) => k); if (v.length) md += `\nChamps « à vérifier » : ${v.join(', ')}.\n`; if (w.offers.length) md += `\nOffres : ${w.offers.map(o => `${o[0]} ${o[1]} € (${o[2]}, ${o[3]})`).join(' ; ')}.\n`; }
md += `\n## Hors budget\n\n${D.OUT.map(o => `- ${o[0]} : ${o[1]}, [${D.SRC[o[4]].t}](${D.SRC[o[4]].u})`).join('\n')}\n`;
fs.writeFileSync(path.join(R, 'sources.md'), md);
