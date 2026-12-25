/* PRÉFÉRENCES, ÉTAT, INTERACTIONS */
const store = { ok: true, get() { try { return JSON.parse(localStorage.getItem('watch-select') || '{}'); } catch { this.ok = false; return {}; } }, set(v) { try { localStorage.setItem('watch-select', JSON.stringify(v)); } catch { if (this.ok) { this.ok = false; toast('Enregistrement impossible dans ce navigateur'); } } } };
const FD = { brand: 'Toutes', price: 480, inch: 1.2, d: 49, w: 80, r: 0, sort: 'score' };
const saved = store.get(), known = a => (Array.isArray(a) ? a : []).filter(i => byId(i));
const okW = w => w && AX.every(a => Number.isFinite(w[a])) && AX.reduce((s, a) => s + w[a], 0) === 100;
const state = { fav: known(saved.fav), cmp: known(saved.cmp).slice(0, 4), look: saved.look && typeof saved.look === 'object' ? saved.look : {}, w: okW(saved.w) ? saved.w : { ...DEFAULT_W }, prof: PROFILES[saved.prof] ? saved.prof : okW(saved.w) ? '' : 'moi',
  f: { ...FD }, fopen: false, mode: 'all', nosec: false, closed: [], lab: ['fr255', 'venu4'], wrist: { t: 170, l: 58, d: 45, id: '', ...(saved.wrist || {}) }, rall: true, sall: false, tp: 'moi' };
if (state.cmp.length < 2) state.cmp = ['fr255', 'venu4'];
const save = () => store.set({ fav: state.fav, cmp: state.cmp, look: state.look, w: state.w, prof: state.prof, wrist: state.wrist });
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion:reduce)');
let tt; function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 1900); }

/* navigation par ancre */
const TABS = [['accueil', 'Accueil', 'home'], ['montres', 'Montres', 'watch'], ['comparer', 'Comparer', 'cmp'], ['classement', 'Classement', 'rank'], ['favoris', 'Favoris', 'fav']];
const parent = { finale: 'accueil', reference: 'accueil', univers: 'accueil', ecrans: 'montres', poignet: 'montres', scenarios: 'comparer', offres: 'montres', fiche: 'montres', duels: 'comparer', upgrade: 'classement', verdict: 'classement', methode: 'classement' };
let cur = ''; const pos = {};
function route() { let h = location.hash.slice(1) || 'accueil'; if (h.startsWith('m-') && byId(h.slice(2)) && h !== 'm-fr255') return ['fiche', byId(h.slice(2)), h]; if (h === 'm-fr255') h = 'reference'; return V_[h] && h !== 'fiche' ? [h, null, h] : ['accueil', null, 'accueil']; }
function tabs(v) { $('nav.tab').innerHTML = TABS.map(([id, l, i]) => `<a href="#${id}" ${(parent[v] || v) === id ? 'aria-current="page"' : ''}>${ic(i)}<span>${l}</span>${id === 'comparer' && state.cmp.length ? `<b>${state.cmp.length}</b>` : id === 'favoris' && state.fav.length ? `<b>${state.fav.length}</b>` : ''}</a>`).join(''); }
function render(keep) {
  const [v, arg, key] = route(), y = scrollY;
  const go = () => { $('main').innerHTML = V_[v](arg); tabs(v); mount(v, arg); document.title = (arg ? arg.name : (CHAP.find(c => c[0] === v) || TABS.find(c => c[0] === v))[1]) + ' · Watch Select'; scrollTo(0, keep ? y : pos[key] && back ? pos[key] : 0); back = false; };
  if (!keep && cur && cur !== key && document.startViewTransition && !calm.matches) { const t = document.startViewTransition(go); [t.ready, t.finished, t.updateCallbackDone].forEach(x => x.catch(() => {})); } else go();
  cur = key;
}
history.scrollRestoration = 'manual';
let back = false; addEventListener('popstate', () => back = true); addEventListener('scroll', () => { if (cur) pos[cur] = scrollY; }, { passive: true });
addEventListener('hashchange', () => { if ($('#dlg').open) $('#dlg').close(); render(); });

