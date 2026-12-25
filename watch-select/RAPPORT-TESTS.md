# Rapport de test, 25 décembre 2026

## Automatisé, réussi
- 12 tests unitaires : pondération, donnée inconnue exclue, statut budgétaire, cohérence de la recommandation.
- 1 676 vérifications de parcours sur 6 formats : 375×812, 390×844, 393×852, 430×932, 768×1024, 1440×900. Réseau coupé. Navigation, filtres, comparateur, classement, galerie, zoom, photo locale, présentation, stockage bloqué, absence d'erreur JavaScript et de débordement horizontal.
- Comparateur à 4 montres : aucun mot coupé à 375 et 393 px, sur 3 combinaisons.

## Inspecté à l'œil, sur captures
- Écrans principaux en 393×852, paysage 852×393 et bureau 1440×900. Toutes les photos détourées sur fond gris.

## Émulé seulement
- Tout ce qui précède tourne dans Chromium. Safari (WebKit) n'était pas disponible.

## Non testé, à vérifier
- iPhone 15 réel : fluidité, zones de sécurité, défilement par balayage, transitions.
- Liens des marchands : jamais ouverts. Prix et stock à confirmer.
- 60 images par seconde : non mesuré.
- Lecture d'une photo HEIC de l'iPhone dans l'outil « À ton poignet ».

## Limites connues
- Suunto bloque l'accès automatique à son site : ses 3 montres ont un schéma à l'échelle, signalé comme tel, à la place des photos. Leurs caractéristiques viennent d'extraits de recherche.
- Curseur avant/après : échelle approchée, à 1 ou 2 mm près.
