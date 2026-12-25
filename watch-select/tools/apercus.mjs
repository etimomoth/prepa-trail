// node tools/apercus.mjs → livrables/apercus/*.png (393 × 852, densité 2). Émulation Chromium, pas un vrai iPhone.
import { createRequire } from 'node:module'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright'), R = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), U = 'file://' + path.join(R, 'livrables/watch-select.html'), O = path.join(R, 'livrables/apercus');
fs.mkdirSync(O, { recursive: true });
const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: 393, height: 852 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true })).newPage();
let n = 1; const shot = async name => { await p.waitForTimeout(700); await p.screenshot({ path: path.join(O, `${String(n++).padStart(2, '0')}-${name}.png`) }); };
const go = async h => { await p.goto(U + '#' + h); await p.reload(); await p.waitForTimeout(500); };
for (const [h, name, y] of [['accueil', 'accueil'], ['finale', 'finale'], ['finale', 'finale-criteres', 2150], ['reference', 'forerunner-255'], ['univers', 'univers'], ['montres', 'showroom', 170], ['m-venu4', 'fiche-venu-4'], ['comparer', 'comparateur'], ['upgrade', 'upgrade'], ['duels', 'duels'], ['classement', 'classement', 500], ['scenarios', 'scenarios'], ['verdict', 'verdict', 60], ['offres', 'offres']]) { await go(h); if (y) await p.evaluate(y => scrollTo(0, y), y); await shot(name); }
await go('ecrans'); await p.locator('#bp, .lab').last().scrollIntoViewIfNeeded(); await shot('avant-apres');
await go('poignet'); await shot('poignet');
await go('accueil'); await p.click('[data-act=present]'); await shot('presentation');
await b.close();