function snaps(root = document) { $$('[data-snap]', root).forEach(s => { const id = s.dataset.snap, d = $(`[data-dots="${id}"]`, root), n = s.children.length; if (d) d.innerHTML = '<i></i>'.repeat(n);
  const up = () => { const i = Math.round(s.scrollLeft / s.clientWidth); if (d) [...d.children].forEach((x, j) => x.classList.toggle('on', i === j)); $$(`[data-snap-id="${id}"]`, root).forEach((x, j) => x.setAttribute('aria-pressed', i === j)); if (s.onstep) s.onstep(i, n); }; s.addEventListener('scroll', () => requestAnimationFrame(up), { passive: true }); up(); }); }

/* montage par vue */
function mount(v, arg) {
  snaps();
  if (v === 'montres') shop();
  if (v === 'classement') ranks(true);
  if (v === 'ecrans') loupe();
  if (v === 'poignet') wrist();
  if (v === 'accueil' && !calm.matches && !mount.done) { mount.done = 1; const el = $('[data-count]'), n = +el.dataset.count, t0 = performance.now(); (function f(t) { const k = Math.min(1, Math.max(0, (t - t0) / 700)); el.textContent = Math.round(n * k); if (k < 1) requestAnimationFrame(f); })(t0); }
}
function filtered() { const f = state.f; return CATALOG.filter(w => (f.brand === 'Toutes' || w.brand === f.brand) && w.price <= f.price && w.inch.v >= f.inch - .001 && w.d.v <= f.d && w.w.v <= f.w && scoreWatch(w).axes.recup.n >= f.r && (!f.saph || w.glass.v === 'Saphir') && (!f.maps || w.maps.v > 0) && (!f.music || w.music.v) && (!f.pay || w.pay.v) && (!f.noreg || !majorSportLoss(w))).map(w => ({ w, t: scoreOf(w).t })).sort((a, b) => f.sort === 'price' ? a.w.price - b.w.price : f.sort === 'w' ? a.w.w.v - b.w.w.v : f.sort === 'inch' ? b.w.inch.v - a.w.inch.v : b.t - a.t).map(x => x.w); }
function shop() { const l = filtered(); $('#fcount').textContent = l.length > 1 ? l.length + ' montres' : l.length + ' montre'; const ok = l.filter(w => status(w) === 'ok'), wa = l.filter(w => status(w) !== 'ok');
  $('#shop').innerHTML = l.length ? (ok.length ? `<h2 style="grid-column:1/-1;margin-top:10px">Dans ton budget</h2>${ok.map((w, i) => card(w, !i)).join('')}` : '') + (wa.length ? `<h2 style="grid-column:1/-1;margin-top:26px">Au-dessus de 400 €</h2>${wa.map(w => card(w)).join('')}` : '') : `<div class="empty"><h2>Aucune montre ne passe ces filtres</h2><button class="btn" data-act="freset">Réinitialiser</button></div>`; }
