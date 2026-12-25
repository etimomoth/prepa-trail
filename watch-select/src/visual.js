/* COMPOSANTS VISUELS — schémas à l'échelle (mm), graphiques, icônes */
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const METAL = {
  ti: ['#d9d4ca', '#7d7870', '#b9b3a8', '#55514b', '#a49e93'], steel: ['#f3f5f7', '#8b9198', '#d3d8dd', '#5b6068', '#c2c7cd'],
  alu: ['#a9afb8', '#5a606a', '#888f99', '#3c4148', '#7b828c'], poly: ['#565b63', '#2a2d32', '#41454c', '#1b1d21', '#3a3e44']
};
let uid = 0;
/* Vue de face. L'écran reste noir et porte sa cote : aucune fausse interface. */
function faceG(w, { cote = true, on = false } = {}) {
  const k = 'g' + (++uid), R = w.d.v / 2, S = w.inch.v * 12.7, m = METAL[w.look.bezel], G = R - 1.5, sw = w.d.v > 45 ? 11 : 10;
  const st = m.map((c, i) => `<stop offset="${i * 25}%" stop-color="${c}"/>`).join('');
  const strap = d => `<path d="M${-sw - 1.6} ${d * (R - 7)} C${-sw - 1} ${d * (R + 3)} ${-sw} ${d * (R + 6)} ${-sw + .4} ${d * (R + 30)} L${sw - .4} ${d * (R + 30)} C${sw} ${d * (R + 6)} ${sw + 1} ${d * (R + 3)} ${sw + 1.6} ${d * (R - 7)}Z" fill="url(#${k}s)"/>`
    + `<path d="M${-sw + 2.2} ${d * (R + 4)}V${d * (R + 30)}M${sw - 2.2} ${d * (R + 4)}V${d * (R + 30)}" stroke="#fff" stroke-opacity=".05" stroke-width=".5"/>`;
  const btn = w.look.btn.map(([a, crown]) => `<g transform="rotate(${a})">${crown
    ? `<rect x="${R - .9}" y="-3.1" width="3" height="6.2" rx="1" fill="url(#${k}m)"/><path d="M${R + .6} -2.4V2.4M${R + 1.3} -2.4V2.4" stroke="#000" stroke-opacity=".5" stroke-width=".35"/>`
    : `<rect x="${R - .9}" y="-2.5" width="2.2" height="5" rx=".9" fill="url(#${k}m)"/>`}</g>`).join('');
  return `<defs><linearGradient id="${k}m" x1="0" y1="0" x2="1" y2="1">${st}</linearGradient>
  <linearGradient id="${k}n" x1="1" y1="0" x2="0" y2="1">${st}</linearGradient>
  <linearGradient id="${k}s" x1="0" x2="1"><stop stop-color="#000"/><stop offset=".22" stop-color="${w.look.strap}"/><stop offset=".7" stop-color="${w.look.strap}"/><stop offset="1" stop-color="#050506"/></linearGradient>
  <radialGradient id="${k}d" cx=".36" cy=".26" r=".95"><stop stop-color="${on ? '#1c3a66' : '#17202e'}"/><stop offset=".55" stop-color="${on ? '#0b1728' : '#080b10'}"/><stop offset="1" stop-color="#020203"/></radialGradient>
  <linearGradient id="${k}r" x1=".1" y1="0" x2=".7" y2=".8"><stop stop-color="#fff" stop-opacity=".2"/><stop offset=".42" stop-color="#fff" stop-opacity=".03"/><stop offset=".43" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>
  ${strap(-1)}${strap(1)}${btn}
  <circle r="${R}" fill="${w.look.case}"/><circle r="${R}" fill="url(#${k}m)" opacity=".9"/><circle r="${R - .55}" fill="url(#${k}n)"/><circle r="${G + .25}" fill="#000" fill-opacity=".55"/>
  <circle r="${G}" fill="#030304"/><circle r="${S}" fill="url(#${k}d)"/><circle r="${S}" fill="none" stroke="#5B9DFF" stroke-opacity="${w.ref ? .15 : .34}" stroke-width=".18"/>
  ${cote ? `<g class="cote"><path d="M${-S + 1} 6H${S - 1}M${-S + 1} 5v2M${S - 1} 5v2" stroke="#F5F5F7" stroke-opacity=".5" stroke-width=".22"/><text y="2.4" text-anchor="middle" fill="#F5F5F7" font-size="7.4">${fr(S * 2, 1)}</text><text y="10.4" text-anchor="middle" fill="#A1A1AA" font-size="2.7">mm d'écran</text></g>` : ''}
  <circle r="${G}" fill="url(#${k}r)"/><path d="M${-R * .82} ${-R * .52}A${R * .97} ${R * .97} 0 0 1 ${R * .1} ${-R * .965}" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width=".35" stroke-linecap="round"/>`;
}
const face = (w, o = {}) => `<svg class="sch ${o.cls || ''}" viewBox="-28 -36 56 72" role="img" aria-label="Schéma à l'échelle, ${esc(w.name)} vue de face, ${fr(w.d.v, 1)} mm">${faceG(w, o)}</svg>`;
/* Vue de profil : épaisseur réelle, rappel de la FR255 en pointillé */
function profile(w) {
  const k = 'p' + (++uid), D = w.d.v, T = w.t.v || 12, m = METAL[w.look.bezel], x = -D / 2;
  return `<svg class="sch" viewBox="-32 -22 64 44" role="img" aria-label="Schéma de profil, ${esc(w.name)}"><defs><linearGradient id="${k}" x1="0" x2="1">${m.map((c, i) => `<stop offset="${i * 25}%" stop-color="${c}"/>`).join('')}</linearGradient></defs>
  <path d="M${x + 1} ${-T / 2 + 4}C${x - 5} ${-T / 2 + 6} ${x - 7} 8 ${x - 6} 20M${-x - 1} ${-T / 2 + 4}C${-x + 5} ${-T / 2 + 6} ${-x + 7} 8 ${-x + 6} 20" stroke="${w.look.strap}" stroke-width="3" fill="none"/>
  <rect x="${x}" y="${-T / 2 + 2.2}" width="${D}" height="${T - 4.4}" rx="2.4" fill="${w.look.case}"/><rect x="${x}" y="${-T / 2 + .7}" width="${D}" height="3.4" rx="1.5" fill="url(#${k})"/>
  <rect x="${x + 2}" y="${-T / 2}" width="${D - 4}" height="1.3" rx=".6" fill="#0c0f14" stroke="#5B9DFF" stroke-opacity=".5" stroke-width=".15"/><path d="M-14 ${T / 2 - 2.3}H14L11 ${T / 2}H-11Z" fill="#101215" stroke="#3a3e45" stroke-width=".2"/>
  <rect x="-3" y="${-1.2}" width="6" height="2.8" rx="1.2" fill="url(#${k})"/>
  ${w.ref ? '' : `<path d="M${x - 1} ${-6.45}H${-x + 1}M${x - 1} 6.45H${-x + 1}" stroke="#A1A1AA" stroke-width=".18" stroke-dasharray=".9 .9"/><text x="0" y="-8.4" fill="#A1A1AA" font-size="2.6" text-anchor="middle">pointillés : ta 255, 12,9 mm</text>`}
  <text x="0" y="15" text-anchor="middle" fill="#F5F5F7" font-size="5">${w.t.v ? fr(w.t.v, 1) + ' mm' : 'Épaisseur inconnue'}</text></svg>`;
}
function nested(w) {
  const r = w.d.v / 2, R = REF.d.v / 2, s = w.inch.v * 12.7, S = REF.inch.v * 12.7;
  return `<svg class="sch" viewBox="-30 -30 60 60" role="img" aria-label="Superposition avec la Forerunner 255"><circle r="${r}" fill="#181B20" stroke="#5B9DFF" stroke-width=".3"/><circle r="${s}" fill="#5B9DFF" fill-opacity=".22" stroke="#5B9DFF" stroke-width=".3"/>
  <g fill="none" stroke="#F5F5F7" stroke-width=".28" stroke-dasharray="1.1 .9"><circle r="${R}"/><circle r="${S}"/></g><text y="-1" text-anchor="middle" fill="#F5F5F7" font-size="5.4">${sign(geo(w).area - geo(REF).area)} mm²</text><text y="4" text-anchor="middle" fill="#A1A1AA" font-size="2.6">d'affichage</text><text y="7.4" text-anchor="middle" fill="#A1A1AA" font-size="2.6">face à ta 255</text></svg>`;
}
const sign = (n, d = 0) => (Math.abs(n) < .5 * 10 ** -d ? '±' : n > 0 ? '+' : '−') + fr(Math.abs(n), d);

