/* CALCULS — notation transparente et reproductible */
const BUDGET = 400;
const byId = id => WATCHES.find(w => w.id === id);
const REF = byId('fr255');
const CATALOG = WATCHES.filter(w => !w.ref);
const status = w => w.ref ? 'ref' : w.price <= BUDGET ? 'ok' : w.watch ? 'watch' : 'out';

const lin = (x, a, b) => Math.max(0, Math.min(10, (x - a) / (b - a) * 10));
const val = f => f ? f.v : null;
const CONF = { O: 1, T: .9, S: .7, V: .45, U: 0 };
const minConf = (...f) => f.map(x => x.c).sort((a, b) => CONF[a] - CONF[b])[0];

/* grandeurs dérivées */
const geo = w => {
  const D = w.inch.v * 25.4;
  return { diam: D, area: Math.PI * D * D / 4, px: Math.round(Math.PI / 4 * w.res.v ** 2), ppi: w.res.v / w.inch.v,
    ratio: D / w.d.v, border: (w.d.v - D) / 2 };
};
const BEZ = { 'Titane': 10, 'Acier': 8.5, 'Aluminium': 6.5, 'Polymère': 3 };
const GLA = { 'Saphir': 10, 'Gorilla Glass DX': 6.5, 'Gorilla Glass 3': 6, 'Gorilla Glass': 6, 'Verre minéral': 5, 'Verre renforcé': 5 };

const one = (f, fn) => w => f(w).v == null ? null : { n: fn(f(w).v, w), c: f(w).c, s: f(w).s };
const note = k => w => { const e = w.n[k]; return e.v == null ? null : { n: e.v, c: e.c, s: e.s, why: e.why }; };
/* moyenne pondérée des composantes connues d'un sous-critère */
const mix = (...parts) => w => {
  const k = parts.map(([p, f, fn]) => [p, f(w), fn]).filter(x => x[1].v != null);
  if (!k.length) return null;
  const tot = k.reduce((a, x) => a + x[0], 0);
  return { n: k.reduce((a, x) => a + x[0] * x[2](x[1].v), 0) / tot, c: minConf(...k.map(x => x[1])), s: [...new Set(k.flatMap(x => x[1].s))] };
};
const yes = v => v ? 10 : 0;

