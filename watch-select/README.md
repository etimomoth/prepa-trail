# Watch Select

Comparateur interactif pour choisir le successeur d'une Forerunner 255. Un seul fichier HTML, sans dépendance, sans réseau, sans suivi.

```
node build.mjs            # livrables/watch-select.html, livrables/site/, sources.md
node tests/unit.mjs       # calcul des notes
node tests/e2e.mjs 393x852   # parcours complet (Playwright, Chromium)
node tools/apercus.mjs    # captures mobiles
```

- `src/data.js` : montres, valeurs, prix. Chaque valeur porte sa fiabilité (`O` officiel, `T` test, `V` à vérifier, `S` subjectif, `U` inconnu) et ses sources.
- `src/scoring.js` : coefficients et formules. `src/views.js` : écrans. `src/app.js` : navigation et interactions.
- `sources.md` : généré par le build, ne pas éditer.

## Photos

Les photos officielles appartiennent à Garmin, COROS et Polar. Elles restent hors du dépôt (`.gitignore`), tout comme les HTML générés qui les contiennent. Sans elles, l'application se construit avec des schémas à l'échelle. Pour les intégrer : `python3 tools/photos.py <dossier des originaux>` puis `node build.mjs`.

## Mettre à jour un prix

Dans `src/data.js`, modifier `price` et `offers` de la montre, puis `CHECKED`. Relancer le build et les tests.
