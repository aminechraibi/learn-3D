import type { LessonTranslation } from '../localize';

export const LESSONS_FR_1: Record<string, LessonTranslation> = {
  '01a': {
    title: 'Déplacer un point',
    subtitle: 'Nombres avec + ou − sur une ligne',
    objective: 'Lire une position sur une ligne droite et trouver de combien bouger pour aller du départ à la cible.',
    notation: [
      { meaning: 'Position du point sur la ligne (gauche ou droite)', unit: 'pas' },
      { meaning: 'Origine : le repère zéro au milieu de la ligne' },
      { meaning: 'Déplacement : combien de pas, et dans quel sens (+ ou −)', unit: 'pas' },
    ],
    prediction: {
      question: 'Ton point part de −2. La cible bleue est à +3. De quel côté dois-tu aller ?',
      options: {
        right: {
          label: 'Vers la droite (sens +)',
          feedback: 'Bravo ! Pour aller de −2 à +3, tu passes par 0 vers la droite. Le déplacement est donc +5.',
        },
        left: {
          label: 'Vers la gauche (sens −)',
          feedback: 'Aller à gauche mène vers −3, −4… tu t’éloignes. +3 se trouve à droite, du côté +.',
        },
        stay: {
          label: 'Rester près de zéro (écart de 1)',
          feedback: '−2 et +3 sont de chaque côté de 0. Il faut 2 pas jusqu’à 0, puis 3 pas jusqu’à +3 : 5 pas en tout.',
        },
      },
      revealText: 'Sur cette ligne, la droite est + et la gauche est −. De −2 à +3, on fait 5 pas à droite.',
    },
    presets: {
      'p-guided': 'De −2 à +3',
      'p-solved': 'Aller sur +3',
      'p-left': 'De 4 à −1',
    },
    explanation: [
      'Une ligne graduée donne un nombre à chaque endroit. Le 0 est au centre. À droite, les nombres sont positifs (+). À gauche, ils sont négatifs (−).',
      'Un déplacement indique deux choses : le nombre de pas et le sens. Pour le trouver, fais toujours : cible − départ.',
      'Le cercle en pointillés garde ton point de départ visible. Enlever un nombre négatif revient à ajouter : 3 − (−2) = 3 + 2 = +5 pas à droite.',
    ],
    deeperNote: 'En 3D, un ordinateur utilise simplement trois lignes comme celle-ci, croisées au point zéro. Garder toujours le même sens évite qu’un personnage recule quand on appuie à droite.',
    exercises: {
      '01a-1': {
        prompt: 'Va de −2 à +3. Glisse le point orange sur la cible (ou utilise +), puis écris le déplacement.',
        unit: 'pas',
        hints: [
          'Regarde le sens d’abord : +3 est à droite de −2, donc la réponse est positive.',
          'Calcule cible − départ = 3 − (−2). Il y a 2 pas jusqu’à 0, puis 3 pas jusqu’à +3.',
        ],
        solution: [
          'Départ = −2 et cible = +3.',
          'Δx = cible − départ = 3 − (−2).',
          'Enlever −2 revient à ajouter 2 : 3 + 2 = +5 pas à droite.',
        ],
      },
      '01a-2': {
        prompt: 'Un point part de 4 et va à −1. Quel est son déplacement ?',
        unit: 'pas',
        hints: [
          'De 4 vers −1, tu vas à gauche. Utilise le bouton ± pour mettre un signe moins.',
          'Calcule cible − départ = −1 − 4.',
        ],
        solution: [
          'Départ = 4, cible = −1.',
          'Δx = −1 − 4 = −5 (5 pas à gauche).',
        ],
        variants: {
          v1: {
            prompt: 'Un point part de 3 et va à −2. Quel est son déplacement ?',
            solution: ['Δx = −2 − 3 = −5 (5 pas à gauche).'],
          },
          v2: {
            prompt: 'Un point part de −4 et va à 2. Quel est son déplacement ?',
            solution: ['Δx = 2 − (−4) = +6 (6 pas à droite).'],
          },
        },
      },
      '01a-3': {
        prompt: 'Un point avance de +4 pas à droite et arrive à 1. D’où est-il parti ?',
        hints: [
          'Pour revenir en arrière, fais 4 pas à gauche depuis 1.',
          'Calcule départ = arrivée − déplacement = 1 − 4.',
        ],
        solution: [
          'On sait que départ + 4 = 1.',
          'On enlève 4 : départ = 1 − 4 = −3.',
          'Vérification : −3 + 4 = 1.',
        ],
        variants: {
          v1: {
            prompt: 'Un point avance de +3 pas à droite et arrive à −1. D’où est-il parti ?',
            solution: ['départ = −1 − 3 = −4. Vérification : −4 + 3 = −1.'],
          },
          v2: {
            prompt: 'Un point recule de −3 pas à gauche et arrive à 1. D’où est-il parti ?',
            solution: ['départ = 1 − (−3) = 4. Vérification : 4 + (−3) = 1.'],
          },
        },
      },
    },
    projectStep: 'Ta position x servira à placer le repère 1 (gauche-droite) dans le projet de la pièce du chapitre 01.',
  },

  '01b': {
    title: 'Grille et paires (x, y)',
    subtitle: 'Croiser deux lignes : gauche-droite et haut-bas',
    objective: 'Placer et lire des points sur une grille plate grâce à deux nombres (x, y), sans inverser l’ordre.',
    notation: [
      { meaning: 'Ligne horizontale (trait plein) : +X va à droite' },
      { meaning: 'Ligne verticale (tirets) : +Y va en haut' },
      { meaning: 'Paire de nombres : X en premier, puis Y' },
    ],
    prediction: {
      question: 'Les points (2, 3) et (3, 2) sont-ils au même endroit sur la grille ?',
      options: {
        no: {
          label: 'Non, l’ordre des deux nombres compte',
          feedback: 'Exact ! (2, 3) va 2 à droite et 3 en haut. (3, 2) va 3 à droite et 2 en haut.',
        },
        yes: {
          label: 'Oui, les deux font 5',
          feedback: 'Chaque nombre règle une direction différente. Les échanger déplace le point à un autre endroit.',
        },
      },
      revealText: 'Lis toujours X d’abord (à plat), puis Y (en hauteur). (2, 3) est plus haut et plus à gauche que (3, 2).',
    },
    presets: {
      'p-23': 'Point (2, 3)',
      'p-32': 'Inversé (3, 2)',
      'p-q2': 'Cible (−3, 2)',
    },
    explanation: [
      'Croise une ligne X (à plat) et une ligne Y (debout) au point (0, 0). Maintenant, chaque endroit de la grille a une adresse unique : (x, y).',
      'Avance d’abord sur X, puis monte ou descends sur Y. Pense à « marcher sur le sol, puis monter à l’échelle ».',
      'Les deux lignes coupent la grille en 4 zones (quadrants). Ici, +Y va toujours vers le haut.',
    ],
    exercises: {
      '01b-1': {
        prompt: 'Place le point orange P sur la cible bleue en (−3, 2) en le glissant ou avec les boutons, puis touche Vérifier.',
        hints: [
          'Pars de (0, 0) et va 3 cases à gauche pour avoir x = −3.',
          'Ensuite, monte de 2 cases pour avoir y = 2.',
        ],
        solution: ['Mets x = −3 (3 à gauche de 0).', 'Mets y = 2 (2 au-dessus de 0).'],
      },
      '01b-2': {
        prompt: 'Pars de (1, −2). Va de 3 cases à gauche et 4 cases en haut. Quelle est la nouvelle position (x, y) ?',
        hints: [
          'Change X et Y séparément : 3 à gauche veut dire −3.',
          'x = 1 − 3 = −2. Maintenant ajoute 4 à y = −2.',
        ],
        solution: ['x = 1 − 3 = −2.', 'y = −2 + 4 = 2.', 'Nouveau point : (−2, 2).'],
        variants: {
          v1: {
            prompt: 'Pars de (−2, 3). Va de 4 cases à droite et 5 cases en bas. Écris (x, y).',
            solution: ['x = −2 + 4 = 2, y = 3 − 5 = −2 → (2, −2).'],
          },
        },
      },
      '01b-3': {
        prompt: 'Dans quel coin de la grille se trouve un point avec x négatif et y négatif, comme (−4, −1) ?',
        choices: {
          Q1: 'Quadrant I (en haut à droite)',
          Q2: 'Quadrant II (en haut à gauche)',
          Q3: 'Quadrant III (en bas à gauche)',
          Q4: 'Quadrant IV (en bas à droite)',
        },
        hints: [
          'Un x négatif est à gauche du milieu.',
          'Un y négatif est en bas du milieu.',
        ],
        solution: ['À gauche et en bas, c’est le quadrant III.'],
        variants: {
          v1: {
            prompt: 'Dans quel coin se trouve un point avec x positif et y négatif, comme (3, −4) ?',
            solution: ['À droite (+x) et en bas (−y), c’est le quadrant IV.'],
          },
        },
      },
    },
    projectStep: 'X et Y donnent la largeur et la hauteur de tes trois repères dans la pièce.',
  },

  '01c': {
    title: 'Profondeur et espace 3D',
    subtitle: 'Ajouter le troisième axe Z et changer de vue',
    objective: 'Placer un point en 3D avec (x, y, z) et utiliser les vues Face, Côté et Dessus pour voir la profondeur.',
    notation: [
      { meaning: 'Droite (axe rouge plein)', unit: 'm' },
      { meaning: 'Haut (axe vert en tirets)', unit: 'm' },
      { meaning: 'Vers toi (axe bleu en points) ; −Z va au fond de la pièce', unit: 'm' },
    ],
    prediction: {
      question: 'Deux repères sont en (1, 2, +3) et (1, 2, −3). Si tu regardes en vue de Face, que vois-tu ?',
      options: {
        overlap: {
          label: 'Ils sont l’un derrière l’autre (même X et même Y)',
          feedback: 'Exact ! La vue de face cache la profondeur Z. Passe en vue Côté ou Dessus pour voir les 6 m d’écart.',
        },
        side: {
          label: 'L’un est à 6 m à gauche de l’autre',
          feedback: 'La gauche et la droite dépendent de X, qui vaut 1 pour les deux. Z règle la profondeur.',
        },
      },
      revealText: 'La vue de face regarde vers le fond (−Z). Deux points avec le même (x, y) se cachent donc l’un l’autre.',
    },
    presets: {
      'p-near': 'Proche (1, 2, +3)',
      'p-deep': 'Au fond (1, 2, −3)',
      'p-floor': 'Au sol (2, 0, −2)',
    },
    explanation: [
      'En 3D, on ajoute un troisième nombre Z pour la profondeur : (x, y, z). Ici, +X va à droite, +Y va en haut, et +Z vient vers toi.',
      'La caméra regarde vers le fond (−Z). Donc plus tu recules un objet au fond de la pièce, plus Z est négatif.',
      'Une seule image plate cache toujours un axe. Utilise les boutons Face, Côté et Dessus pour bien vérifier la place du point.',
    ],
    deeperNote: 'C’est la règle dite « de la main droite » : elle est utilisée par Three.js, OpenGL et WebGL.',
    exercises: {
      '01c-1': {
        prompt: 'Place le repère orange sur la cible bleue en (−2, 2, −1). Utilise les vues ou les boutons X/Y/Z, puis touche Vérifier.',
        hints: [
          'En vue de Face, règle d’abord X = −2 (à gauche) et Y = 2 (en haut).',
          'En vue Côté ou Dessus, règle Z = −1 (1 m vers le fond).',
        ],
        solution: ['Mets x = −2, y = 2, z = −1. Vérifie en vue Face et Côté.'],
      },
      '01c-2': {
        prompt: 'Une lampe est en (0, 1, 2). Elle recule de 4 m vers le fond (sens −Z). Quelle est sa nouvelle position (x, y, z) ?',
        hints: [
          'Seul Z change quand on recule tout droit.',
          'Calcule z = 2 − 4 = −2.',
        ],
        solution: ['X reste 0 et Y reste 1.', 'Z passe à 2 − 4 = −2.', 'Nouvelle position : (0, 1, −2).'],
        variants: {
          v1: {
            prompt: 'Une lampe part de (1, 0, −1). Elle monte de 3 m (+Y) et avance de 2 m vers toi (+Z). Écris (x, y, z).',
            solution: ['x = 1, y = 0 + 3 = 3, z = −1 + 2 = 1 → (1, 3, 1).'],
          },
        },
      },
      '01c-3': {
        prompt: 'Quels deux nombres vois-tu bouger en vue de Dessus (en regardant depuis le plafond) ?',
        choices: {
          XY: 'X et Y (hauteur)',
          XZ: 'X et Z (le sol)',
          YZ: 'Y et Z (le mur de côté)',
        },
        hints: [
          'Regarder d’en haut cache l’axe qui monte vers toi.',
          'Y est la hauteur : depuis le plafond, on voit surtout le sol.',
        ],
        solution: ['La vue de dessus montre le sol, donc X et Z.'],
        variants: {
          v1: {
            prompt: 'Quels deux nombres voit-on directement en vue de Côté (depuis +X) ?',
            solution: ['Depuis le côté, X est caché : on voit Y (hauteur) et Z (profondeur).'],
          },
        },
      },
    },
    projectStep: 'Ouvre le projet du chapitre 01 pour placer les trois repères dans la pièce et les vérifier sous chaque angle.',
  },

  '02a': {
    title: 'Fractions et taille (échelle)',
    subtitle: 'Agrandir ou rétrécir sans déformer',
    objective: 'Multiplier des longueurs par un facteur de taille s et trouver le bon rapport entre deux tailles.',
    notation: [
      { meaning: 'Facteur d’échelle (le nombre par lequel on multiplie)' },
      { meaning: 'Largeur et hauteur du rectangle', unit: 'm' },
    ],
    prediction: {
      question: 'Un rectangle de 3 × 4 est divisé par deux (s = 0,5). Que devient sa diagonale de 5 ?',
      options: {
        half: {
          label: 'Elle passe à 2,5 (deux fois plus petite)',
          feedback: 'Oui ! Quand on change l’échelle de tout l’objet par s, toutes les longueurs sont multipliées par s.',
        },
        same: {
          label: 'Elle reste à 5',
          feedback: 'Les deux côtés rétrécissent (1,5 et 2), donc la diagonale rétrécit aussi jusqu’à 2,5.',
        },
      },
      revealText: 'Multiplier l’échelle par s multiplie la largeur, la hauteur et la diagonale par s.',
    },
    presets: {
      'p-1': 'Taille normale (s = 1)',
      'p-half': 'Moitié (s = 0,5)',
      'p-15': 'Plus grand (×1,5)',
    },
    explanation: [
      'Changer l’échelle multiplie chaque côté par le même nombre s : nouvelle largeur = s × w et nouvelle hauteur = s × h.',
      'Entre 0 et 1, la forme rétrécit (ex. 0,5 = moitié). Au-dessus de 1, elle grandit. Attention : la surface grandit plus vite (elle est multipliée par s²).',
    ],
    exercises: {
      '02a-1': {
        prompt: 'Une porte mesure 2 m de large. On la multiplie par s = 1,5. Quelle est sa nouvelle largeur en mètres ?',
        unit: 'm',
        hints: ['Multiplie la largeur par 1,5 : 2 × 1,5.', '1,5 fois 2, c’est 2 plus la moitié de 2 (1), donc 3.'],
        solution: ['w′ = 2 × 1,5 = 3 m.'],
      },
      '02a-2': {
        prompt: 'Une poutre de 4 m doit mesurer 1 m. Par quel nombre s faut-il la multiplier ?',
        hints: ['Divise la nouvelle taille par l’ancienne : s = nouveau / ancien.', '1 ÷ 4 = 0,25.'],
        solution: ['s = 1 / 4 = 0,25.'],
        variants: {
          v1: {
            prompt: 'Une poutre de 5 m doit mesurer 2 m. Quel est le facteur s ?',
            solution: ['s = 2 / 5 = 0,4.'],
          },
        },
      },
      '02a-3': {
        prompt: 'Tu doubles la largeur et la hauteur d’un carreau (s = 2). Sa surface est combien de fois plus grande ?',
        hints: ['Surface = largeur × hauteur. Double les deux.', '(2w) × (2h) = 4 × w × h.'],
        solution: ['Doubler les côtés multiplie la surface par 2² = 4.'],
        variants: {
          v1: {
            prompt: 'Tu triples la largeur et la hauteur d’un carré (s = 3). Sa surface est combien de fois plus grande ?',
            solution: ['3² = 9 fois plus grande.'],
          },
        },
      },
    },
    projectStep: 'L’échelle garde les bonnes proportions de ta règle 3–4–5 dans le projet du chapitre 02.',
  },

  '02b': {
    title: 'Équations simples',
    subtitle: 'Retrouver un nombre manquant',
    objective: 'Isoler un nombre inconnu en faisant les opérations dans le sens inverse, des deux côtés.',
    notation: [
      { meaning: 'Avancement entre 0 (début) et 1 (fin)' },
      { meaning: 'Nombre inconnu que l’on cherche' },
    ],
    prediction: {
      question: 'Dans 2x + 3 = 11, quelle est la première étape simple pour isoler 2x ?',
      options: {
        sub: {
          label: 'Enlever 3 des deux côtés',
          feedback: 'Oui ! Tu obtiens 2x = 8, puis tu divises par 2 pour trouver x = 4.',
        },
        div: {
          label: 'Diviser seulement 11 par 2',
          feedback: 'Une équation est comme une balance : fais toujours la même chose des deux côtés.',
        },
      },
      revealText: 'Garde la balance en équilibre : enlève 3 des deux côtés, puis divise par 2.',
    },
    presets: {
      'p-1': 'w = 4, h = 3',
      'p-2': 'w = 2, h = 5',
    },
    explanation: [
      'Une équation dit que deux côtés sont égaux. Si tu ajoutes, enlèves ou divises par le même nombre des deux côtés, ça reste égal.',
      'Pour trouver une hauteur h à partir de la surface A = w × h, divise par w : h = A / w. C’est très utile pour placer un objet à mi-chemin.',
    ],
    exercises: {
      '02b-1': {
        prompt: 'Un rectangle a une largeur w = 4 m et une surface A = 20 m². Trouve la hauteur h dans 4 × h = 20.',
        unit: 'm',
        hints: ['Divise les deux côtés par 4.', '20 ÷ 4 = 5.'],
        solution: ['h = 20 / 4 = 5 m.'],
      },
      '02b-2': {
        prompt: 'Trouve x dans : 3x − 4 = 11.',
        hints: ['Ajoute 4 des deux côtés : 3x = 15.', 'Divise 15 par 3.'],
        solution: ['3x = 15 → x = 5.'],
        variants: {
          v1: {
            prompt: 'Trouve x dans : 2x + 5 = 17.',
            solution: ['2x = 12 → x = 6.'],
          },
        },
      },
      '02b-3': {
        prompt: 'Un curseur déplace un point avec x = 2 + 8t. Quelle valeur de t donne x = 6 ?',
        hints: ['Remplace x par 6 : 6 = 2 + 8t.', 'Enlève 2 : 4 = 8t, puis divise par 8.'],
        solution: ['4 = 8t → t = 4/8 = 0,5 (juste au milieu).'],
        variants: {
          v1: {
            prompt: 'Avec x = 2 + 8t, quelle valeur de t donne x = 4 ?',
            solution: ['2 = 8t → t = 0,25.'],
          },
        },
      },
    },
    projectStep: 'Savoir trouver une inconnue aide à choisir les bons côtés pour obtenir une diagonale précise.',
  },

  '02c': {
    title: 'Pythagore et distance',
    subtitle: 'Mesurer la ligne droite en diagonale',
    objective: 'Calculer la diagonale d’un rectangle et la distance entre deux points avec Pythagore.',
    notation: [
      { meaning: 'Longueur de la diagonale (ligne droite)', unit: 'm' },
      { meaning: 'Racine carrée : le nombre positif qui, multiplié par lui-même, donne le résultat' },
    ],
    prediction: {
      question: 'Un rectangle fait 3 m de large et 4 m de haut. Sa diagonale mesure 7 m ou 5 m ?',
      options: {
        '5': {
          label: '5 m (plus court que faire le tour)',
          feedback: 'Bravo ! 3² + 4² = 9 + 16 = 25, et √25 = 5.',
        },
        '7': {
          label: '7 m (3 + 4)',
          feedback: '3 + 4, c’est marcher le long des deux bords. Couper en ligne droite est plus court : 5 m.',
        },
      },
      revealText: 'Additionne d’abord les carrés des deux côtés (9 + 16 = 25), puis prends la racine carrée (5).',
    },
    presets: {
      'p-345': 'Triangle 3–4–5',
      'p-11': 'Carré 1 × 1',
      'p-68': 'Échelle 1,5 (4,5 × 6)',
    },
    explanation: [
      'Couper un rectangle en deux donne un triangle avec un angle droit. La surface des deux petits carrés ensemble égale celle du grand carré sur la diagonale : d² = w² + h².',
      'Étape 1 : mets chaque côté au carré. Étape 2 : additionne. Étape 3 : prends la racine carrée à la fin.',
    ],
    exercises: {
      '02c-1': {
        prompt: 'Règle le rectangle sur w = 3, h = 4 et échelle = 1. Quelle est la longueur de la diagonale d ?',
        unit: 'm',
        hints: ['Mets au carré : 3² = 9 et 4² = 16.', 'Additionne : 9 + 16 = 25, puis prends √25.'],
        solution: ['d = √(3² + 4²) = √(9 + 16) = √25 = 5 m.'],
      },
      '02c-2': {
        prompt: 'Trouve la distance entre le point A(1, 2) et le point B(7, 10).',
        hints: ['Trouve les écarts : Δx = 7 − 1 = 6 et Δy = 10 − 2 = 8.', 'Calcule √(6² + 8²) = √(36 + 64).'],
        solution: ['Δx = 6, Δy = 8. d = √(36 + 64) = √100 = 10.'],
        variants: {
          v1: {
            prompt: 'Trouve la distance entre A(−1, 0) et B(2, 4).',
            solution: ['Δx = 3, Δy = 4 → d = √25 = 5.'],
          },
        },
      },
      '02c-3': {
        prompt: 'Une rampe a une diagonale de 5 m et une hauteur de 3 m. Quelle est sa largeur w au sol ?',
        unit: 'm',
        hints: ['Écris w² + 3² = 5², donc w² + 9 = 25.', 'Enlève 9 : w² = 16, puis prends √16.'],
        solution: ['w = √(25 − 9) = √16 = 4 m.'],
        variants: {
          v1: {
            prompt: 'Une échelle de 10 m monte à 8 m sur un mur. À quelle distance du mur est son pied ?',
            solution: ['w = √(100 − 64) = √36 = 6 m.'],
          },
        },
      },
    },
    projectStep: 'Construis et vérifie la règle 3–4–5 dans le projet du chapitre 02.',
  },

  '03a': {
    title: 'Degrés et radians',
    subtitle: 'Deux façons de mesurer un tour',
    objective: 'Passer facilement des degrés aux radians, et comprendre pourquoi le code préfère les radians.',
    notation: [
      { meaning: 'Angle tourné dans le sens inverse des aiguilles, depuis +X', unit: '° ou rad' },
      { meaning: 'Nombre pi (environ 3,14159)' },
    ],
    prediction: {
      question: 'Un demi-tour vaut 180° (ou π radians). Combien vaut un quart de tour de 90° en radians ?',
      options: {
        pi2: {
          label: 'π / 2 (environ 1,571 rad)',
          feedback: 'Bravo ! 90° est la moitié de 180°, donc la moitié de π.',
        },
        pi: {
          label: 'π (environ 3,142 rad)',
          feedback: 'π, c’est un demi-tour (180°). Pour 90°, on prend la moitié : π / 2.',
        },
      },
      revealText: 'Un tour complet vaut 360° = 2π radians. Un demi-tour vaut 180° = π radians.',
    },
    presets: {
      'u-90': '90° (π/2)',
      'u-180': '180° (π)',
      'u-270': '270° (3π/2)',
    },
    explanation: [
      'Les degrés coupent un cercle en 360 parts : c’est facile à lire pour nous. En code, on utilise les radians : un tour complet vaut 2π.',
      'Pour passer en radians : rad = deg × (π / 180). Pour revenir en degrés : deg = rad × (180 / π).',
    ],
    exercises: {
      '03a-1': {
        prompt: 'Convertis 180° en radians (arrondi à 3 chiffres après la virgule).',
        unit: 'rad',
        hints: ['180° vaut exactement π radians.', 'π vaut environ 3,14159, soit 3,142.'],
        solution: ['180° = π ≈ 3,142 rad.'],
      },
      '03a-2': {
        prompt: 'Convertis π / 4 radians en degrés.',
        unit: '°',
        hints: ['Multiplie par 180 / π.', '180 ÷ 4 = 45.'],
        solution: ['(π / 4) × (180 / π) = 45°.'],
        variants: {
          v1: {
            prompt: 'Convertis π / 3 radians en degrés.',
            solution: ['180 / 3 = 60°.'],
          },
        },
      },
      '03a-3': {
        prompt: 'Un bras tourne de −90° (sens des aiguilles). Quel angle entre 0° et 360° pointe exactement pareil ?',
        unit: '°',
        hints: ['Ajoute un tour complet (360°).', '−90 + 360 = 270.'],
        solution: ['−90° + 360° = 270°.'],
        variants: {
          v1: {
            prompt: 'Un bras tourne de 450°. Quel angle entre 0° et 360° pointe pareil ?',
            solution: ['450° − 360° = 90°.'],
          },
        },
      },
    },
    projectStep: 'L’angle décide où se trouve ton point sur le cercle dans le projet du chapitre 03.',
  },

  '03b': {
    title: 'Sinus et cosinus',
    subtitle: 'Lire X et Y sur un bras qui tourne',
    objective: 'Savoir que cos(θ) donne la position X (à plat) et sin(θ) donne la position Y (en hauteur) sur un cercle de rayon 1.',
    notation: [
      { meaning: 'Position horizontale (X) sur le cercle de rayon 1' },
      { meaning: 'Position verticale (Y) sur le cercle de rayon 1' },
    ],
    prediction: {
      question: 'Quand le bras pointe tout droit vers le haut (90°), combien valent cos(90°) et sin(90°) ?',
      options: {
        '01': {
          label: 'cos(90°) = 0 et sin(90°) = 1',
          feedback: 'Oui ! Tout en haut du cercle, X vaut 0 et Y vaut 1.',
        },
        '10': {
          label: 'cos(90°) = 1 et sin(90°) = 0',
          feedback: 'Ça, c’est à 0° (tout à droite). À 90°, le bout du bras est en (0, 1).',
        },
      },
      revealText: 'Retiens : cosinus = X (gauche-droite), sinus = Y (haut-bas).',
    },
    presets: {
      's-0': '0°',
      's-60': '60°',
      's-180': '180°',
    },
    explanation: [
      'Imagine un cercle de rayon 1 centré en (0, 0). Pour n’importe quel angle θ, le bout du bras est simplement à la position (cos θ, sin θ).',
      'Quand tu fais tourner le bras, les deux vagues à droite dessinent simplement la valeur de cos(θ) et de sin(θ).',
    ],
    exercises: {
      '03b-1': {
        prompt: 'Combien vaut sin(90°) ?',
        hints: ['sin donne la hauteur Y.', 'À 90°, le point est tout en haut : (0, 1).'],
        solution: ['sin(90°) = 1.'],
      },
      '03b-2': {
        prompt: 'Écris (cos 180°, sin 180°).',
        hints: ['180° pointe tout à gauche.', 'Sur le cercle de rayon 1, c’est le point (−1, 0).'],
        solution: ['cos(180°) = −1, sin(180°) = 0.'],
        variants: {
          v1: {
            prompt: 'Écris (cos 270°, sin 270°).',
            solution: ['270° pointe tout en bas : (0, −1).'],
          },
        },
      },
      '03b-3': {
        prompt: 'Pour n’importe quel angle θ, combien vaut cos²(θ) + sin²(θ) ?',
        hints: ['Le bras fait un triangle rectangle avec cos(θ) et sin(θ).', 'Son rayon vaut 1, donc 1² = 1.'],
        solution: ['Grâce à Pythagore, x² + y² = r² = 1.'],
        variants: {
          v1: {
            prompt: 'Combien vaut cos²(37°) + sin²(37°) ?',
            solution: ['Pour tout angle, cos²θ + sin²θ = 1.'],
          },
        },
      },
    },
    projectStep: 'Comme cos²θ + sin²θ = 1, multiplier par r garde le point bien collé au cercle.',
  },

  '03c': {
    title: 'Bouger en cercle',
    subtitle: 'Tourner avec n’importe quel rayon r',
    objective: 'Calculer la position (x, y) sur un cercle de rayon r et vérifier que la distance au centre ne change pas.',
    notation: [
      { meaning: 'Rayon du cercle (distance entre le centre et le point)', unit: 'm' },
    ],
    prediction: {
      question: 'Un satellite tourne sur un cercle de rayon r = 3 m. À θ = 0°, où est-il ?',
      options: {
        '30': {
          label: '(3, 0)',
          feedback: 'Oui ! x = 3 × cos(0°) = 3 et y = 3 × sin(0°) = 0.',
        },
        '03': {
          label: '(0, 3)',
          feedback: '(0, 3), c’est à 90° (en haut). À 0°, il démarre à droite sur +X.',
        },
      },
      revealText: 'Multiplie simplement le cercle de rayon 1 par r : (r cos θ, r sin θ).',
    },
    presets: {
      'c-1': 'r = 4, θ = 0°',
      'c-2': 'r = 4, θ = 60°',
      'c-3': 'r = 3, θ = 90°',
    },
    explanation: [
      'Pour un cercle de rayon r, il suffit de multiplier par r : x = r × cos(θ) et y = r × sin(θ).',
      'À chaque angle, la distance au centre reste exactement égale à r : √(x² + y²) = r. Le point ne s’éloigne jamais.',
    ],
    exercises: {
      '03c-1': {
        prompt: 'Un point tourne avec r = 4. À θ = 60°, cos(60°) = 0,5. Quelle est sa position X ?',
        hints: ['Utilise x = r × cos(θ).', '4 × 0,5 = 2.'],
        solution: ['x = 4 × 0,5 = 2.'],
      },
      '03c-2': {
        prompt: 'Une caméra tourne autour de (0, 0) avec un rayon r = 5. Où est-elle à θ = 270° ?',
        hints: ['cos(270°) = 0 et sin(270°) = −1.', 'Multiplie chaque nombre par 5.'],
        solution: ['(5 × 0, 5 × (−1)) = (0, −5).'],
        variants: {
          v1: {
            prompt: 'Une caméra tourne avec r = 3. Écris (x, y) à θ = 180°.',
            solution: ['(−3, 0).'],
          },
        },
      },
      '03c-3': {
        prompt: 'Pour tourner autour du centre (2, 1) avec un rayon 3, où est le point à θ = 90° ?',
        hints: ['Ajoute la position du centre : x = 2 + r cos θ, y = 1 + r sin θ.', 'À 90°, le décalage est (0, 3). Ajoute-le à (2, 1).'],
        solution: ['x = 2 + 0 = 2, y = 1 + 3 = 4 → (2, 4).'],
        variants: {
          v1: {
            prompt: 'Tourne autour de (1, −2) avec un rayon 4. Où est le point à θ = 0° ?',
            solution: ['(1 + 4, −2 + 0) = (5, −2).'],
          },
        },
      },
    },
    projectStep: 'Vérifie que ton point garde toujours le même rayon dans le projet du chapitre 03.',
  },

  '04a': {
    title: 'Points et déplacements',
    subtitle: 'Un endroit n’est pas une flèche',
    objective: 'Faire la différence entre un point fixe et un vecteur (une flèche), et calculer v = B − A et B = A + v.',
    notation: [
      { meaning: 'Points : des endroits précis, posés dans l’espace' },
      { meaning: 'Vecteur : une flèche de déplacement (on peut la glisser ailleurs)' },
    ],
    prediction: {
      question: 'On a deux flèches : de A(−2, 1) à B(1, 3), et de C(0, 0) à D(3, 2). Sont-elles égales ?',
      options: {
        yes: {
          label: 'Oui, les deux valent (3, 2)',
          feedback: 'Bravo ! Les deux vont 3 à droite et 2 en haut. Une flèche dit seulement le sens et la longueur, pas où elle commence.',
        },
        no: {
          label: 'Non, elles ne partent pas du même endroit',
          feedback: 'Les points ont une place fixe, mais une flèche mesure seulement l’écart B − A. Les deux valent (3, 2).',
        },
      },
      revealText: 'Enlève le départ de l’arrivée : B − A = (1 − (−2), 3 − 1) = (3, 2).',
    },
    presets: {
      'p-1': 'A(−2, 1) + (3, 2)',
      'p-2': 'Glisser vers A(0, 0)',
    },
    explanation: [
      'Un point répond à la question : « Où suis-je ? » Une flèche (vecteur) répond à : « De combien dois-je bouger ? »',
      'Deux points soustraits donnent une flèche (v = B − A). Un point plus une flèche donne un nouveau point (B = A + v).',
    ],
    exercises: {
      '04a-1': {
        prompt: 'Trouve la flèche (vecteur) qui va de A(−2, 1) à B(1, 3).',
        hints: ['Fais arrivée − départ : B − A.', 'vx = 1 − (−2) = 3, vy = 3 − 1 = 2.'],
        solution: ['v = (1 − (−2), 3 − 1) = (3, 2).'],
      },
      '04a-2': {
        prompt: 'Déplace le point A(2, −1) avec la flèche v = (−4, 3). Où arrives-tu ?',
        hints: ['Additionne chaque nombre : B = A + v.', '2 + (−4) = −2 et −1 + 3 = 2.'],
        solution: ['B = (−2, 2).'],
        variants: {
          v1: {
            prompt: 'Déplace A(−1, 4) avec v = (3, −2). Écris le point B.',
            solution: ['B = (2, 2).'],
          },
        },
      },
      '04a-3': {
        prompt: 'Quelle flèche ramène de B(1, 3) vers A(−2, 1) ?',
        hints: ['Retourner une flèche change le signe de chaque nombre.', 'A − B = (−2 − 1, 1 − 3).'],
        solution: ['A − B = (−3, −2).'],
        variants: {
          v1: {
            prompt: 'Si v = (5, −1) va de P à Q, quelle flèche revient de Q à P ?',
            solution: ['−v = (−5, 1).'],
          },
        },
      },
    },
    projectStep: 'Pour aller vers une cible au chapitre 04, on commence par calculer versCible = cible − position.',
  },

  '04b': {
    title: 'Additionner et agrandir',
    subtitle: 'Mettre des flèches bout à bout',
    objective: 'Additionner des vecteurs et les multiplier par un nombre positif, petit ou négatif.',
    notation: [
      { meaning: 'Somme des deux trajets (bout à bout)' },
      { meaning: 'Flèche u multipliée par k (elle se retourne si k est négatif)' },
    ],
    prediction: {
      question: 'Si tu multiplies une flèche u par k = −2, que devient-elle ?',
      options: {
        opp: {
          label: 'Deux fois plus longue, dans le sens inverse',
          feedback: 'Oui ! Le 2 double la longueur, et le signe − retourne la flèche en sens opposé.',
        },
        short: {
          label: 'Plus courte de 2 unités, dans le même sens',
          feedback: 'On multiplie chaque nombre, on ne soustrait pas 2 à la longueur.',
        },
      },
      revealText: 'k × (ux, uy) = (k·ux, k·uy). Un nombre k négatif inverse le sens.',
    },
    presets: {
      'a-1': 'u + v',
      'a-2': '2u + v',
      'a-3': '−u (inverser)',
    },
    explanation: [
      'Suivre u puis suivre v te mène au même endroit que la flèche u + v = (ux + vx, uy + vy). L’ordre ne change rien.',
      'Multiplier par k change la longueur de la flèche. Dans un jeu, on multiplie la vitesse par le temps d’une image.',
    ],
    exercises: {
      '04b-1': {
        prompt: 'Additionne u = (2, 1) et v = (1, 2). Écris u + v.',
        hints: ['Additionne les x : 2 + 1.', 'Additionne les y : 1 + 2.'],
        solution: ['u + v = (3, 3).'],
      },
      '04b-2': {
        prompt: 'Calcule 2u + v avec u = (2, −1) et v = (−1, 4).',
        hints: ['Double d’abord u : 2u = (4, −2).', 'Puis ajoute (−1, 4) : (4 − 1, −2 + 4).'],
        solution: ['2u = (4, −2) ; (4 − 1, −2 + 4) = (3, 2).'],
        variants: {
          v1: {
            prompt: 'Calcule 3u + v avec u = (1, 2) et v = (−2, −1).',
            solution: ['(3, 6) + (−2, −1) = (1, 5).'],
          },
        },
      },
      '04b-3': {
        prompt: 'Un bateau avance à u = (3, 0) dans un courant v = (0, −4). Quel est son déplacement total en 1 seconde ?',
        hints: ['Additionne les deux flèches.', 'Sa vitesse totale sera √(3² + (−4)²) = 5 m/s.'],
        solution: ['(3, 0) + (0, −4) = (3, −4).'],
        variants: {
          v1: {
            prompt: 'Multiplie la vitesse (3, −4) par un temps de 0,5 s. Quel déplacement obtiens-tu ?',
            solution: ['0,5 × (3, −4) = (1,5, −2).'],
          },
        },
      },
    },
    projectStep: 'Multiplier la direction par un petit pas évite de dépasser la cible.',
  },

  '04c': {
    title: 'Longueur et direction',
    subtitle: 'Rendre une flèche de longueur 1 (normaliser)',
    objective: 'Calculer la longueur d’un vecteur, le ramener à une longueur de 1, et comprendre pourquoi (0, 0, 0) n’a pas de direction.',
    notation: [
      { meaning: 'Longueur de la flèche v', unit: 'unités' },
      { meaning: 'Même direction que v, mais ramenée à la longueur 1' },
    ],
    prediction: {
      question: 'La flèche v = (3, 4, 0) a une longueur de 5. Que se passe-t-il si on divise chaque nombre par 5 ?',
      options: {
        unit: {
          label: 'Elle garde le même sens et sa longueur devient 1 : (0,6, 0,8, 0)',
          feedback: 'Bravo ! 0,6² + 0,8² + 0² = 0,36 + 0,64 = 1.',
        },
        zero: {
          label: 'Tous les nombres deviennent 0',
          feedback: '3/5 = 0,6 et 4/5 = 0,8. La direction reste exactement la même.',
        },
      },
      revealText: '9 + 16 + 0 = 25, donc longueur = 5. Diviser par 5 donne la direction pure (0,6, 0,8, 0).',
    },
    presets: {
      'n-ref': 'Exemple (3, 4, 0)',
      'n-3d': 'En 3D (0, −3, 4)',
      'n-zero': 'Zéro (0, 0, 0)',
    },
    explanation: [
      'Une flèche contient deux infos : sa direction et sa longueur. Pour v = (3, 4, 0), on fait 3² + 4² + 0² = 25, donc la longueur vaut √25 = 5.',
      'Normaliser, c’est diviser chaque nombre par cette longueur pour obtenir une flèche de longueur 1 : (0,6, 0,8, 0). Ensuite, on peut lui donner la vitesse qu’on veut !',
      'Attention à (0, 0, 0) : sa longueur est 0. On ne peut pas diviser par 0, et une flèche nulle ne pointe vers rien.',
    ],
    exercises: {
      '04c-1': {
        prompt: 'Ramène la flèche 3D (0, −3, 4) à la longueur 1 (normalise-la).',
        hints: [
          'Trouve d’abord la longueur : √(0² + (−3)² + 4²) = √25 = 5.',
          'Divise chaque nombre par 5, en gardant le signe moins sur y.',
        ],
        solution: [
          'Carrés : 0 + 9 + 16 = 25 → longueur = 5.',
          'On divise par 5 : (0, −0,6, 0,8).',
        ],
      },
      '04c-2': {
        prompt: 'Pourquoi le vecteur zéro (0, 0, 0) n’a-t-il pas de direction ?',
        choices: {
          undefined: 'Sa longueur est 0 : on ne peut pas diviser par 0, et il ne pointe nulle part',
          one: 'Sa direction vaut toujours (1, 0, 0)',
          zero: 'Sa direction vaut (0, 0, 0)',
        },
        hints: [
          'Quelle est la longueur de (0, 0, 0) ?',
          'Une direction doit avoir une longueur de 1, et 0 ÷ 0 est impossible.',
        ],
        solution: ['La longueur vaut 0. Un bon programme vérifie ça avant de diviser, pour éviter une erreur.'],
        variants: {
          v1: {
            prompt: 'Ton personnage est déjà sur la cible : versCible = (0, 0, 0). Que doit faire le code ?',
            choices: {
              guard: 'Voir que la longueur est presque 0, ne pas diviser et arrêter de bouger',
              divide: 'Diviser 0 par 0 quand même',
              right: 'Renvoyer (1, 0, 0) pour glisser à droite',
            },
            solution: ['Il faut tester si la longueur est proche de 0 avant de diviser, puis stopper le mouvement.'],
          },
        },
      },
      '04c-3': {
        prompt: 'Avance de 10 unités dans la direction de v = (3, 4, 0). Écris le déplacement (x, y, z).',
        hints: [
          'Pars de la direction de longueur 1 : (0,6, 0,8, 0).',
          'Multiplie chaque nombre par 10.',
        ],
        solution: [
          'Direction : v̂ = (0,6, 0,8, 0).',
          '10 × v̂ = (6, 8, 0).',
        ],
        variants: {
          v1: {
            prompt: 'Avance de 15 unités dans la direction de v = (3, 4, 0). Écris (x, y, z).',
            solution: ['15 × (0,6, 0,8, 0) = (9, 12, 0).'],
          },
          v2: {
            prompt: 'Avance de 2,5 unités dans la direction de v = (3, 4, 0). Écris (x, y, z).',
            solution: ['2,5 × (0,6, 0,8, 0) = (1,5, 2, 0).'],
          },
        },
      },
    },
    projectStep: 'Termine le projet du chapitre 04 pour avancer à vitesse fixe sans dépasser la cible.',
  },
};