const AXES = {
  ecran: { name: 'Écran et élégance', short: 'Élégance', w: 40, subs: [
    ['look', 'Élégance avec une chemise', 26, "Appréciation personnelle à partir des matériaux, des dimensions et des tests. Subjective, tu peux la modifier.", note('look')],
    ['mat', 'Matériaux', 18, "Lunette (60 %) et verre (40 %). Titane et saphir valent 10, acier 8,5, aluminium 6,5, polymère 3.", mix([.6, w => w.bezel, v => BEZ[v]], [.4, w => w.glass, v => GLA[v]])],
    ['taille', "Taille de l'écran", 14, "De 0 à 1,1 pouce jusqu'à 10 à 1,5 pouce.", one(w => w.inch, v => lin(v, 1.1, 1.5))],
    ['nits', 'Luminosité annoncée', 14, "Échelle logarithmique de 500 à 3 500 nits, comme la perception de l'œil. Valeurs annoncées, pas mesurées.", one(w => w.nits, v => lin(Math.log2(v), Math.log2(500), Math.log2(3500)))],
    ['fin', 'Finesse et poids', 14, "Épaisseur (60 %) de 14 à 11 mm, poids (40 %) de 75 à 40 g.", mix([.6, w => w.t, v => lin(v, 14, 11)], [.4, w => w.w, v => lin(v, 75, 40)])],
    ['net', 'Netteté', 8, "Densité de 180 à 360 pixels par pouce.", w => ({ n: lin(geo(w).ppi, 180, 360), c: w.res.c, s: w.res.s })],
    ['ratio', 'Part du boîtier occupée', 6, "Diamètre de l'écran rapporté au boîtier, de 68 à 82 %.", w => ({ n: lin(geo(w).ratio, .68, .82), c: w.d.c, s: w.d.s })]] },
  sport: { name: 'Sport', short: 'Sport', w: 30, subs: [
    ['train', "Outils d'entraînement", 20, "Charge, statut, plans, prédictions, conseils. À fonctions équivalentes, note équivalente, quel que soit le nom commercial.", note('train')],
    ['gps', 'Précision GPS', 18, "Synthèse des tests indépendants cités.", note('gps')],
    ['hr', 'Précision cardio', 18, "Synthèse des comparaisons avec une ceinture. Fractionné et endurance.", note('hr')],
    ['nav', 'Cartes et ascensions', 16, "Cartes (75 %) : 10 si l'itinéraire se recalcule au poignet, 7 pour une carte à suivre, 2 pour une simple trace. Ascensions (25 %).", mix([.75, w => w.maps, v => [2, 7, 10][v]], [.25, w => w.climb, yes])],
    ['multi', 'Padel, triathlon, puissance', 12, "Moyenne des profils et fonctions présents.", mix([1, w => w.padel, yes], [1, w => w.tri, yes], [1, w => w.power, yes])],
    ['autog', 'Endurance GPS précise', 10, "Double fréquence, de 8 à 40 heures.", w => w.multi.v ? one(x => x.dual, v => lin(v, 8, 40))(w) : { n: 0, c: w.multi.c, s: w.multi.s }],
    ['baro', 'Altimètre barométrique', 6, "Présent ou absent.", one(w => w.baro, yes)]] },
  jour: { name: 'Vie quotidienne', short: 'Quotidien', w: 20, subs: [
    ['pay', 'Paiement sans contact', 20, "Présent ou absent. Garmin Pay dépend de ta banque.", one(w => w.pay, yes)],
    ['days', 'Autonomie courante', 18, "De 5 à 22 jours annoncés.", one(w => w.days, v => lin(v, 5, 22))],
    ['aod', 'Autonomie écran toujours allumé', 14, "De 2 à 8 jours.", one(w => w.aod, v => lin(v, 2, 8))],
    ['music', 'Musique sans téléphone', 14, "Spotify hors ligne 10, fichiers MP3 6, rien 0.", w => w.music.v == null ? null : ({ n: w.music.v ? (w.spotify.v ? 10 : 6) : 0, c: minConf(w.music, w.spotify), s: w.music.s })],
    ['call', 'Appels au poignet', 14, "Haut-parleur et micro, téléphone à proximité.", one(w => w.call, yes)],
    ['app', 'Application et écosystème', 14, "Appréciation personnelle.", note('app')],
    ['torch', 'Lampe physique', 6, "Présente ou absente.", one(w => w.torch, yes)]] },
  recup: { name: 'Récupération', short: 'Récupération', w: 10, subs: [
    ['sleep', 'Sommeil et conseils', 45, "Richesse et clarté du suivi. Aucun de ces indicateurs n'est un diagnostic.", note('sleep')],
    ['ready', 'Score de préparation', 20, "Training Readiness ou équivalent.", one(w => w.ready, yes)],
    ['temp', 'Température cutanée', 13, "Présente ou absente.", one(w => w.temp, yes)],
    ['ecg', 'ECG', 12, "Fonction utilisable en France.", one(w => w.ecg, yes)],
    ['hrv', 'VFC nocturne', 10, "Présente ou absente.", one(w => w.hrv, yes)]] }
};
const AX = Object.keys(AXES);
const DEFAULT_W = { ecran: 40, sport: 30, jour: 20, recup: 10 };
const PROFILES = {
  moi: ['Mon profil', DEFAULT_W], eleg: ['Élégance maximale', { ecran: 70, sport: 10, jour: 15, recup: 5 }],
  run: ['Running et performance', { ecran: 15, sport: 60, jour: 10, recup: 15 }], trail: ['Trail et aventure', { ecran: 15, sport: 65, jour: 10, recup: 10 }, { nav: 2.5, autog: 2.5, baro: 1.5 }],
  sante: ['Santé et récupération', { ecran: 15, sport: 15, jour: 20, recup: 50 }], poly: ['Polyvalence', { ecran: 25, sport: 25, jour: 25, recup: 25 }],
  prix: ['Meilleur rapport qualité-prix', DEFAULT_W, null, true]
};

