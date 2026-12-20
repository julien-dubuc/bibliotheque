/* ==========================================================
   DONNÉES DU SITE — c'est le seul fichier à modifier pour
   ajouter un livre, corriger un résumé ou changer un lien.
   ========================================================== */

window.SITE = {
  name: "Julien Dubuc",
  tagline: "Ce que j'ai lu. Ce qu'il m'en reste.",
  intro: "Chaque livre tient en quelques lignes, suivi de ce que j'en ai vraiment gardé.",

  // Ton identifiant Amazon Partenaires (ex. "julienbooks-21"). Vide = liens normaux, sans commission.
  // Adresse publique du site (sans « index.html », avec « / » final). À changer si ton dépôt GitHub porte un autre nom.
  url: "https://julien-dubuc.github.io/bibliotheque/",

  affiliateTag: "juliendubuc14-21",
  // Email de contact affiché dans les mentions légales
  email: "ieronavis@gmail.com",
  amazonDomain: "amazon.fr",

  links: {
    portfolio: "https://julien-dubuc.github.io/portfolio",
    github: "https://github.com/julien-dubuc",
    linkedin: "https://www.linkedin.com/in/julien-dubuc14"
  }
};

/* hue = teinte (0-360) des tranches de livres et des pastilles */
window.CATEGORIES = [
  { id: "mental",    label: "Mental & discipline",         hue: 6   },
  { id: "armee",     label: "Militaire",                   hue: 95  },
  { id: "sport",     label: "Sport, santé & aventure",     hue: 28  },
  { id: "dev",       label: "Développement personnel",     hue: 165 },
  { id: "relations", label: "Relations & négociation",     hue: 205 },
  { id: "argent",    label: "Argent & entrepreneuriat",    hue: 46  },
  { id: "philo",     label: "Philosophie & spiritualité",  hue: 268 },
  { id: "societe",   label: "Histoire & société",          hue: 330 },
  { id: "romans",    label: "Romans & fables",             hue: 140 },
  { id: "sf",        label: "Science-fiction",             hue: 228 }
];

/* La recherche « Je cherche de quoi… » : chaque besoin regroupe des tags de livres. */
window.INTENTS = [
  { id: "motiver",   label: "Me motiver, me dépasser",      tags: ["discipline", "resilience", "motivation"] },
  { id: "habitudes", label: "Installer de bonnes habitudes", tags: ["habitudes", "routine"] },
  { id: "calme",     label: "Calmer mon esprit",            tags: ["presence", "meditation", "stoicisme"] },
  { id: "parler",    label: "Mieux communiquer",            tags: ["communication", "negociation", "relations"] },
  { id: "argent",    label: "Comprendre l'argent",          tags: ["argent", "entrepreneuriat"] },
  { id: "sens",      label: "Trouver du sens",              tags: ["sens", "reves", "bonheur"] },
  { id: "courir",    label: "Courir, repousser mon corps",  tags: ["endurance", "nature", "sante"] },
  { id: "monde",     label: "Comprendre le monde",          tags: ["societe", "dystopie", "robots", "strategie"] }
];

/* Libellés lisibles des tags (utilisés dans « Les idées qui reviennent »). */
window.TAGS = {
  discipline: "Discipline", resilience: "Résilience", motivation: "Motivation", habitudes: "Habitudes",
  routine: "Routine", presence: "Présence", meditation: "Méditation", stoicisme: "Stoïcisme",
  communication: "Communication", negociation: "Négociation", relations: "Relations", argent: "Argent",
  entrepreneuriat: "Entrepreneuriat", sens: "Sens", reves: "Rêves", bonheur: "Bonheur",
  endurance: "Endurance", nature: "Nature", sante: "Santé", societe: "Société", dystopie: "Dystopie",
  robots: "Robots", strategie: "Stratégie", croyances: "Croyances", liberte: "Liberté", peur: "Peur"
};