function ranks(first) {
  const p = PROFILES[state.prof], opt = { boost: p && p[2], value: p && p[3], list: state.rall ? CATALOG : eligible() }, r = ranking(state.w, state.look, opt), ol = $('#rk'), old = {};
  $$('li', ol).forEach(li => old[li.dataset.id] = li.offsetTop);
  ol.innerHTML = r.map((x, i) => rankRow(x, i).replace('</li>', `<p class="fbk sm dim">${x.w.force}. ${x.w.faible}. Confiance ${Math.round(x.conf * 100)} %.</p></li>`)).join('');
  if (!first && !calm.matches) $$('li', ol).forEach(li => { const d = old[li.dataset.id] - li.offsetTop; if (d) li.animate([{ transform: `translateY(${d}px)` }, { transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.2,.8,.2,1)' }); });
  $('#pnote').textContent = opt.value ? 'Ce profil ajoute le prix à la note : 30 % du total.' : opt.boost ? 'Ce profil renforce les cartes, le dénivelé et l\'endurance GPS.' : 'La barre de chaque montre montre ce que chaque axe apporte à sa note.';
  const C = ['#5B9DFF', '#F5F5F7', '#50D6A0']; $('#rrad').innerHTML = radar(r.slice(0, 3).map((x, i) => ({ sc: x.sc, color: C[i] }))) + `<p class="row" style="gap:16px">${r.slice(0, 3).map((x, i) => `<span class="tag" style="--c:${C[i]}">${x.w.name}</span>`).join('')}</p>`;
  const o = $('#calc details')?.open, x = r[0], n = normalize(state.w); $('#calc').innerHTML = `<details class="meth" ${o ? 'open' : ''}><summary>Le calcul détaillé de la première, ${x.w.name}</summary>${AX.map(a => `<h3 style="padding:16px 0 8px">${AXES[a].name} : ${fr(x.sc.axes[a].n, 2)} × ${fr(n[a] * 100)} %</h3>${x.sc.axes[a].subs.map(s => `<div class="it"><span>${s.label} <span class="dim sm">(${fr(s.p)})</span></span><b class="num">${s.r ? fr(s.r.n, 1) : 'inconnu'}</b>${s.r && s.r.why ? `<p class="sm dim">${s.r.why}</p>` : ''}</div>`).join('')}`).join('')}</details><p><a href="#methode">Lire la méthode complète</a></p>`;
}
function loupe() { ['ca', 'cb'].forEach((id, i) => { const w = byId(state.lab[i]), c = $('#' + id), n = Math.round(3 / 25.4 * geo(w).ppi), t = document.createElement('canvas'); t.width = t.height = n; const g = t.getContext('2d'); g.fillStyle = w.tech.v === 'MIP' ? '#15191c' : '#000'; g.fillRect(0, 0, n, n); g.fillStyle = w.tech.v === 'MIP' ? '#b9bdb6' : '#F5F5F7'; g.font = `600 ${n * 1.02}px Archivo,sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('8', n / 2, n * .54); const S = 840; c.width = c.height = S; const x = c.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(t, 0, 0, S, S); x.fillStyle = '#0006'; const s = S / n; for (let k = 1; k < n; k++) { x.fillRect(k * s - .8, 0, 1.6, S); x.fillRect(0, k * s - .8, S, 1.6); } }); }

/* poignet */
const fit = r => r < .72 ? ['Discret', 'La montre laisse beaucoup de peau visible.'] : r < .8 ? ['Équilibré', 'Les proportions sont justes.'] : r < .88 ? ['Imposant', 'Présence marquée, manche ajustée difficile.'] : ['Très imposant', 'Le boîtier occupe presque tout le poignet.'];
function wrist() { const s = state.wrist, w = byId(s.id), d = w ? w.d.v : s.d, W = s.l, base = w || { ...byId('races'), name: 'Montre générique', d: { v: d }, inch: { v: d * .74 / 25.4 } }, f = fit(d / W);
  $('#wrist').innerHTML = `<svg viewBox="-60 -52 120 104" role="img" aria-label="Schéma d'une montre de ${fr(d, 1)} mm sur un poignet de ${W} mm"><defs><linearGradient id="sk" x1="0" x2="1"><stop stop-color="#5a4a40"/><stop offset=".25" stop-color="#a98c79"/><stop offset=".6" stop-color="#b99a86"/><stop offset="1" stop-color="#4b3d35"/></linearGradient><clipPath id="wc"><rect x="${-W / 2}" y="-60" width="${W}" height="120"/></clipPath></defs><path d="M${-W / 2 - 3} -56C${-W / 2} -20 ${-W / 2} 10 ${-W / 2 - 5} 56H${W / 2 + 5}C${W / 2} 10 ${W / 2} -20 ${W / 2 + 3} -56Z" fill="url(#sk)"/>${faceG(base, { cote: false })}<g stroke="#F5F5F7" stroke-width=".3"><path d="M${-W / 2} 44H${W / 2}M${-W / 2} 42.500v3M${W / 2} 42.500v3"/></g><text x="0" y="50" text-anchor="middle" fill="#F5F5F7" font-size="4" paint-order="stroke" stroke="#0008" stroke-width="1">${W} mm</text></svg>`;
  $('#wv').innerHTML = `<p class="verd">${f[0]}</p><p class="dim">${fr(d, 1)} mm pour ${W} mm de large, soit ${fr(d / W * 100)} %. ${f[1]}</p>`;
  $('#sizes').innerHTML = [42, 44, 45, 46, 47, 49].map(x => { const q = fit(x / W)[0]; return `<button data-act="wsize" data-d="${x}"><b class="num">${x} mm</b>${bar(x / W * 10, { 'Discret': '#8a8d95', 'Équilibré': 'var(--green)', 'Imposant': 'var(--orange)', 'Très imposant': 'var(--red)' }[q])}<span class="sm">${q}</span></button>`; }).join(''); }
const overlay = w => frontOf(w) ? img(frontOf(w)) : face(w, { cote: false });
let purl; function photo(file) { if (!file) return; if (!file.type.startsWith('image/')) return toast('Choisis une image'); if (purl) URL.revokeObjectURL(purl); purl = URL.createObjectURL(file); const w = byId(state.wrist.id) || byId('venu4');
  $('#pstage').innerHTML = `<div style="display:grid;gap:14px"><div class="stage" id="stage"><img alt="Ton poignet" src="${purl}"><div class="ov" id="ov">${overlay(w)}</div></div><label class="r"><span>Montre</span><select id="p-w">${CATALOG.map(x => `<option value="${x.id}" ${x === w ? 'selected' : ''}>${x.name}</option>`).join('')}</select></label>${range('p-s', 'Taille', 200, 60, 520, 2, 'à ajuster')}${range('p-r', 'Rotation', 0, -90, 90, 1, '0°')}<p class="sm dim">Fais glisser la montre. L'échelle est manuelle : cale-toi sur un objet connu, comme une carte bancaire de 85,6 mm.</p><button class="btn ghost s" data-act="pclear">Effacer la photo</button></div>`;
  const im = $('#stage img'); im.onerror = () => { $('#pstage').innerHTML = ''; toast('Format de photo non lisible'); };
  const st = photo.s = { x: 60, y: 60, s: 200, r: 0 }, ov = $('#ov'), put = photo.put = () => { ov.style.width = st.s + 'px'; ov.style.transform = `translate(${st.x}px,${st.y}px) rotate(${st.r}deg)`; }; im.onload = () => { st.x = (im.clientWidth - 200) / 2; st.y = (im.clientHeight - 257) / 2; put(); };
  let o; $('#stage').onpointerdown = e => { o = [e.clientX - st.x, e.clientY - st.y]; e.currentTarget.setPointerCapture(e.pointerId); }; $('#stage').onpointermove = e => { if (o) { st.x = e.clientX - o[0]; st.y = e.clientY - o[1]; put(); } }; $('#stage').onpointerup = $('#stage').onpointercancel = () => o = null; }

/* présentation plein écran */
function present() {
  const pic = (w, o) => `${photosOf(w).length ? '' : '<span class="cap">Schéma à l\'échelle</span>'}<div class="pic">${visual(w, o)}</div>`, top = ranking(state.w, state.look, { list: eligible() }).slice(0, 5), star = { Garmin: 'venu4', Suunto: 'race2', COROS: 'pace4pro', Polar: 'grit' };
  const S = [`${pic(REF)}<div class="body"><h2>Tu pars d'ici.</h2><p>Forerunner 255. Excellente pour courir, moins à l'aise avec une chemise.</p></div>`,
    ...Object.entries(BRANDS).map(([n, b]) => [`${pic(byId(star[n]), { cote: false })}<div class="body"><h1>${n}</h1><p class="verd">${b.word}</p><p class="dim">${b.ideal}</p></div>`, b.color]),
    ...top.map((r, i) => `${pic(r.w)}<div class="body"><span class="dim">${i ? `${i + 1}e sous 400 €` : 'En tête sous 400 €'}</span><h2>${r.w.name}</h2><p>${r.w.verdict}</p><div class="row sp"><b class="num" style="font-size:22px">${euro(r.w.price)}</b><span class="sc num">${fr(r.t, 1)}<small> / 10</small></span></div><a class="btn ghost s" href="#m-${r.w.id}" style="justify-self:start">Voir la fiche</a></div>`),
    ...awards().slice(1).map(a => `${pic(a.w)}<div class="body"><span class="dim">${a.t}</span><h2>${a.w.name}</h2><ul class="pm">${a.w.pros.map(x => `<li><span>${x}</span></li>`).join('')}</ul></div>`),
    `${pic(byId('venu4'), { on: true })}<div class="body"><h2>Mon choix : la Venu 4.</h2><p>En 45 mm si l'offre à 369,99 € se confirme. Sinon, la Suunto Run 2 est la meilleure alternative pour le trail.</p><a class="btn" href="#verdict">Lire le verdict</a></div>`];
  const d = $('#dlg'); d.className = 'pres'; d.innerHTML = `<button class="icb cl" data-act="close" aria-label="Fermer">${ic('x')}</button><div class="snap" data-snap="p" tabindex="0">${S.map(s => Array.isArray(s) ? `<section class="slide" style="--b:${s[1]}">${s[0]}</section>` : `<section class="slide">${s}</section>`).join('')}</div><div class="pbar"><button class="icb" data-act="pstep" data-n="-1" aria-label="Précédent">${ic('prev')}</button>${bar(0)}<button class="icb" data-act="pstep" data-n="1" aria-label="Suivant">${ic('next')}</button></div>`;
  d.showModal(); document.documentElement.requestFullscreen?.().catch(() => {}); const s = $('.snap', d); s.onstep = (i, n) => { $('.pbar i', d).style.width = (i + 1) / n * 100 + '%'; }; snaps(d);
}
const step = n => { const s = $('#dlg .snap'); if (s) s.scrollTo({ left: (Math.round(s.scrollLeft / s.clientWidth) + n) * s.clientWidth, behavior: calm.matches ? 'auto' : 'smooth' }); };

/* actions */
const toggle = (a, id) => a.includes(id) ? a.splice(a.indexOf(id), 1) : a.push(id);
const syncBtn = id => { $$(`[data-act=fav][data-id="${id}"]`).forEach(b => b.outerHTML = favB(byId(id))); $$(`[data-act=cmp][data-id="${id}"]`).forEach(b => b.outerHTML = cmpB(byId(id))); tabs(route()[0]); save(); };
const ACT = {
  fav(b) { toggle(state.fav, b.dataset.id); const on = state.fav.includes(b.dataset.id); syncBtn(b.dataset.id); toast(on ? 'Ajoutée aux favoris' : 'Retirée des favoris'); if (route()[0] === 'favoris') render(true); },
  cmp(b) { const id = b.dataset.id; if (!state.cmp.includes(id) && state.cmp.length >= 4) return toast('Quatre montres au maximum'); toggle(state.cmp, id); syncBtn(id); toast(state.cmp.includes(id) ? 'Ajoutée au comparateur' : 'Retirée du comparateur'); },
  present, close() { $('#dlg').close(); }, pstep(b) { step(+b.dataset.n); },
  zoom(b) { const d = $('#dlg'); d.className = ''; d.innerHTML = `<button class="icb cl" data-act="close" aria-label="Fermer">${ic('x')}</button><div class="zoom" data-act="zoomin"><div>${b.innerHTML}</div></div>`; d.showModal(); toast('Touche pour agrandir'); },
  zoomin(b) { b.classList.toggle('z'); if (b.classList.contains('z')) setTimeout(() => b.scrollTo((b.scrollWidth - b.clientWidth) / 2, (b.scrollHeight - b.clientHeight) / 2), 320); },
  goto(b) { const s = $(`[data-snap="${b.dataset.snapId}"]`); s.scrollTo({ left: b.dataset.i * s.clientWidth, behavior: calm.matches ? 'auto' : 'smooth' }); },
  brand(b) { state.f = { ...FD, brand: b.dataset.b }; location.hash = 'montres'; }, fbrand(b) { state.f.brand = b.dataset.b; $$('[data-act=fbrand]').forEach(x => x.setAttribute('aria-pressed', x === b)); shop(); },
  fbool(b) { const k = b.dataset.k; state.f[k] = !state.f[k]; b.setAttribute('aria-pressed', state.f[k]); shop(); }, freset() { state.f = { ...FD }; render(true); },
  crm(b) { toggle(state.cmp, b.dataset.id); save(); render(true); }, cref() { if (!state.cmp.includes('fr255') && state.cmp.length >= 4) return toast('Quatre montres au maximum'); if (state.cmp.includes('fr255')) toggle(state.cmp, 'fr255'); else state.cmp.unshift('fr255'); save(); render(true); },
  cmode(b) { state.mode = b.dataset.k; render(true); }, cnosec() { state.nosec = !state.nosec; render(true); }, why(b) { const p = b.nextElementSibling; p.hidden = !p.hidden; b.setAttribute('aria-expanded', !p.hidden); },
  vsref(b, e) { e.preventDefault(); state.cmp = ['fr255', b.dataset.id]; save(); location.hash = 'comparer'; }, duo(b) { state.cmp = [b.dataset.a, b.dataset.b]; save(); location.hash = 'comparer'; }, cfav() { state.cmp = state.fav.slice(0, 4); save(); location.hash = 'comparer'; },
  lab(b) { state.lab = ['fr255', b.dataset.id]; }, sall(b) { state.sall = !!b.dataset.v; render(true); }, noreg2() { state.f.noreg2 = !state.f.noreg2; render(true); }, rall(b) { state.rall = !!b.dataset.v; $$('[data-act=rall]').forEach(x => x.setAttribute('aria-pressed', x === b)); ranks(); },
  tprof(b) { state.tp = b.dataset.k; render(true); }, tcmp() { state.cmp = ['fr255', ...TRIO]; save(); location.hash = 'comparer'; },
  prof(b) { state.prof = b.dataset.k; state.w = { ...PROFILES[state.prof][1] }; $$('[data-act=prof]').forEach(x => x.setAttribute('aria-pressed', x === b)); sliders(); ranks(); save(); },
  wsize(b) { state.wrist.d = +b.dataset.d; state.wrist.id = ''; $('#w-w').value = ''; setR('w-d', state.wrist.d, fr(state.wrist.d, 1) + ' mm'); wrist(); save(); }, pclear() { if (purl) URL.revokeObjectURL(purl); purl = null; $('#pstage').innerHTML = ''; $('#pfile').value = ''; },
  wipe() { try { localStorage.removeItem('watch-select'); } catch {} Object.assign(state, { fav: [], cmp: ['fr255', 'venu4'], look: {}, w: { ...DEFAULT_W }, prof: 'moi', wrist: { t: 170, l: 58, d: 45, id: '' } }); render(true); toast('Réglages effacés'); }
};
const paint = el => el.style.setProperty('--p', (el.value - el.min) / (el.max - el.min) * 100 + '%');
const setR = (id, v, t) => { const el = $('#' + id); if (!el) return; el.value = v; paint(el); $(`[data-out="${id}"]`).textContent = t; };
const sliders = () => AX.forEach(a => setR('s-' + a, state.w[a], state.w[a] + ' %'));
document.addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (b && ACT[b.dataset.act]) ACT[b.dataset.act](b, e); });
document.addEventListener('input', e => { const t = e.target, id = t.id, v = +t.value; if (t.type !== 'range') return; paint(t); const out = x => { const o = $(`[data-out="${id}"]`); if (o) o.textContent = x; };
  if (id.startsWith('s-')) { state.w = rebalance(state.w, id.slice(2), v); state.prof = ''; $$('[data-act=prof]').forEach(x => x.setAttribute('aria-pressed', false)); sliders(); ranks(); save(); }
  else if (id.startsWith('look-')) { state.look[id.slice(5)] = v; out(fr(v, 1)); save(); const w = byId(id.slice(5)), { s, t: tot } = scoreOf(w); const sc = $('.sec .sc'); sc.firstChild.textContent = fr(tot, 1); $$('.four b').forEach((b, i) => b.textContent = fr(s.axes[AX[i]].n, 1)); $$('.four .bar i').forEach((b, i) => b.style.width = s.axes[AX[i]].n * 10 + '%'); }
  else if (id.startsWith('f-')) { const k = id.slice(2); state.f[k] = v; out({ price: euro, inch: x => fr(x, 2) + ' po', d: x => fr(x, 1) + ' mm', w: x => x + ' g', r: x => fr(x, 1) }[k](v)); shop(); }
  else if (id === 'bax' || id === 'bpx') $(id === 'bax' ? '#ba' : '#bp').style.setProperty('--x', v + '%');
  else if (id.startsWith('w-')) { const k = id.slice(2); state.wrist[k] = v; if (k === 't') { state.wrist.l = Math.round(v * .34); setR('w-l', state.wrist.l, state.wrist.l + ' mm'); } if (k === 'd') { state.wrist.id = ''; $('#w-w').value = ''; } out((k === 'd' ? fr(v, 1) : v) + ' mm'); wrist(); save(); }
  else if (id === 'p-s') { photo.s.s = v; photo.put(); } else if (id === 'p-r') { photo.s.r = v; out(v + '°'); photo.put(); } });
document.addEventListener('change', e => { const t = e.target; if (t.dataset.slot) { state.cmp[t.dataset.slot] = t.value; save(); render(true); } else if (t.id === 'cadd' && t.value) { state.cmp.push(t.value); save(); render(true); } else if (/^lab[01]$/.test(t.id)) { state.lab[t.id[3]] = t.value; render(true); } else if (t.id === 'f-sort') { state.f.sort = t.value; shop(); } else if (t.id === 'w-w') { state.wrist.id = t.value; if (t.value) { state.wrist.d = byId(t.value).d.v; setR('w-d', state.wrist.d, fr(state.wrist.d, 1) + ' mm'); } wrist(); save(); } else if (t.id === 'pfile') photo(t.files[0]); else if (t.id === 'p-w') $('#ov').innerHTML = face(byId(t.value), { cote: false }); });
document.addEventListener('toggle', e => { const t = e.target; if (t.id === 'fpanel') state.fopen = t.open; if (t.dataset && t.dataset.g) { state.closed = state.closed.filter(g => g !== t.dataset.g); if (!t.open) state.closed.push(t.dataset.g); } }, true);
document.addEventListener('keydown', e => { if ($('#dlg.pres')?.open) { if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1); } });
$('#dlg').addEventListener('close', () => { $('#dlg').innerHTML = ''; if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); });
render(); document.fonts?.ready.then(() => { if (route()[0] === 'ecrans') loupe(); });