/* userLook : notes esthétiques modifiées par l'utilisateur ; boost : multiplicateurs de sous-critères */
function scoreWatch(w, userLook = {}, boost = null) {
  const out = { axes: {}, conf: {} };
  for (const a of AX) {
    let sum = 0, known = 0, all = 0, cf = 0; const subs = [];
    for (const [id, label, p0, def, fn] of AXES[a].subs) {
      const p = p0 * (boost && boost[id] || 1); all += p;
      let r = fn(w);
      if (id === 'look' && userLook[w.id] != null) r = { n: +userLook[w.id], c: 'S', s: [], why: 'Ta note.' };
      if (r) { sum += r.n * p; known += p; cf += p * CONF[r.c]; }
      subs.push({ id, label, p, def, r });
    }
    out.axes[a] = { n: sum / known, subs, known: known / all };
    out.conf[a] = cf / all;
  }
  return out;
}
const normalize = W => { const t = AX.reduce((a, k) => a + W[k], 0) || 1; return Object.fromEntries(AX.map(k => [k, W[k] / t])); };
const total = (sc, W) => { const n = normalize(W); return AX.reduce((a, k) => a + sc.axes[k].n * n[k], 0); };
const totalConf = (sc, W) => { const n = normalize(W); return AX.reduce((a, k) => a + sc.conf[k] * n[k], 0); };
/* rapport qualité-prix : 70 % note, 30 % prix (0 à 500 €, 10 à 250 €) */
const valueScore = (t, w) => .7 * t + .3 * lin(w.price, 500, 250);
/* répartit la somme sur 100 quand un curseur bouge */
function rebalance(W, key, v) {
  v = Math.max(0, Math.min(100, Math.round(v)));
  const others = AX.filter(k => k !== key), rest = 100 - v, sum = others.reduce((a, k) => a + W[k], 0), out = { [key]: v };
  let acc = 0;
  others.forEach((k, i) => { const x = i === others.length - 1 ? rest - acc : Math.min(rest - acc, Math.round(sum ? W[k] / sum * rest : rest / 3)); out[k] = x; acc += x; });
  return out;
}