/*
  Champs d'un livre :
    title    titre affiché
    author   auteur
    cat      id de catégorie
    tags     mots-clés (voir window.TAGS), servent à la recherche et aux livres liés
    summary  de quoi parle le livre, 4 lignes max
    retain   2 à 4 idées retenues (ne répète pas le résumé)
    q        (optionnel) titre original, pour mieux trouver la couverture
    isbn     (optionnel) ISBN, pour une couverture 100 % exacte
    cover    (optionnel) chemin d'une image si son nom ne suit pas la règle ; sinon dépose covers/<id>.jpg (voir README)
    site     (optionnel) site officiel de l'auteur
*/
window.BOOKS = [
  /* ---------- Mental & discipline ---------- */
  {
    title: "Never Finished", author: "David Goggins", cat: "mental", tags: ["discipline", "resilience", "motivation"],
    summary: "La suite de Can't Hurt Me, centrée sur la méthode : comment Goggins continue de se fixer des défis une fois ses records battus.",
    retain: [
      "Il n'y a jamais de ligne d'arrivée, seulement la mort : toujours chercher à s'améliorer, sans tomber dans le confort.",
      "Le « Mental Lab » : observer comment je réagis quand c'est dur et quelles excuses je m'invente.",
      "En une seconde, on abandonne ou on continue : décider vite, puis tenir.",
      "Il utilise les messages insultants des autres pour se pousser dans ses retranchements."
    ],
    q: "Never Finished", site: "https://davidgoggins.com"
  },
  {
    title: "Can't Hurt Me", author: "David Goggins", cat: "mental", tags: ["discipline", "resilience", "motivation"],
    summary: "L'autobiographie de Goggins : une enfance violente, des années de surpoids, puis les Navy SEAL et les ultra-marathons, à force de s'imposer l'inconfort.",
    retain: [
      "Malgré une enfance très dure, la discipline et la volonté l'ont fait s'élever en tout point.",
      "Quand le mental dit stop, on est à 40 % de ses capacités : il en reste 60 %.",
      "Les choses difficiles renforcent l'esprit ; chaque épreuve ou victoire donne une leçon."
    ],
    q: "Can't Hurt Me", site: "https://davidgoggins.com"
  },
  {
    title: "Make Your Bed", author: "William H. McRaven", cat: "mental", tags: ["discipline", "habitudes", "resilience"],
    summary: "Un amiral des Navy SEAL tire dix leçons de son entraînement, du simple fait de faire son lit au refus d'abandonner.",
    retain: [
      "Une petite victoire le matin, et le reste s'enchaîne plus facilement.",
      "On réussit rarement seul : il faut compter les uns sur les autres.",
      "Le monde n'est pas juste, on avance quand même ; les échecs font apprendre plus vite.",
      "Progresser demande de sortir de sa zone de confort, et de ne jamais abandonner."
    ],
    q: "Make Your Bed"
  },

  {
    title: "Do It Today", author: "Darius Foroux", cat: "mental", tags: ["discipline", "habitudes", "motivation"],
    summary: "Darius Foroux s'attaque à la procrastination avec des conseils concrets pour agir tout de suite et mieux gérer son attention.",
    retain: [
      "Ne pas attendre : commencer maintenant.",
      "Contrôler son attention et éviter les distractions. Donner moins d'attention au téléphone, qui fonctionne comme une drogue.",
      "Lire plus au lieu de scroller.",
      "Faire le bilan de sa journée avant de dormir pour être en paix et prêt pour le lendemain.",
      "Arrêter de consommer des informations qui ne servent pas positivement."
    ],
    q: "Do It Today Darius Foroux", site: "https://dariusforoux.com"
  },
  {
    title: "Deep Work", author: "Cal Newport", cat: "mental", tags: ["discipline", "presence", "habitudes"],
    summary: "Cal Newport défend la concentration sans distraction sur une tâche exigeante comme une compétence rare, de plus en plus précieuse.",
    retain: [
      "Apprendre demande une attention continue. Savoir apprendre vite et s'adapter est vital.",
      "Si on ne produit pas, on ne réussit pas. Travailler dur procure une plus grande joie.",
      "Quand on travaille, on travaille à fond. Quand on a fini, on arrête tout.",
      "Attention à l'autopilote, qui nous fait agir comme des robots et nous vole le moment présent."
    ],
    q: "Deep Work Cal Newport", site: "https://calnewport.com"
  },

  /* ---------- Militaire ---------- */
  {
    title: "Stick Action Spéciale", author: "Alexandre Alex", cat: "armee", tags: ["discipline", "resilience", "entrepreneuriat", "strategie"],
    summary: "Alexandre Alex quitte ses études de maths pour rejoindre les forces spéciales, puis raconte sa formation, ses missions et son retour à la vie civile.",
    retain: [
      "Il faut savoir faire des sacrifices pour réussir et évoluer. Devise : « Qui ose gagne ».",
      "Se forger une grande capacité d'adaptation pour rester dans la course dans un monde qui change vite.",
      "Oser entreprendre et prendre des risques, sans craindre de se reconvertir et de repartir de zéro.",
      "Rester simple et authentique : c'est rester vrai qui compte."
    ],
    q: "Stick Action Spéciale"
  },
  {
    title: "Chef de guerre", author: "Louis Saillans", cat: "armee", tags: ["strategie", "communication", "discipline"],
    summary: "Au cœur des opérations spéciales, aux côtés d'un commando marine.",
    retain: [
      "L'entraînement active les réflexes indispensables pour survivre et performer.",
      "Être rusé et adaptable, pas seulement fort et puissant.",
      "Communiquer clairement et honnêtement pour ne pas perdre de temps.",
      "Prendre ses responsabilités et comprendre l'enjeu de la mission."
    ],
    q: "Chef de guerre"
  },
  {
    title: "Soldat de l'ombre", author: "Christophe Gomart", cat: "armee", tags: ["strategie", "societe", "relations"],
    summary: "Au cœur des forces spéciales, par un ancien patron du renseignement militaire.",
    retain: [
      "La force du collectif vaut bien plus que l'ego : se coordonner plutôt que se mettre des bâtons dans les roues.",
      "Le risque humain est important, et politique.",
      "Suivre les innovations technologiques pour ne pas être dépassé : elles transforment les missions, il faut s'adapter vite."
    ],
    q: "Soldat de l'ombre Christophe Gomart"
  },

  /* ---------- Sport, santé & aventure ---------- */
  {
    title: "Conquering the Impossible", author: "Mike Horn", cat: "sport", tags: ["endurance", "nature", "peur", "resilience"],
    summary: "Les expéditions de Mike Horn, du tour du monde sur l'équateur aux traversées polaires, racontées par l'explorateur lui-même.",
    retain: [
      "Survie extrême et résilience : malgré la difficulté mentale et physique, il n'abandonne jamais.",
      "Seul pendant très longtemps, il sait créer du lien avec le peu de gens qu'il croise.",
      "Il risque sa vie en permanence pour vivre intensément."
    ],
    q: "Conquering the Impossible Mike Horn"
  },
  {
    title: "Votre santé optimisée", author: "Emilie Steinbach", cat: "sport", tags: ["sante", "routine", "habitudes"],
    summary: "Un protocole quotidien construit autour du rythme circadien : alimentation, mouvement, chaud et froid, sommeil.",
    retain: [
      "L'alimentation est liée au rythme circadien.",
      "Le jeûne intermittent nettoie l'organisme de ses déchets.",
      "Bouger régulièrement et alterner chaud et froid rend le corps plus adaptable.",
      "Une routine du soir qui calme l'esprit pour un sommeil réparateur."
    ],
    q: "Votre santé optimisée", isbn: "9782501189859"
  },
  {
    title: "Run or Die", author: "Kilian Jornet", cat: "sport", tags: ["endurance", "nature", "sante"],
    summary: "Le skyrunner Kilian Jornet raconte son enfance en altitude et ses courses les plus engagées, sur un ton très sobre.",
    retain: [
      "L'enfance pèse lourd : né en altitude, il avait très jeune des bases physiques et mentales solides.",
      "Il montre la vraie capacité d'adaptation de l'humain.",
      "Il décrit son mental sous stress, fatigue et douleur : pourquoi il continue, et comment."
    ],
    q: "Run or Die Kilian Jornet", site: "https://www.kilianjornet.cat"
  },
  {
    title: "Finding Ultra", author: "Rich Roll", cat: "sport", tags: ["endurance", "sante", "resilience"],
    summary: "L'alcool et la sédentarité lui ont pris ses quarante premières années. Rich Roll arrête, s'entraîne et prépare des ultra-triathlons à Hawaï.",
    retain: [
      "Le déclic des 40 ans est violent mais indispensable : sobriété, entraînement régulier, alimentation végétale.",
      "Il se donne des défis gigantesques pour se forcer à se dépasser.",
      "Passer à l'action tout de suite : la régularité est la clé.",
      "L'âge ou un passé peu sportif n'empêchent rien. Ne pas se fixer de limites soi-même."
    ],
    q: "Finding Ultra Rich Roll", site: "https://www.richroll.com"
  },
  {
    title: "Born to Run", author: "Christopher McDougall", cat: "sport", tags: ["endurance", "nature", "sante"],
    summary: "Un journaliste part chez les Tarahumaras, un peuple de coureurs du Mexique, et prépare avec eux une course extrême dans les canyons.",
    retain: [
      "L'humain est fait pour bouger et courir.",
      "Revenir aux bases : minimalisme, légèreté plutôt que force.",
      "Faire de l'effort un jeu : de la joie, du lien social, du bien-être sur la durée.",
      "Garder le plaisir avant tout : des objectifs trop stricts dégoûtent et favorisent les blessures."
    ],
    q: "Born to Run McDougall"
  },

  /* ---------- Développement personnel ---------- */
  {
    title: "Atomic Habits", author: "James Clear", cat: "dev", tags: ["habitudes", "routine", "discipline"],
    summary: "Une méthode pour bâtir de bonnes habitudes et défaire les mauvaises, par de tout petits changements répétés.",
    retain: [
      "Les petites améliorations s'additionnent, comme des intérêts composés en bourse.",
      "Se concentrer sur les systèmes plutôt que sur les buts : ce sont les actions de chaque jour qui font avancer.",
      "Définir son identité pour savoir comment agir.",
      "Aménager un environnement qui facilite les bonnes habitudes."
    ],
    q: "Atomic Habits James Clear", site: "https://jamesclear.com"
  },
  {
    title: "L'art subtil de s'en foutre", author: "Mark Manson", cat: "dev", tags: ["sens", "bonheur", "liberte"],
    summary: "Manson défend une idée simple : on n'a de l'énergie que pour quelques sujets, autant bien les choisir.",
    retain: [
      "S'en foutre ne veut pas dire être indifférent à tout : c'est choisir sur quoi on porte son attention, un bien précieux.",
      "Accepter une expérience négative la rend plus positive que de la rejeter.",
      "Le franc-parler est clair et montre notre honnêteté.",
      "Je suis responsable de la façon dont je choisis de réagir. Accepter d'avoir tort fait évoluer.",
      "Savoir dire non à ce qui ne correspond pas à mes valeurs, et garder sa propre mort en tête : le temps est limité."
    ],
    q: "The Subtle Art of Not Giving a F*ck", site: "https://markmanson.net"
  },
  {
    title: "Ikigai", author: "Héctor García & Francesc Miralles", cat: "dev", tags: ["sens", "bonheur", "sante"],
    summary: "Deux auteurs vont à Okinawa, où l'on vit très vieux, chercher ce qui donne envie de se lever le matin.",
    retain: [
      "Au Japon, la culture : joies simples, lien social, hygiène de vie et calme.",
      "Confronter ses idées à la réalité au lieu de passer sa vie à réfléchir.",
      "Nos envies, nos compétences et notre situation évoluent : savoir s'écouter.",
      "Se concentrer sur ce qui donne de l'énergie et passionne, pour exceller."
    ],
    q: "Ikigai Hector Garcia"
  },
  {
    title: "Miracle Morning", author: "Hal Elrod", cat: "dev", tags: ["routine", "habitudes", "motivation"],
    summary: "Hal Elrod propose une routine matinale en six étapes, résumées par l'acronyme SAVERS.",
    retain: [
      "Des moments de calme ou de méditation apaisent l'esprit.",
      "Orienter son esprit vers le positif pour évoluer.",
      "Visualiser et rêver aide à se projeter et à voir ce qui nous correspond ou non.",
      "Bouger réveille le corps et l'esprit, lire forme l'esprit, écrire clarifie les pensées."
    ],
    q: "The Miracle Morning Hal Elrod", site: "https://miraclemorning.com"
  },

  /* ---------- Relations & négociation ---------- */
  {
    title: "Comment se faire des amis", author: "Dale Carnegie", cat: "relations", tags: ["communication", "relations"],
    summary: "Le classique de 1936 sur l'art de se faire apprécier et de convaincre sans heurter.",
    retain: [
      "Oser lancer la discussion et s'intéresser honnêtement à l'autre.",
      "Partager permet d'apprendre et de créer de la confiance.",
      "Écouter en silence, sans couper, pour avoir toutes les clés de la réponse.",
      "Les amitiés naissent de moments vrais : respecter le rythme de l'autre et s'élever ensemble.",
      "Faire des activités originales pour créer des souvenirs."
    ],
    q: "How to Win Friends and Influence People", site: "https://www.dalecarnegie.com"
  },
  {
    title: "Influence et manipulation", author: "Robert Cialdini", cat: "relations", tags: ["communication", "negociation", "croyances"],
    summary: "Un psychologue décrit six leviers qui nous font dire oui : réciprocité, engagement, preuve sociale, autorité, sympathie, rareté.",
    retain: [
      "Les gens aiment rendre ce qu'on leur a donné.",
      "Une fois engagé dans une voie, il est difficile de faire demi-tour et de se remettre en question.",
      "On copie ce que font les autres, mais la masse n'a pas forcément raison.",
      "La sympathie rend le « non » difficile ; les figures d'autorité jouent des costumes : vérifier leurs compétences.",
      "La peur de rater une occasion pousse à agir vite ; l'appartenance à un groupe pousse au mimétisme."
    ],
    q: "Influence The Psychology of Persuasion", site: "https://www.influenceatwork.com"
  },
  {
    title: "Never Split the Difference", author: "Chris Voss", cat: "relations", tags: ["negociation", "communication", "strategie"],
    summary: "Un ancien négociateur du FBI applique ses techniques de prises d'otages au salaire, à l'achat d'une voiture, au quotidien.",
    retain: [
      "Éviter le compromis à moitié : chercher des solutions créatives qui profitent aux deux.",
      "Le mirroring : répéter les derniers mots de l'autre pour se connecter à lui.",
      "Écouter attentivement pour comprendre ses émotions.",
      "Poser des questions ouvertes et positives qui ne braquent pas, et détecter ce que l'autre ne dit pas."
    ],
    q: "Never Split the Difference", site: "https://www.blackswanltd.com"
  },
  {
    title: "Cessez d'être gentil, soyez vrai", author: "Thomas d'Ansembourg", cat: "relations", tags: ["communication", "relations", "liberte"],
    summary: "En s'appuyant sur la communication non violente, l'auteur montre ce que coûte la gentillesse de façade.",
    retain: [
      "Être soi-même, sans masque pour plaire.",
      "Ne pas accepter ce qui va contre ce qu'on veut vraiment.",
      "Communiquer sans violence et accueillir ses émotions sans jugement.",
      "Rester connecté à soi pour être connecté aux autres."
    ],
    q: "Cessez d'être gentil soyez vrai"
  },
  {
    title: "Les 48 lois du pouvoir", author: "Robert Greene", cat: "relations", tags: ["strategie", "relations", "negociation"],
    summary: "Robert Greene tire quarante-huit lois de l'histoire des cours et des stratèges sur la façon dont le pouvoir se gagne et se perd.",
    retain: [
      "Soigner son image et sa réputation tout en restant discret et humble.",
      "Parler avec retenue et comprendre les motivations de l'autre.",
      "Choisir le bon moment et s'adapter vite.",
      "Repérer les jeux d'influence et les flatteries pour ne pas tomber dans leurs pièges."
    ],
    q: "The 48 Laws of Power Robert Greene"
  },

  /* ---------- Argent & entrepreneuriat ---------- */
  {
    title: "Père riche, père pauvre", author: "Robert Kiyosaki", cat: "argent", tags: ["argent", "entrepreneuriat", "liberte"],
    summary: "Deux pères, deux rapports à l'argent : celui du salarié et celui de l'entrepreneur. Kiyosaki plaide pour l'éducation financière.",
    retain: [
      "Faire travailler l'argent pour soi et l'utiliser pour acheter des actifs.",
      "S'éduquer financièrement est la clé : maîtriser ses dépenses et ses risques.",
      "La vraie richesse, c'est ne plus avoir à échanger son temps contre de l'argent."
    ],
    q: "Rich Dad Poor Dad", site: "https://www.richdad.com"
  },
  {
    title: "The Psychology of Money", author: "Morgan Housel", cat: "argent", tags: ["argent", "liberte", "strategie"],
    summary: "Morgan Housel soutient que la réussite financière dépend plus du comportement que de l'intelligence, à travers de courts chapitres sur notre rapport à l'argent.",
    retain: [
      "Contrôler ses émotions et rester régulier bat l'intelligence.",
      "Savoir s'arrêter quand c'est suffisant pour soi. Devenir riche et le rester, ce n'est pas la même chose.",
      "Les plans vont rarement comme prévu : s'adapter vite pour survivre.",
      "La vraie richesse, c'est la liberté, être libre et inconnu. Épargner pour garder le choix et la flexibilité."
    ],
    q: "The Psychology of Money", site: "https://www.morganhousel.com"
  },
  {
    title: "Think and Grow Rich", author: "Napoleon Hill", cat: "argent", tags: ["argent", "croyances", "reves", "peur"],
    summary: "Napoleon Hill présente les principes de réussite tirés de ses entretiens avec de grands entrepreneurs américains.",
    retain: [
      "Une pensée est une vérité : tout ce à quoi l'on pense peut devenir réalité. Transformer ses rêves en réalité, sans se créer de limites dans l'esprit.",
      "Répéter, répéter et répéter encore pour apprendre. Inutile d'avoir les plus beaux outils si on ne sait pas s'en servir.",
      "Combattre ses peurs : un homme sans peur réussit dans tout ce qu'il fait.",
      "Le succès n'a pas besoin d'explication. La joie se trouve dans l'action, pas dans la possession.",
      "Désirer le changement dans sa vie. Ne jamais se victimiser, ne jamais se croire malade, ne pas suggérer de négativité.",
      "Nous allons mourir, donc autant vivre."
    ],
    q: "Think and Grow Rich Napoleon Hill", site: "https://www.naphill.org"
  },
  {
    title: "L'argent et l'abondance", author: "Lise Bourbeau", cat: "argent", tags: ["argent", "croyances", "presence"],
    summary: "Dans la collection « Écoute ton corps », Lise Bourbeau explore notre rapport à l'argent et à l'abondance.",
    retain: [
      "Donne et tu recevras.",
      "Être intelligent, c'est savoir quoi faire à un instant précis, sans forcément l'avoir appris à l'avance.",
      "Croire en sa capacité de créer.",
      "Vivre l'instant présent : rien d'autre n'existe.",
      "L'argent est un moyen d'échange. Ne jamais abandonner."
    ],
    q: "L'argent et l'abondance Lise Bourbeau", site: "https://www.lisebourbeau.com"
  },
  {
    title: "Jeff Bezos", author: "Chris McNab", cat: "argent", tags: ["entrepreneuriat", "strategie", "argent"],
    summary: "Chris McNab retrace le parcours du fondateur d'Amazon et sa façon de bâtir une entreprise.",
    retain: [
      "Être obsédé par la satisfaction des clients.",
      "Innover et investir au lieu d'attendre. Practice makes perfect.",
      "Agir pour maximiser ses chances de succès et être un leader sûr de lui.",
      "Trop de communication signale un dysfonctionnement : trop de blabla ralentit.",
      "Il y a peut-être des limites, mais ne pas s'en soucier."
    ],
    q: "Jeff Bezos Chris McNab"
  },

  {
    title: "L'autoroute du millionnaire", author: "MJ DeMarco", cat: "argent", tags: ["argent", "entrepreneuriat", "strategie"],
    summary: "DeMarco oppose la voie lente (épargner pendant quarante ans) à la voie rapide : bâtir une entreprise qui crée de la valeur.",
    retain: [
      "Bâtir un actif qui détache les revenus du temps : on ne peut pas travailler 24 h sur 24.",
      "La richesse est un processus de travail, pas de la chance.",
      "Faire travailler son argent pour que tout tourne sans s'arrêter.",
      "Résoudre de vrais problèmes pour créer de la valeur."
    ],
    q: "The Millionaire Fastlane"
  },
  {
    title: "La semaine de 4 heures", author: "Tim Ferriss", cat: "argent", tags: ["argent", "entrepreneuriat", "liberte"],
    summary: "Tim Ferriss montre comment automatiser ses revenus et supprimer l'inutile pour travailler beaucoup moins.",
    retain: [
      "La richesse, ce n'est pas que l'argent sur le compte : c'est surtout la liberté et le temps.",
      "Savoir faire des pauses pour travailler intensément sans burn-out.",
      "Comprendre ses peurs et noter le pire qui pourrait arriver, pour agir."
    ],
    q: "The 4-Hour Workweek", site: "https://tim.blog"
  },
  {
    title: "Anything You Want", author: "Derek Sivers", cat: "argent", tags: ["entrepreneuriat", "sens", "liberte"],
    summary: "Le fondateur de CD Baby raconte la création de son entreprise en quarante courts chapitres.",
    retain: [
      "Construire un business qui nous passionne et colle à la vie qu'on veut.",
      "Commencer petit et aider des gens maintenant : le moment idéal n'arrivera pas.",
      "Construire pour les clients d'abord, les investisseurs suivent."
    ],
    q: "Anything You Want Derek Sivers", site: "https://sive.rs"
  },

  /* ---------- Philosophie & spiritualité ---------- */
  {
    title: "Manuel d'Épictète", author: "Épictète", cat: "philo", tags: ["stoicisme", "liberte", "presence"],
    summary: "Un petit recueil stoïcien de conseils brefs pour garder son calme, quoi qu'il arrive.",
    retain: [
      "Se concentrer sur ce qu'on peut contrôler et lâcher prise sur le reste.",
      "Ce ne sont pas les faits qui nous troublent, mais nos jugements.",
      "Santé, biens : tout est temporaire. Ne pas vouloir à tout prix ce qu'on n'a pas.",
      "Attendre avant d'agir sous la colère. Pratiquer plutôt que parler."
    ],
    q: "Enchiridion Epictetus"
  },
  {
    title: "L'art de la guerre", author: "Sun Tzu", cat: "philo", tags: ["strategie", "discipline"],
    summary: "Un traité de stratégie chinois vieux de 2 500 ans, lu aujourd'hui bien au-delà du champ de bataille.",
    retain: [
      "Se connaître (forces, limites) et connaître l'ennemi pour décider juste.",
      "On peut vaincre sans combattre, par l'influence et la négociation.",
      "Éviter les longs conflits : ils épuisent les hommes et les ressources.",
      "S'adapter comme l'eau, surprendre, et concentrer ses efforts là où l'impact est le plus fort."
    ],
    q: "The Art of War Sun Tzu"
  },
  {
    title: "Les quatre accords toltèques", author: "Don Miguel Ruiz", cat: "philo", tags: ["croyances", "liberte", "presence"],
    summary: "Quatre principes issus de la tradition toltèque pour se libérer des croyances qui nous limitent.",
    retain: [
      "Parler avec clarté et sincérité, et faire des critiques constructives qui élèvent.",
      "Ne pas prendre personnellement les réactions des autres.",
      "Ne pas supposer : poser des questions claires et simples.",
      "Faire toujours de son mieux."
    ],
    q: "The Four Agreements", site: "https://www.miguelruiz.com"
  },
  {
    title: "Le pouvoir du moment présent", author: "Eckhart Tolle", cat: "philo", tags: ["presence", "meditation", "bonheur"],
    summary: "Tolle soutient que l'essentiel de la souffrance vient du passé et du futur, et qu'on y échappe en revenant à l'instant.",
    retain: [
      "Ne pas s'identifier à son mental, qui nous pilote en automatique.",
      "Revenir au moment présent, ni passé ni futur.",
      "Accueillir ce qui est : difficulté ou réussite, tout est leçon.",
      "Écouter son corps et son cœur."
    ],
    q: "The Power of Now", site: "https://www.eckharttolle.com"
  },
  {
    title: "L'art de la méditation", author: "Matthieu Ricard", cat: "philo", tags: ["meditation", "presence", "bonheur"],
    summary: "Moine bouddhiste et ancien biologiste, Matthieu Ricard présente la méditation comme un entraînement de l'esprit.",
    retain: [
      "Méditer pour trouver la paix, le lâcher-prise et le calme.",
      "Ce n'est pas égoïste : mieux se connaître permet de s'ouvrir aux autres.",
      "Apaiser l'agitation mentale en ramenant l'attention sur la respiration, et cultiver la bienveillance."
    ],
    q: "L'art de la méditation Matthieu Ricard"
  },
  {
    title: "0,001 pour cent : l'expérience de la réalité", author: "Marc Auburn", cat: "philo", tags: ["croyances", "sens"],
    summary: "Marc Auburn raconte ses sorties hors du corps, ses souvenirs de vies passées et ses rencontres avec d'autres entités.",
    retain: [
      "Si nous avons un corps astral, c'est le corps physique qui meurt : ce n'est pas la fin.",
      "La réincarnation permet de résoudre ce qu'on n'a pas dépassé dans les vies précédentes.",
      "Prendre du recul sur ce qu'on nous enseigne et expérimenter soi-même plutôt que croire les autres.",
      "Nous sommes des êtres spirituels au potentiel énorme : ne pas nous limiter."
    ],
    q: "0,001 pour cent expérience de la réalité Marc Auburn"
  },

  /* ---------- Histoire & société ---------- */
  {
    title: "Sapiens : une brève histoire de l'humanité", author: "Yuval Noah Harari", cat: "societe", tags: ["societe", "croyances"],
    summary: "Harari retrace l'histoire de notre espèce, de la révolution cognitive à nos jours.",
    retain: [
      "Homo sapiens a conquis le monde grâce aux mythes partagés (argent, nations, religions), qui permettent de coopérer en masse avec des inconnus.",
      "Science et capitalisme nous ont donné un pouvoir quasi divin sur la nature, sans garantir plus de bonheur."
    ],
    q: "Sapiens A Brief History of Humankind", site: "https://www.ynharari.com"
  },

  /* ---------- Romans & fables ---------- */
  {
    title: "Le guerrier pacifique", author: "Dan Millman", cat: "romans", tags: ["presence", "discipline", "sens"],
    summary: "Un jeune gymnaste croise « Socrate », un étrange pompiste, qui lui apprend à faire de chaque geste un entraînement.",
    retain: [
      "Vivre l'instant présent, seul moment où l'on est sûr d'exister, et voir la beauté de chaque moment.",
      "Le chemin parcouru compte plus que la victoire ou la défaite.",
      "Se libérer de ses peurs et des attentes sociales pour se concentrer sur l'intérieur.",
      "Repérer les coïncidences qui ne doivent rien au hasard."
    ],
    q: "Way of the Peaceful Warrior", site: "https://www.danmillman.com"
  },
  {
    title: "La Prophétie des Andes", author: "James Redfield", cat: "romans", tags: ["sens", "reves", "croyances"],
    summary: "Au Pérou, un homme cherche un manuscrit censé contenir neuf révélations sur l'énergie et les coïncidences.",
    retain: [
      "Voir les coïncidences comme des signes : objets et personnes peuvent guider notre vie.",
      "Observer les dynamiques d'énergie entre les humains, et sortir des luttes de contrôle et d'ego.",
      "Suivre son intuition et sa mission de vie pour contribuer positivement au monde."
    ],
    q: "The Celestine Prophecy", site: "https://www.celestinevision.com"
  },
  {
    title: "L'homme qui voulait être heureux", author: "Laurent Gounelle", cat: "romans", tags: ["bonheur", "croyances", "sens"],
    summary: "À Bali, Julian rencontre un sage qui l'invite à changer de vie en changeant de regard.",
    retain: [
      "Nos croyances créent notre réalité, et l'esprit agit sur le corps.",
      "La peur vient souvent d'une supposition ou d'une projection : revenir au présent plutôt qu'imaginer un futur qui n'arrivera probablement pas.",
      "Avancer demande des sacrifices et de refuser d'autres choses. Le bonheur se construit dans l'action et l'effort."
    ],
    q: "L'homme qui voulait être heureux Gounelle"
  },
  {
    title: "Siddhartha", author: "Hermann Hesse", cat: "romans", tags: ["sens", "meditation", "liberte"],
    summary: "Un jeune brahmane quitte les siens, traverse l'ascèse, la richesse et l'amour, puis trouve sa voie au bord d'un fleuve.",
    retain: [
      "Expérimenter au lieu de suivre des doctrines.",
      "Vivre chaque cycle de la vie, chaque réussite et chaque défaite.",
      "Lâcher prise et accepter le temps qui passe.",
      "Voir l'unité de toute chose et de tout être : nous sommes un Tout."
    ],
    q: "Siddhartha Hermann Hesse"
  },
  {
    title: "L'Alchimiste", author: "Paulo Coelho", cat: "romans", tags: ["reves", "sens", "peur"],
    summary: "Santiago, berger andalou, traverse le désert jusqu'en Égypte pour un trésor, et apprend ce qu'est une « légende personnelle ».",
    retain: [
      "Chacun a une mission à accomplir, mais partir à sa recherche demande de sortir de sa zone de confort.",
      "Affronter sa peur et vivre dans l'instant pour ne pas rater les opportunités.",
      "Apprendre par l'action, rester attentif aux signes et aux coïncidences.",
      "Écouter son cœur et rester authentique."
    ],
    q: "The Alchemist Paulo Coelho", site: "https://paulocoelhoblog.com"
  },
  {
    title: "1984", author: "George Orwell", cat: "romans", tags: ["dystopie", "societe", "liberte"],
    summary: "Winston Smith vit sous la surveillance de Big Brother, dans un État qui réécrit le passé et contrôle jusqu'au langage.",
    retain: [
      "La surveillance de masse transforme la liberté en peur et en paranoïa pour mieux contrôler.",
      "La vie privée est essentielle pour être libre.",
      "Le langage crée notre réalité : supprimer des mots détruit la pensée critique (médias, propagande).",
      "Réécrire l'histoire affaiblit le peuple. Seules la vigilance et la pensée critique protègent la liberté."
    ],
    q: "Nineteen Eighty-Four George Orwell"
  },

  {
    title: "Vingt mille lieues sous les mers", author: "Jules Verne", cat: "romans", tags: ["reves", "nature", "liberte"],
    summary: "Le professeur Aronnax embarque à bord du Nautilus du capitaine Nemo pour un tour du monde sous l'eau.",
    retain: [
      "La mer est un espace de liberté : sous la surface, Nemo échappe aux maîtres de la terre.",
      "Malgré les prouesses du Nautilus, la nature reste immense et imprévisible : l'exploration exige de l'humilité.",
      "La soif de savoir d'Aronnax se heurte à la soif de liberté de Nemo et de Ned Land."
    ],
    q: "Vingt mille lieues sous les mers Jules Verne"
  },

  /* ---------- Science-fiction ---------- */
  {
    title: "Les cavernes d'acier", author: "Isaac Asimov", cat: "sf", tags: ["robots", "societe", "dystopie"],
    summary: "Sur une Terre surpeuplée, l'inspecteur Elijah Baley enquête sur un meurtre avec pour équipier un robot, R. Daneel Olivaw.",
    retain: [
      "S'enfermer dans des villes ultra-technologiques, coupées de l'extérieur, nourrit l'isolement et la peur de l'autre.",
      "Dépasser ses préjugés face aux machines ou aux groupes rivaux permet une vraie coopération.",
      "Le progrès technique ne règle ni les tensions sociales ni la fracture avec la nature si l'on refuse d'évoluer intérieurement."
    ],
    q: "The Caves of Steel Asimov"
  },
  {
    title: "La voie martienne", author: "Isaac Asimov", cat: "sf", tags: ["societe", "liberte", "peur", "resilience"],
    summary: "Un recueil de nouvelles d'Asimov. Dans celle qui lui donne son titre, les colons de Mars, menacés d'être privés d'eau par la Terre, partent en chercher jusqu'aux anneaux de Saturne.",
    retain: [
      "L'autonomie passe par l'inventivité et la rupture avec la dépendance.",
      "Ne pas s'enfermer par peur dans un refuge de confort : on finit par croire que c'est la seule réalité possible.",
      "Les vraies menaces viennent de ce qu'on prend pour acquis et trivial.",
      "La survie force l'humanité à repousser ses limites : conflits liés aux ressources, exploration toujours plus lointaine de l'espace.",
      "Les enfants sont plus instinctifs que les parents."
    ],
    q: "La voie martienne Isaac Asimov The Martian Way"
  },
  {
    title: "À la poursuite des Slans", author: "A. E. van Vogt", cat: "sf", tags: ["societe", "peur"],
    summary: "Jommy Cross, jeune télépathe de la race des Slans, est pourchassé par des humains qui les craignent.",
    retain: [
      "La peur de l'autre pousse les sociétés à persécuter les minorités au lieu de chercher à les comprendre.",
      "Les dirigeants utilisent un bouc émissaire pour détourner l'attention et asseoir leur autorité.",
      "Briser le cycle de la haine plutôt que répondre à la violence par la violence.",
      "Un pouvoir supérieur impose le devoir d'agir pour le bien commun, pas de dominer. Aucun groupe n'est légitime pour en opprimer un autre."
    ],
    q: "Slan A. E. van Vogt"
  },
];