/* PHOTOS est injecté par build.mjs depuis assets/photos/photos.json (vide si aucune photo autorisée) */
const photosOf = w => (typeof PHOTOS === 'object' && PHOTOS[w.id]) || [];
const img = (p, cls = '') => `<img class="photo ${p.k || 'cut'} ${cls}" src="${p.src}" alt="${esc(p.alt)}" loading="lazy" decoding="async" draggable="false">`;
const visual = (w, o = {}) => { const p = photosOf(w)[0]; return p ? img(p, o.cls) : face(w, o); };
const frontOf = w => photosOf(w).find(p => p.front);
/* Prévient quand une montre n'a que son schéma */
const noPhoto = w => photosOf(w).length ? '' : '<span class="nop">Schéma, pas une photo</span>';
const gallery = w => [
  ...photosOf(w).map(p => ({ h: img(p), c: p.credit })),
  { h: face(w), c: "Face. Schéma à l'échelle, pas une photo." }, { h: profile(w), c: "Profil. Schéma à l'échelle." },
  ...(w.ref ? [] : [{ h: nested(w), c: 'Superposition avec ta 255. Boîtier et écran.' }])];

function radar(items) {
  const cx = 150, cy = 118, R = 84, P = (i, v) => { const a = -Math.PI / 2 + i * Math.PI / 2; return [cx + Math.cos(a) * R * v / 10, cy + Math.sin(a) * R * v / 10]; };
  const ring = v => AX.map((_, i) => P(i, v).map(n => n.toFixed(1)).join(',')).join(' ');
  const lab = [[cx, 18, 'middle'], [cx + R + 8, cy + 4, 'start'], [cx, cy + R + 20, 'middle'], [cx - R - 8, cy + 4, 'end']];
  return `<svg class="radar" viewBox="0 0 300 230" role="img" aria-label="Radar des quatre axes">${[2.5, 5, 7.5, 10].map(v => `<polygon points="${ring(v)}" fill="none" stroke="#2b2f36"/>`).join('')}
  ${items.map(({ sc, color, fill }) => `<polygon points="${AX.map((a, i) => P(i, sc.axes[a].n).map(n => n.toFixed(1)).join(',')).join(' ')}" fill="${color}" fill-opacity="${fill || .12}" stroke="${color}" stroke-width="2" stroke-linejoin="round"/>`).join('')}
  ${AX.map((a, i) => `<text x="${lab[i][0]}" y="${lab[i][1]}" text-anchor="${lab[i][2]}" fill="#A1A1AA" font-size="13">${{ ecran: 'Élégance', sport: 'Sport', jour: 'Quotidien', recup: 'Récup.' }[a]}</text>`).join('')}</svg>`;
}
const bar = (n, color = 'var(--blue)') => `<span class="bar"><i style="width:${(n * 10).toFixed(1)}%;background:${color}"></i></span>`;
const IC = {
  home: 'M4 11.5 12 5l8 6.5V20h-5.5v-5h-5v5H4z', watch: 'M8.5 6.5 9.3 2h5.4l.8 4.5M8.5 17.5l.8 4.5h5.4l.8-4.5M12 6a6 6 0 1 0 0 12 6 6 0 0 0 0-12z', cmp: 'M8 4v16M16 4v16M4 8h8M12 16h8', rank: 'M5 20v-7h4v7M10 20V5h4v15M15 20v-10h4v10',
  fav: 'M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.3 4.3 4.3 0 0 1 19.500 10c0 5.400-7.500 10-7.500 10z', x: 'M6 6l12 12M18 6 6 18', next: 'M9 5l7 7-7 7', prev: 'M15 5l-7 7 7 7', plus: 'M12 5v14M5 12h14', full: 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5', filt: 'M4 7h16M7 12h10M10 17h4', out: 'M8 5h11v11M19 5 6 18'
};
const ic = (n, on) => `<svg class="ic${on ? ' on' : ''}" viewBox="0 0 24 24" aria-hidden="true"><path d="${IC[n]}"/></svg>`;