/* COMPARAISON — better : 1 plus haut = mieux, -1 plus bas = mieux, 0 neutre. tol : écart jugé équivalent. */
const fr = (n, d = 0) => n == null ? null : n.toLocaleString('fr-FR', { minimumFractionDigits: d, maximumFractionDigits: d });
const oui = v => v ? 'Oui' : 'Non';
const A = (id, g, label, why, get, fmt, better, tol, o = {}) => ({ id, g, label, why, get, fmt, better, tol, ...o });
const f = k => w => w[k];
const der = (k, src) => w => ({ v: geo(w)[k], c: w[src].c, s: w[src].s });
const ATTRS = [
  A('d', 'Design', 'Diamètre', "Plus grand ne veut pas dire mieux : tout dépend de ton poignet.", f('d'), v => fr(v, 1) + ' mm', 0, 1),
  A('t', 'Design', 'Épaisseur', "Sous 12 mm, la montre passe facilement sous une manche.", f('t'), v => fr(v, 1) + ' mm', -1, .3),
  A('w', 'Design', 'Poids avec bracelet', "Au-delà de 60 g, on la sent la nuit et en fractionné.", f('w'), v => fr(v) + ' g', -1, 3),
  A('bezel', 'Matériaux', 'Lunette', "L'anneau autour de l'écran. C'est lui qui donne l'allure.", f('bezel'), v => v, 1, 1, { num: v => BEZ[v] }),
  A('glass', 'Matériaux', 'Verre', "Le saphir résiste le mieux aux rayures.", f('glass'), v => v, 1, 1, { num: v => GLA[v] }),
  A('tech', 'Écran', 'Technologie', "Le MIP est lisible au soleil et toujours allumé. L'AMOLED est contrasté et net.", f('tech'), v => v, 1, 0, { num: v => v === 'AMOLED' ? 1 : 0 }),
  A('inch', 'Écran', 'Diamètre', "Diamètre de la dalle.", f('inch'), v => fr(v, 2) + ' po', 1, .03),
  A('area', 'Écran', "Surface d'affichage", "Calculée à partir du diamètre.", der('area', 'inch'), v => fr(v) + ' mm²', 1, 40, { sec: 1 }),
  A('ppi', 'Écran', 'Densité', "Au-dessus de 300 pixels par pouce, l'œil ne voit plus les points.", der('ppi', 'res'), v => fr(v) + ' ppp', 1, 15),
  A('nits', 'Écran', 'Luminosité annoncée', "Pic annoncé, atteint brièvement en plein soleil.", f('nits'), v => fr(v) + ' nits', 1, 200),
  A('border', 'Écran', 'Bordure totale', "Du bord de la dalle au bord du boîtier. Calcul.", der('border', 'd'), v => fr(v, 1) + ' mm', -1, .4, { sec: 1 }),
  A('gps', 'GPS', 'Précision, note des tests', "Notre synthèse des tests indépendants, sur 10.", w => w.n.gps, v => fr(v, 1), 1, .6, { sport: 1 }),
  A('multi', 'GPS', 'Double fréquence', "Meilleures traces en ville et en forêt.", f('multi'), oui, 1, 0, { sport: 1, major: 1 }),
  A('hr', 'Cardio', 'Précision, note des tests', "Synthèse des comparaisons avec une ceinture.", w => w.n.hr, v => fr(v, 1), 1, .6, { sport: 1, major: 1 }),
  A('train', 'Running', "Outils d'entraînement", "Charge, statut, conseils et prédictions, sur 10.", w => w.n.train, v => fr(v, 1), 1, .6, { sport: 1 }),
  A('power', 'Running', 'Puissance de course', "Utile en côte, où l'allure trompe.", f('power'), oui, 1, 0, { sport: 1 }),
  A('plans', 'Running', 'Plans adaptatifs', "Le programme s'ajuste à ta forme.", f('plans'), oui, 1, 0, { sport: 1 }),
  A('climb', 'Trail', 'Gestion des ascensions', "Distance et dénivelé restants dans la montée.", f('climb'), oui, 1, 0, { sport: 1 }),
  A('baro', 'Trail', 'Altimètre barométrique', "Indispensable pour un dénivelé juste.", f('baro'), oui, 1, 0, { sport: 1 }),
  A('maps', 'Cartographie', 'Cartes hors ligne', "Une trace est une ligne. Une carte montre les chemins autour.", f('maps'), v => ['Trace seule', 'Carte à suivre', 'Carte avec recalcul'][v], 1, 0, { sport: 1 }),
  A('tri', 'Multisport', 'Triathlon', "Enchaînement des trois sports.", f('tri'), oui, 1, 0, { sport: 1, sec: 1 }),
  A('padel', 'Multisport', 'Profil padel', "Un profil dédié classe tes parties au bon endroit.", f('padel'), oui, 1, 0, { sport: 1 }),
  A('muscu', 'Musculation', 'Profil musculation', "Présent partout. Le cardio au poignet reste peu fiable poings serrés.", () => V(1), oui, 1, 0, { sec: 1 }),
  A('ecg', 'Santé', 'ECG', "Repère une fibrillation atriale. Ne remplace pas un médecin.", f('ecg'), oui, 1, 0),
  A('temp', 'Santé', 'Température cutanée', "Tendance nocturne, pas une température corporelle.", f('temp'), oui, 1, 0, { sec: 1 }),
  A('sleep', 'Récupération', 'Sommeil et conseils', "Notre synthèse, sur 10.", w => w.n.sleep, v => fr(v, 1), 1, .6),
  A('ready', 'Récupération', 'Score de préparation', "Résume sommeil, VFC et charge en un conseil du jour.", f('ready'), oui, 1, 0),
  A('hrv', 'Récupération', 'VFC nocturne', "Variabilité cardiaque : utile en tendance sur plusieurs semaines.", f('hrv'), oui, 1, 0),
  A('pay', 'Vie quotidienne', 'Paiement sans contact', "Garmin Pay, selon ta banque.", f('pay'), oui, 1, 0),
  A('call', 'Vie quotidienne', 'Appels au poignet', "Avec ton iPhone à proximité.", f('call'), oui, 1, 0),
  A('music', 'Vie quotidienne', 'Musique embarquée', "Pour courir sans téléphone.", w => w.music.v && w.spotify.v ? { v: 2, c: minConf(w.music, w.spotify), s: w.music.s } : w.music, v => ['Non', 'Fichiers MP3', 'Spotify et MP3'][v], 1, 0),
  A('torch', 'Vie quotidienne', 'Lampe physique', "Une vraie LED, pas l'écran en blanc.", f('torch'), oui, 1, 0),
  A('touch', 'Vie quotidienne', 'Écran tactile', "Ta 255 se pilote uniquement aux boutons.", f('touch'), oui, 1, 0, { sec: 1 }),
  A('days', 'Autonomie', 'Usage courant', "Annoncé, écran éteint hors consultation.", f('days'), v => fr(v, v % 1 ? 1 : 0) + ' j', 1, 1.5),
  A('aod', 'Autonomie', 'Écran toujours allumé', "Le MIP de ta 255 est toujours allumé par nature.", f('aod'), v => fr(v, v % 1 ? 1 : 0) + ' j', 1, 1),
  A('dual', 'Autonomie', 'GPS double fréquence', "Précision maximale.", w => w.multi.v === 0 ? { v: 0, c: w.multi.c, s: w.multi.s } : w.dual, v => v ? fr(v) + ' h' : 'Absent', 1, 2, { sport: 1 }),
  A('price', 'Prix', 'Prix retenu', "Neuf, au relevé cité dans la fiche.", w => ({ v: w.price, c: w.price ? 'T' : 'U', s: w.offers.length ? [w.offers[0][4]] : [] }), v => fr(v, v % 1 ? 2 : 0) + ' €', 0, 0)
];
/* up amélioration · eq équivalent · mid compromis · down régression · na inconnu · neutral sans jugement */
function diff(at, w, ref = REF) {
  const a = at.get(w), b = at.get(ref);
  if (a.v == null || b.v == null) return 'na';
  if (!at.better) return 'neutral';
  const n = at.num || (x => x), x = n(a.v), y = n(b.v), dlt = (x - y) * at.better;
  if (Math.abs(x - y) <= at.tol) return 'eq';
  if (dlt > 0) return 'up';
  /* compromis : perte mesurable limitée à un tiers de la valeur de départ */
  return y && Math.abs(x - y) / Math.abs(y) <= .34 && typeof b.v === 'number' && b.v > 1 ? 'mid' : 'down';
}
const majorSportLoss = w => ATTRS.some(a => a.major && diff(a, w) !== 'na' && (() => { const x = a.get(w).v, y = a.get(REF).v; return a.id === 'hr' ? y - x >= 2 : x < y; })());
function upgrade(w, W = DEFAULT_W, look = {}) {
  const c = { up: 0, eq: 0, mid: 0, down: 0, na: 0 };
  ATTRS.forEach(a => { const r = diff(a, w); if (r in c) c[r]++; });
  const s = scoreWatch(w, look), r = scoreWatch(REF, look), g = Object.fromEntries(AX.map(k => [k, s.axes[k].n - r.axes[k].n])), tot = total(s, W) - total(r, W);
  const major = majorSportLoss(w);
  const cat = tot < .45 || (major && tot < 1) ? 'Compromis défavorable' : g.sport < .5 && g.jour < .5 ? 'Évolution principalement esthétique'
    : tot >= 2.2 && !major ? 'Montée en gamme majeure' : tot >= 1.6 ? 'Montée en gamme significative' : 'Amélioration ciblée';
  return { c, g, tot, cat, major };
}
function ranking(W, look = {}, { boost = null, value = false, list = CATALOG } = {}) {
  return list.map(w => { const sc = scoreWatch(w, look, boost), t = total(sc, W); return { w, sc, t: value ? valueScore(t, w) : t, conf: totalConf(sc, W) }; }).sort((a, b) => b.t - a.t);
}
