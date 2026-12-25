/* TEXTES ÉDITORIAUX — scénarios, duels, chapitres */
const SCEN = [
  { id:'bureau', t:'Une journée de travail', h:'8 h à 19 h, réunions et chemise', w:{look:35,fin:20,mat:12,pay:12,call:11,aod:10},
    use:"Finesse sous la manche, écran lisible d'un coup d'œil, paiement du déjeuner.", lim:"Sur iPhone, une Garmin affiche tes messages sans te laisser répondre. Même limite très probable chez les trois autres (à vérifier)." },
  { id:'ef', t:'Un footing de 10 km', h:'Endurance fondamentale', w:{hr:40,gps:25,train:20,music:15},
    use:"Un cardio stable pour rester en zone 2, une allure juste, de la musique sans téléphone.", lim:"À allure stable, la plupart des capteurs récents suffisent. Race et Race S sont les exceptions." },
  { id:'frac', t:'Un 10 × 400 m', h:'Fractionné court', w:{hr:50,gps:25,train:25},
    use:"Réactivité du cardio, séance guidée, tours automatiques.", lim:"Aucun capteur au poignet ne vaut une ceinture sur 400 m. Compte 60 à 90 € pour en ajouter une (ordre de grandeur, à vérifier)." },
  { id:'trail', t:'Un trail de 31 km', h:'1 250 m de dénivelé positif', w:{nav:40,gps:20,autog:18,baro:10,nits:12},
    use:"Carte, montée restante, altimètre, lisibilité en plein soleil.", lim:"Pour quatre à cinq heures d'effort, toutes les autonomies suffisent. C'est la carte qui départage." },
  { id:'muscu', t:'Une séance de musculation', h:'Charges et répétitions', w:{hr:30,train:30,fin:25,sleep:15},
    use:"Montre plate au poignet, chrono de repos, prise en compte de la fatigue.", lim:"Le cardio optique décroche quand le poignet se plie. Un test le note même pour la Run 2, pourtant précise en course." },
  { id:'padel', t:'Une partie de padel', h:'90 minutes', w:{multi:35,fin:25,hr:25,mat:15},
    use:"Profil padel, légèreté, verre résistant aux murs.", lim:"Aucune donnée trouvée sur la qualité du suivi des coups. Porte-la au poignet libre si tu tiens à la lunette." },
  { id:'nuit', t:'Une nuit de 6 heures', h:'Après une journée stressante', w:{sleep:40,ready:20,fin:20,hrv:10,temp:10},
    use:"Score de préparation, VFC, confort au lit.", lim:"Une seule nuit ne dit pas grand-chose. Regarde la tendance sur deux à trois semaines." },
  { id:'rando', t:'Un week-end sans chargeur', h:'Deux jours de randonnée', w:{nav:35,autog:30,days:20,baro:10,torch:5},
    use:"Deux longues journées de GPS, une carte, une lampe le soir.", lim:"Deux jours de 8 heures font 16 heures de GPS : c'est la limite de ta 255 en double fréquence." }
];
const TRIO = ['race2', 'pace4pro', 'fr965'];
const DUELS = [
  ['pace4pro','race2',"Même verre saphir, mêmes cartes à suivre. La Pace 4 Pro a une lunette titane, 25 g de moins, un écran plus lumineux, la musique et les appels. La Race 2 répond par 15 h de GPS en plus et un écran à peine plus grand.","Sauf ultra de plus de 40 heures, la Pace 4 Pro."],
  ['fr965','race2',"Prix presque identiques. La 965 apporte le paiement, Spotify, le recalcul d'itinéraire et un entraînement bien plus guidé, pour 23 g de moins. La Race 2 a le saphir, un écran deux fois plus lumineux et presque trois fois plus de GPS précis.","Pour toi, la 965 : tu gardes Garmin Pay et ton historique."],
  ['fr965','race',"La Forerunner 965 gagne sur tout ce qui concerne la course : cardio plus fiable, plans, recalcul d'itinéraire, paiement. La Race Titanium gagne sur la matière : saphir contre Gorilla Glass, et environ 100 € de moins.","Tu t'entraînes au cardio ? La 965. Tu portes déjà une ceinture ? La Race devient défendable."],
  ['fr965','pacepro',"170 € d'écart entre les deux relevés. La Pace Pro offre déjà les cartes et davantage de GPS. La 965 ajoute le titane, le paiement, Spotify et un suivi d'entraînement plus riche.","Le surcoût paie le quotidien et la finition, pas la précision."],
  ['race','races',"La Race S perd le titane, le saphir et 10 h de GPS. Elle gagne près de 2 mm d'épaisseur, 9 g et un cardio un peu moins faible, pour 81 € de moins.","Pour une chemise et un poignet moyen, la Race S est la plus sensée."],
  ['grit','race',"Deux verres saphir sous 400 €. La Grit X2 est plus compacte et bien plus fiable au cardio. La Race offre un écran nettement plus grand et 10 h de GPS supplémentaires.","La Grit X2 pour s'entraîner, la Race pour regarder l'écran."],
  ['venu4','fr965',"Le duel de ta vraie question : la ville ou la piste. La Venu 4 apporte l'acier, l'ECG, les appels, la lampe et un capteur cardio plus récent. La 965 garde les cartes, la gestion des ascensions et près de deux fois plus d'autonomie courante.","Avec 40 % sur l'élégance, la Venu 4. Si le trail prend le dessus, la 965."],
  ['pace4pro','fr965',"La Pace 4 Pro domine l'écran, les matériaux et l'autonomie, à un prix plus bas que le dernier relevé de la 965. La 965 répond par Garmin Pay, Spotify et le recalcul d'itinéraire.","Sans le paiement au poignet, la Pace 4 Pro est la plus moderne des deux."]
];
const CHAP = [
  ['finale','La finale','Race 2, Pace 4 Pro et Forerunner 965'],
  ['reference','Ta montre actuelle','Ce que la Forerunner 255 fait encore très bien'], ['univers','Les quatre univers','Garmin, Suunto, COROS, Polar'],
  ['montres','Le showroom','16 montres, filtres et fiches'], ['ecrans','Le laboratoire des écrans','Tailles réelles et netteté'],
  ['poignet','À ton poignet','Simulateur de dimensions et photo'], ['comparer','Le comparateur','De deux à quatre montres'],
  ['scenarios','Dans ta vie','Huit situations concrètes'], ['upgrade',"Le vrai niveau d'upgrade",'Gains et pertes face à ta 255'],
  ['classement','Le classement','À tes propres coefficients'], ['duels','Les duels','Les face-à-face qui comptent'],
  ['verdict','Le verdict','Quatre distinctions, une recommandation'], ['offres','Offres et sources','Prix relevés et références'], ['methode','La méthode','Comment les notes sont calculées']
];
