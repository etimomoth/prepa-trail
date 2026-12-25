// Calculs et cohérence des données : node tests/unit.mjs
import fs from 'node:fs'; import assert from 'node:assert/strict';
const d = new URL('../src/', import.meta.url), code = ['sources', 'data', 'scoring', 'content'].map(f => fs.readFileSync(new URL(f + '.js', d), 'utf8')).join('\n');
const M = new Function(code + ';return {SRC,WATCHES,CATALOG,REF,AXES,AX,ATTRS,DEFAULT_W,PROFILES,rebalance,normalize,scoreWatch,total,ranking,upgrade,diff,geo,DUELS,SCEN,OUT,MORE,status,byId}')();
let n = 0; const t = (name, f) => { f(); n++; console.log('ok', name); };
t('sources existantes et URL https', () => { for (const w of M.WATCHES) { const ids = [...Object.values(w).filter(v => v && v.s).flatMap(v => v.s), ...Object.values(w.n).flatMap(e => e.s || []), ...w.offers.map(o => o[4]), ...(M.MORE[w.id] || [])]; ids.forEach(i => assert(M.SRC[i], w.id + ' ' + i)); } Object.values(M.SRC).forEach(s => assert(s.u.startsWith('https://'))); });
t('O et T ont une source, V et U n\'en ont pas', () => M.WATCHES.forEach(w => Object.entries(w).forEach(([k, v]) => { if (v && v.c) assert.equal(['O', 'T'].includes(v.c), v.s.length > 0, w.id + '.' + k); })));
t('poids des sous-critères = 100', () => M.AX.forEach(a => assert.equal(M.AXES[a].subs.reduce((s, x) => s + x[2], 0), 100)));
t('poids des axes = 100', () => Object.values(M.PROFILES).forEach(p => assert.equal(M.AX.reduce((s, a) => s + p[1][a], 0), 100)));
t('normalisation : somme 100 sur 4000 déplacements', () => { let W = { ...M.DEFAULT_W }; for (let i = 0; i < 4000; i++) { W = M.rebalance(W, M.AX[i % 4], (i * 37) % 101); assert.equal(M.AX.reduce((s, a) => s + W[a], 0), 100); M.AX.forEach(a => assert(W[a] >= 0 && W[a] <= 100)); } });
t('notes entre 0 et 10', () => M.WATCHES.forEach(w => { const s = M.scoreWatch(w); M.AX.forEach(a => assert(s.axes[a].n >= 0 && s.axes[a].n <= 10 && s.conf[a] <= 1)); }));
t('inconnu ≠ zéro, mais baisse la confiance', () => { const w = M.byId('race'), x = { ...w, n: { ...w.n, hr: { v: null, c: 'U', s: [] } } }, a = M.scoreWatch(w), b = M.scoreWatch(x); assert(b.axes.sport.n > a.axes.sport.n); assert(b.conf.sport < a.conf.sport); });
t('géométrie : 1,4 po = 35,56 mm', () => assert(Math.abs(M.geo(M.byId('fr965')).diam - 35.56) < .01));
t('la référence ne diffère pas d\'elle-même', () => M.ATTRS.forEach(a => assert(['eq', 'na', 'neutral'].includes(M.diff(a, M.REF)))));
t('statut budgétaire', () => M.CATALOG.forEach(w => assert.equal(M.status(w), w.price <= 400 ? 'ok' : w.watch ? 'watch' : 'out')));
t('duels et hors budget valides', () => { M.DUELS.forEach(x => assert(M.byId(x[0]) && M.byId(x[1]))); M.OUT.forEach(o => assert(M.SRC[o[4]])); });
t('finale : la Pace 4 Pro devance la 965 et la Race 2', () => { const r = M.ranking(M.DEFAULT_W, {}, { list: ['race2', 'pace4pro', 'fr965'].map(M.byId) }); assert.deepEqual(r.map(x => x.w.id), ['pace4pro', 'fr965', 'race2']); });
t('recommandation cohérente avec le calcul', () => { const r = M.ranking(M.DEFAULT_W); assert.equal(r[0].w.id, 'pace4pro'); assert.equal(r.filter(x => M.status(x.w) === 'ok')[0].w.id, 'venu4s'); const v = r.find(x => x.w.id === 'venu4').t; assert(r.filter(x => M.status(x.w) === 'ok').every(x => x.t < v)); });
console.log(n + ' tests unitaires réussis');
