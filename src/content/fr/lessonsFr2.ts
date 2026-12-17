import type { LessonTranslation } from '../localize';

export const LESSONS_FR_2: Record<string, LessonTranslation> = {
  '05a': {
    title: 'Produit scalaire et angle',
    subtitle: 'Savoir si deux flèches vont dans le même sens',
    objective: 'Calculer le produit scalaire et lire son signe : même côté (+), angle droit (0) ou sens opposé (−).',
    notation: [
      { meaning: 'Produit scalaire (donne un seul nombre, pas une flèche)' },
    ],
    prediction: {
      question: 'Quand deux flèches forment un angle droit (90°), combien vaut leur produit scalaire ?',
      options: {
        '0': {
          label: '0',
          feedback: 'Oui ! Comme cos(90°) = 0, deux flèches à angle droit donnent toujours 0.',
        },
        '1': {
          label: '1',
          feedback: '1, c’est quand elles pointent pareil (et ont longueur 1). À 90°, on obtient 0.',
        },
      },
      revealText: 'a · b = ax·bx + ay·by + az·bz.',
    },
    presets: {
      'd-acute': 'Même côté (+)',
      'd-perp': 'Angle droit 90° (0)',
      'd-opp': 'Sens opposé (−)',
    },
    explanation: [
      'Le produit scalaire donne un seul nombre : multiplie les x entre eux, les y entre eux, puis additionne : a · b = ax·bx + ay·by.',
      'Son signe est super pratique : positif = même côté, zéro = angle droit (90°), négatif = dos à dos.',
    ],
    exercises: {
      '05a-1': {
        prompt: 'Calcule le produit scalaire de a = (3, 2) et b = (4, 0).',
        hints: ['Multiplie les x (3 × 4) et les y (2 × 0).', 'Additionne : 12 + 0 = 12.'],
        solution: ['a · b = 3 × 4 + 2 × 0 = 12.'],
      },
      '05a-2': {
        prompt: 'Calcule a · b pour a = (2, −3) et b = (3, 2).',
        hints: ['2 × 3 = 6 et (−3) × 2 = −6.', 'Additionne 6 + (−6).'],
        solution: ['6 − 6 = 0 : les deux flèches forment un angle droit !'],
        variants: {
          v1: {
            prompt: 'Calcule a · b pour a = (1, −2) et b = (4, 2).',
            solution: ['4 − 4 = 0 (angle droit).'],
          },
        },
      },
      '05a-3': {
        prompt: 'Le sol regarde vers le haut (0, 1, 0). Une lampe éclaire depuis dessous (0, −1, 0). Le résultat n̂ · L̂ est-il positif, nul ou négatif ?',
        choices: {
          pos: 'Positif (éclairé par-dessus)',
          zero: 'Zéro (lumière rasante)',
          neg: 'Négatif (derrière le sol)',
        },
        hints: ['Calcule 0×0 + 1×(−1) + 0×0.', 'Un nombre négatif veut dire que la lumière est derrière la face.'],
        solution: ['n̂ · L̂ = −1 < 0 : la face ne reçoit pas de lumière (on garde 0).'],
        variants: {
          v1: {
            prompt: 'Et si la lumière arrive de côté (1, 0, 0) sur un sol qui regarde en haut (0, 1, 0) ?',
            solution: ['(0, 1, 0) · (1, 0, 0) = 0 (lumière rasante à 90°).'],
          },
        },
      },
    },
    projectStep: 'Pour éclairer une face, on utilise max(0, n̂ · L̂).',
  },

  '05b': {
    title: 'Projection (ombre d’une flèche)',
    subtitle: 'Trouver l’ombre d’une flèche sur une autre',
    objective: 'Projeter une flèche a sur une flèche b (comme son ombre au soleil) et éviter b = (0, 0, 0).',
    notation: [
      { meaning: 'L’ombre de la flèche a posée tout droit sur la ligne de b' },
    ],
    prediction: {
      question: 'On projette a = (3, 4) sur l’axe X b = (1, 0). Quelle est son ombre ?',
      options: {
        '30': {
          label: '(3, 0)',
          feedback: 'Oui ! L’ombre tombe tout droit sur l’axe X : on garde seulement x = 3.',
        },
        '04': {
          label: '(0, 4)',
          feedback: '(0, 4), c’est l’ombre sur l’axe Y (vertical).',
        },
      },
      revealText: 'proj_b(a) = ((a · b) / (b · b)) · b.',
    },
    presets: {
      'pr-1': 'Ombre sur X',
      'pr-2': 'Ligne penchée',
    },
    explanation: [
      'Projeter a sur b, c’est comme éclairer a pile au-dessus de la ligne b et regarder son ombre. Si b a une longueur de 1, la longueur de l’ombre vaut simplement a · b.',
      'Sinon, on divise par b · b : proj_b(a) = ((a · b) / (b · b)) · b. Si b vaut (0, 0, 0), c’est impossible car on ne divise pas par 0.',
    ],
    exercises: {
      '05b-1': {
        prompt: 'Projette a = (3, 4) sur b = (1, 0). Écris le vecteur ombre (x, y).',
        hints: ['a · b = 3 et b · b = 1.', 'Multiplie 3 par (1, 0).'],
        solution: ['proj = (3 / 1) × (1, 0) = (3, 0).'],
      },
      '05b-2': {
        prompt: 'Projette a = (4, 2) sur b = (2, 0). Écris (x, y).',
        hints: ['a · b = 8 et b · b = 4.', 'L’ombre dépend de la direction de b, pas de sa taille : (8 / 4) × (2, 0) = (4, 0).'],
        solution: ['2 × (2, 0) = (4, 0).'],
        variants: {
          v1: {
            prompt: 'Projette a = (2, 4) sur b = (2, 2). Écris (x, y).',
            solution: ['a · b = 12, b · b = 8 → 1,5 × (2, 2) = (3, 3).'],
          },
        },
      },
      '05b-3': {
        prompt: 'Un joueur court vers un mur (normale n̂ = (1, 0)) avec la vitesse v = (2, 5). Si on retire la partie dans le mur v − proj_n(v), quelle vitesse reste-t-il ?',
        hints: ['proj_n(v) = (2, 0).', 'Enlève (2, 0) à (2, 5).'],
        solution: ['(2, 5) − (2, 0) = (0, 5) : le joueur glisse le long du mur.'],
        variants: {
          v1: {
            prompt: 'Avec un mur n̂ = (0, 1) et une vitesse v = (−3, 4), calcule v − proj_n(v).',
            solution: ['(−3, 4) − (0, 4) = (−3, 0).'],
          },
        },
      },
    },
    projectStep: 'La projection sépare une flèche en deux : la part face au mur et la part qui glisse le long.',
  },

  '05c': {
    title: 'Produit vectoriel et face',
    subtitle: 'Savoir de quel côté regarde un triangle',
    objective: 'Trouver la flèche qui sort d’un triangle (la normale), voir ce qui se passe quand on inverse l’ordre des coins, et repérer un triangle plat.',
    notation: [
      { meaning: 'Produit vectoriel : crée une flèche perpendiculaire à a et b' },
      { meaning: 'Normale : flèche de longueur 1 qui montre le devant du triangle' },
    ],
    prediction: {
      question: 'Un triangle A, B, C a sa flèche vers (0, 0, +1). Si tu échanges B et C, où pointe la flèche ?',
      options: {
        negz: {
          label: '(0, 0, −1), exactement de l’autre côté',
          feedback: 'Bravo ! Échanger l’ordre retourne la flèche : b × a = −(a × b).',
        },
        same: {
          label: 'Elle reste vers (0, 0, +1)',
          feedback: 'L’ordre des coins compte ! L’inverser retourne le triangle.',
        },
      },
      revealText: 'Tourner dans le sens inverse des aiguilles (CCW) pointe vers +Z. Dans le sens des aiguilles (CW), ça pointe vers −Z.',
    },
    presets: {
      'cn-ccw': 'Devant (CCW)',
      'cn-cw': 'Retourné (CW)',
      'cn-deg': 'Triangle plat',
    },
    explanation: [
      'À partir d’un triangle (A, B, C), trace deux bords depuis A : e₁ = B − A et e₂ = C − A. Leur produit vectoriel e₁ × e₂ sort tout droit de la face.',
      'Si A, B et C sont alignés sur une même droite, le triangle est tout plat (surface 0). On obtient (0, 0, 0) : il n’y a pas de normale (triangle dégénéré).',
    ],
    exercises: {
      '05c-1': {
        prompt: 'Pour A(0, 0, 0), B(1, 0, 0), C(0, 1, 0), quelle est la normale n̂ = normalize((B − A) × (C − A)) ?',
        hints: ['e₁ = (1, 0, 0) = +X et e₂ = (0, 1, 0) = +Y.', 'Avec la main droite, (+X) × (+Y) = +Z.'],
        solution: ['n = (0, 0, 1), déjà de longueur 1.'],
      },
      '05c-2': {
        prompt: 'Inverse l’ordre en A(0, 0, 0), C(0, 1, 0), B(1, 0, 0). Écris la nouvelle normale n̂.',
        hints: ['Inverser les deux bords retourne la flèche.', '(0, 1, 0) × (1, 0, 0) = (0, 0, −1).'],
        solution: ['n̂ = (0, 0, −1).'],
        variants: {
          v1: {
            prompt: 'Calcule (+Y) × (+Z).',
            solution: ['(0, 1, 0) × (0, 0, 1) = (1, 0, 0).'],
          },
        },
      },
      '05c-3': {
        prompt: 'Les points A(0, 0, 0), B(2, 0, 0) et C(5, 0, 0) sont tous sur l’axe X. Que se passe-t-il ?',
        choices: {
          deg: 'Le triangle est plat (surface 0) : il n’a pas de normale valide',
          up: 'Sa normale vaut (0, 1, 0)',
          big: 'Sa surface vaut 10',
        },
        hints: ['e₁ = (2, 0, 0) et e₂ = (5, 0, 0) vont dans le même sens.', 'Deux flèches parallèles donnent (0, 0, 0).'],
        solution: ['Trois points alignés donnent un triangle plat, impossible à normaliser.'],
        variants: {
          v1: {
            prompt: 'Et si A et B sont au même endroit : A(1, 2, 3), B(1, 2, 3), C(4, 0, 0) ?',
            solution: ['e₁ = (0, 0, 0), donc le produit vaut (0, 0, 0) : triangle plat.'],
          },
        },
      },
    },
    projectStep: 'Vérifie le sens de la normale et teste le triangle plat dans le projet du chapitre 05.',
  },

  '06a': {
    title: 'Flèches de base et grille',
    subtitle: 'Comprendre une matrice en un coup d’œil',
    objective: 'Lire les colonnes d’une matrice 2×2 comme l’endroit où arrivent î et ĵ, et calculer M · p.',
    notation: [
      { meaning: 'Les deux colonnes de la matrice : là où arrivent (1, 0) et (0, 1)' },
    ],
    prediction: {
      question: 'Une matrice envoie î = (1, 0) sur (2, 0) et ĵ = (0, 1) sur (0, 3). Où arrive p = (1, 1) ?',
      options: {
        '23': {
          label: '(2, 3)',
          feedback: 'Oui ! 1 × (2, 0) + 1 × (0, 3) = (2, 3).',
        },
        '32': {
          label: '(3, 2)',
          feedback: 'La première colonne multiplie x par 2 ; la deuxième multiplie y par 3.',
        },
      },
      revealText: 'M · (x, y) = x · î + y · ĵ.',
    },
    presets: {
      'm-id': 'Neutre (identité)',
      'm-rot': 'Tourner 90°',
      'm-shear': 'Pencher (cisaillement)',
    },
    explanation: [
      'Une matrice 2×2 déforme la grille en gardant les lignes droites et le point (0, 0) fixe. Il suffit de savoir où vont deux flèches : î (colonne 1) et ĵ (colonne 2).',
      'Ici on affiche les matrices ligne par ligne pour lire facilement. Note que Three.js range les mêmes nombres colonne par colonne en mémoire.',
    ],
    exercises: {
      '06a-1': {
        prompt: 'Avec î = (2, 0) et ĵ = (0, 1), calcule M · (2, 1).',
        hints: ['Fais 2 × (2, 0) + 1 × (0, 1).', 'x devient 4, y reste 1.'],
        solution: ['(4, 1).'],
      },
      '06a-2': {
        prompt: 'Fais tourner p = (2, 1) de 90° avec î = (0, 1) et ĵ = (−1, 0). Écris M · p.',
        hints: ['Fais 2 × (0, 1) + 1 × (−1, 0).', 'x = −1 et y = 2.'],
        solution: ['(−1, 2).'],
        variants: {
          v1: {
            prompt: 'Penche p = (1, 2) avec î = (1, 0) et ĵ = (1, 1). Écris M · p.',
            solution: ['1 × (1, 0) + 2 × (1, 1) = (3, 2).'],
          },
        },
      },
      '06a-3': {
        prompt: 'Quel point ne bouge jamais avec une matrice 2×2 ?',
        hints: ['Mets x = 0 et y = 0 dans x·î + y·ĵ.', 'Zéro fois n’importe quoi donne zéro.'],
        solution: ['L’origine (0, 0) reste toujours fixe. C’est pour ça qu’au chapitre 07 on ajoutera w.'],
        variants: {
          v1: {
            prompt: 'Où arrive toujours (0, 1) si la deuxième colonne vaut ĵ = (−2, 3) ?',
            solution: ['0 · î + 1 · ĵ = (−2, 3).'],
          },
        },
      },
    },
    projectStep: 'Les colonnes décrivent la déformation que tu vas inverser dans le projet 06.',
  },

  '06b': {
    title: 'Enchaîner deux matrices',
    subtitle: 'L’ordre se lit de droite à gauche',
    objective: 'Combiner deux matrices et voir que A · B donne souvent un autre résultat que B · A.',
    notation: [
      { meaning: 'Applique d’abord B, puis A (on lit de droite à gauche)' },
    ],
    prediction: {
      question: 'A tourne de 90° et B penche la grille. Est-ce que A · B donne toujours pareil que B · A ?',
      options: {
        no: {
          label: 'Non, changer l’ordre change souvent le résultat',
          feedback: 'Bravo ! Contrairement à 2 × 3 = 3 × 2, l’ordre compte pour les matrices.',
        },
        yes: {
          label: 'Oui, comme 2 × 3 = 3 × 2',
          feedback: 'Essaie d’inverser A·B et B·A dans la scène : le résultat change !',
        },
      },
      revealText: 'Dans A · (B · p), c’est B qui touche p en premier, puis A.',
    },
    presets: {
      'mo-ab': 'A · B (pencher → tourner)',
      'mo-ba': 'B · A (tourner → pencher)',
    },
    explanation: [
      'Écrire (A · B) · p veut dire : applique B à p d’abord, puis applique A au résultat.',
      'Comme l’ordre change tout, il faudra toujours y faire attention, surtout pour la caméra au chapitre 08.',
    ],
    exercises: {
      '06b-1': {
        prompt: 'Dans (A · B) · p, quelle transformation agit sur p en premier ?',
        choices: {
          B: 'B (la plus proche de p)',
          A: 'A (tout à gauche)',
        },
        hints: ['Regroupe en A · (B · p).', 'On calcule toujours les parenthèses d’abord.'],
        solution: ['B agit sur p en premier, puis A.'],
      },
      '06b-2': {
        prompt: 'B penche : (x, y) → (x + y, y). A tourne : (x, y) → (−y, x). Calcule A(B(1, 1)).',
        hints: ['D’abord B(1, 1) = (2, 1).', 'Ensuite A(2, 1) = (−1, 2).'],
        solution: ['B(1, 1) = (2, 1) → A(2, 1) = (−1, 2).'],
        variants: {
          v1: {
            prompt: 'Maintenant inverse l’ordre : calcule B(A(1, 1)).',
            solution: ['A(1, 1) = (−1, 1) → B(−1, 1) = (0, 1).'],
          },
        },
      },
      '06b-3': {
        prompt: 'Dans Three.js, m.multiply(b) fait m · b. Pour m · (b · p), laquelle agit en premier ?',
        choices: {
          b: 'b d’abord, puis m',
          m: 'm d’abord, puis b',
        },
        hints: ['Regarde la lettre collée à p.', 'b touche p en premier.'],
        solution: ['b agit d’abord, puis m.'],
        variants: {
          v1: {
            prompt: 'Dans clip = P × V × M × position, quelle matrice agit en premier ?',
            choices: {
              M: 'M (matrice du modèle)',
              V: 'V (matrice de la caméra)',
              P: 'P (matrice de projection)',
            },
            solution: ['M est collée à position, donc elle agit en premier.'],
          },
        },
      },
    },
    projectStep: 'Multiplier par l’inverse M⁻¹ permet de revenir au point de départ p.',
  },

  '06c': {
    title: 'Déterminant et inverse',
    subtitle: 'Surface, effet miroir et grille écrasée',
    objective: 'Calculer det(M) = ad − bc, repérer un effet miroir ou une grille écrasée, et revenir en arrière avec M⁻¹.',
    notation: [
      { meaning: 'De combien la surface d’un carré est multipliée' },
      { meaning: 'Matrice inverse pour annuler M (existe seulement si det ≠ 0)' },
    ],
    prediction: {
      question: 'Si î = (2, 0) et ĵ = (1, 0) sont toutes les deux sur l’axe X, combien vaut det(M) ?',
      options: {
        '0': {
          label: '0 : le carré est tout écrasé sur une ligne',
          feedback: 'Oui ! Plusieurs points se mélangent sur la même ligne : impossible de revenir en arrière.',
        },
        '2': {
          label: '2',
          feedback: '2 × 0 − 1 × 0 = 0. Il n’y a plus aucune hauteur, donc la surface vaut 0.',
        },
      },
      revealText: 'Quand det = 0, la matrice est écrasée (singulière) et n’a pas d’inverse.',
    },
    presets: {
      'md-scale': 'Agrandir (det = 6)',
      'md-flip': 'Miroir (det = −1)',
      'md-sing': 'Écrasée (det = 0)',
    },
    explanation: [
      'Avec î = (a, c) et ĵ = (b, d), le nombre det(M) = a·d − b·c indique si la grille grandit ou rétrécit. S’il est négatif, l’image est retournée comme dans un miroir.',
      'Si det ≠ 0, on peut inverser M pour retrouver le point de départ. Si det = 0, on ne peut pas diviser par zéro : pas d’inverse !',
    ],
    exercises: {
      '06c-1': {
        prompt: 'Calcule det(M) pour î = (2, 0) et ĵ = (0, 3).',
        hints: ['a = 2, b = 0, c = 0, d = 3.', 'ad − bc = 2 × 3 − 0 × 0.'],
        solution: ['det = 6.'],
      },
      '06c-2': {
        prompt: 'M multiplie x par 2 et y par 4 (î = (2, 0), ĵ = (0, 4)). Si M · p = (6, 8), retrouve p.',
        hints: ['Fais l’inverse : divise x par 2 et y par 4.', '(6 / 2, 8 / 4) = (3, 2).'],
        solution: ['p = (3, 2).'],
        variants: {
          v1: {
            prompt: 'Avec î = (3, 0) et ĵ = (0, −2), on a M · p = (−9, 6). Retrouve p.',
            solution: ['p = (−9 / 3, 6 / (−2)) = (−3, −3).'],
          },
        },
      },
      '06c-3': {
        prompt: 'Une matrice a î = (2, 1) et ĵ = (4, 2). Pourquoi ne peut-on PAS retrouver le point p d’origine ?',
        choices: {
          sing: 'det(M) = 0 : les deux flèches sont alignées, tout est écrasé sur une ligne',
          neg: 'det(M) est négatif',
          big: 'Les nombres sont plus grands que 1',
        },
        hints: ['Calcule 2 × 2 − 4 × 1.', 'ĵ = 2 × î, donc elles sont sur la même ligne.'],
        solution: ['det = 4 − 4 = 0 : la matrice n’a pas d’inverse.'],
        variants: {
          v1: {
            prompt: 'Un miroir (det = −1) a-t-il un inverse ?',
            choices: {
              yes: 'Oui, car det ≠ 0 (deux miroirs remettent à l’endroit)',
              no: 'Non, on ne peut jamais inverser un nombre négatif',
            },
            solution: ['Oui ! Seul det = 0 bloque l’inverse.'],
          },
        },
      },
    },
    projectStep: 'Teste une matrice inversible et une matrice écrasée dans le projet 06.',
  },

  '07a': {
    title: 'Points et directions (avec w)',
    subtitle: 'Pourquoi la 3D ajoute un 4e nombre w',
    objective: 'Savoir qu’un point a w = 1 (il bouge) et qu’une direction a w = 0 (elle ne bouge pas).',
    notation: [
      { meaning: 'Un point : il bouge quand on le déplace' },
      { meaning: 'Une direction : elle ignore le déplacement' },
    ],
    prediction: {
      question: 'Tu décales toute la scène de (+5, 0, 0). La direction du soleil (0, 1, 0, 0) doit-elle devenir (5, 1, 0, 0) ?',
      options: {
        no: {
          label: 'Non : w = 0 bloque le décalage, elle reste (0, 1, 0, 0)',
          feedback: 'Exact ! Déplacer une chaise ne change pas où est le ciel.',
        },
        yes: {
          label: 'Oui : on ajoute 5 à tout',
          feedback: 'Ajouter 5 changerait la direction du soleil. Mettre w = 0 protège les directions.',
        },
      },
      revealText: 'Dans une matrice 4×4, le décalage est multiplié par w. Avec w = 1 on ajoute t ; avec w = 0 on ajoute 0.',
    },
    presets: {
      'h-pt': 'Point (w = 1)',
      'h-dir': 'Direction (w = 0)',
    },
    explanation: [
      'Une matrice 3×3 peut tourner et agrandir, mais pas décaler un objet. On ajoute donc un 4e nombre w (matrice 4×4) pour tout faire d’un coup.',
      'Les points ont w = 1 : ils se déplacent. Les directions ont w = 0 : elles peuvent tourner, mais jamais se décaler.',
    ],
    exercises: {
      '07a-1': {
        prompt: 'Décale le point (1, 1, 0, 1) de t = (2, 1, 0). Écris le nouveau (x, y).',
        hints: ['Comme w = 1, ajoute t directement.', '(1 + 2, 1 + 1) = (3, 2).'],
        solution: ['(3, 2, 0, 1).'],
      },
      '07a-2': {
        prompt: 'Applique le même décalage t = (2, 1, 0) à la direction (1, 1, 0, 0). Écris (x, y).',
        hints: ['Regarde w : il vaut 0.', '1 + 0 × 2 = 1 et 1 + 0 × 1 = 1.'],
        solution: ['(1, 1, 0, 0) : une direction ne se décale pas.'],
        variants: {
          v1: {
            prompt: 'Applique t = (5, −3, 0) à la direction (−2, 4, 0, 0). Écris (x, y).',
            solution: ['Comme w = 0, elle ne change pas : (−2, 4).'],
          },
        },
      },
      '07a-3': {
        prompt: 'Quand tu soustrais deux points B(…, 1) − A(…, 1), combien vaut le w du résultat ?',
        hints: ['Calcule 1 − 1.', 'Le résultat est un déplacement !'],
        solution: ['1 − 1 = 0 : point − point = déplacement.'],
        variants: {
          v1: {
            prompt: 'Quand tu ajoutes un point (…, 1) et un déplacement (…, 0), combien vaut w ?',
            solution: ['1 + 0 = 1 (un nouveau point).'],
          },
        },
      },
    },
    projectStep: 'Les coins de la porte ont w = 1 pour bien suivre les déplacements de la charnière.',
  },

  '07b': {
    title: 'Déplacer, tourner, agrandir',
    subtitle: 'Comparer l’ordre T·R·S et R·T·S',
    objective: 'Voir la différence entre tourner sur place puis bouger (T·R·S) et bouger puis tourner autour du centre (R·T·S).',
    notation: [
      { meaning: 'Ordre habituel : Taille (S), puis Rotation (R), puis Déplacement (T)' },
    ],
    prediction: {
      question: 'Un objet est en (0, 0). Avec T(2, 0) · R(90°), où finit son centre ?',
      options: {
        '20': {
          label: '(2, 0) : il tourne sur place, puis va à droite',
          feedback: 'Oui ! De droite à gauche : R(90°) laisse (0, 0) sur place, puis T le déplace à (2, 0).',
        },
        '02': {
          label: '(0, 2)',
          feedback: '(0, 2), c’est avec R(90°) · T(2, 0) : il va d’abord à droite, puis tourne autour de (0, 0).',
        },
      },
      revealText: 'Bascule entre TRS et RTS dans la scène pour voir l’objet tourner sur place ou orbiter.',
    },
    presets: {
      'trs-1': 'T · R · S',
      'trs-2': 'R · T · S (orbite)',
    },
    explanation: [
      'En 3D, on utilise presque toujours l’ordre T · R · S. Lu de droite à gauche : d’abord on change la taille (S), puis on tourne sur place (R), puis on pose l’objet dans le monde (T).',
      'Inverser T et R fait tourner l’objet loin autour de (0, 0), comme la Lune autour de la Terre.',
    ],
    exercises: {
      '07b-1': {
        prompt: 'Applique T(2, 0) · R(90°) au centre (0, 0). Écris (x, y).',
        hints: ['Tourne (0, 0) d’abord → reste (0, 0).', 'Puis ajoute (2, 0).'],
        solution: ['(2, 0).'],
      },
      '07b-2': {
        prompt: 'Applique R(90°) · T(2, 0) à (0, 0). Écris (x, y).',
        hints: ['Décale (0, 0) d’abord → (2, 0).', 'Tourne (2, 0) de 90° → (0, 2).'],
        solution: ['(0, 2).'],
        variants: {
          v1: {
            prompt: 'Applique R(180°) · T(3, 0) à (0, 0). Écris (x, y).',
            solution: ['(0, 0) → (3, 0) → (−3, 0).'],
          },
        },
      },
      '07b-3': {
        prompt: 'Si tu étires un objet S(2, 1) et tu le tournes R(45°), pourquoi étirer AVANT de tourner ?',
        choices: {
          local: 'Pour étirer selon ses propres côtés, sans le pencher bizarrement',
          same: 'L’ordre entre R et S ne change rien',
        },
        hints: ['Si tu tournes d’abord, les côtés ne sont plus alignés avec X.', 'Étirer ensuite déforme la boîte en losange.'],
        solution: ['Changer la taille avant de tourner garde une forme propre.'],
        variants: {
          v1: {
            prompt: 'Quand on étire un objet de façon inégale, comment transforme-t-on ses normales ?',
            choices: {
              invt: 'Avec l’inverse transposée du bloc 3×3, puis on normalise',
              same: 'Avec la même matrice directement',
            },
            solution: ['Il faut l’inverse transposée (puis normaliser) pour qu’elles restent bien perpendiculaires.'],
          },
        },
      },
    },
    projectStep: 'L’ordre TRS sert directement à fabriquer la porte qui s’ouvre dans la leçon 07c.',
  },

  '07c': {
    title: 'Pivots et objets parents',
    subtitle: 'Ouvrir une porte sans la décrocher du mur',
    objective: 'Faire tourner un objet autour d’un point p (comme une charnière) avec T(p) · R(θ) · T(−p).',
    notation: [
      { meaning: 'Ramener le pivot à 0, tourner, puis remettre en place' },
    ],
    prediction: {
      question: 'La charnière d’une porte est en p = (2, 0). Si tu fais juste R(45°), reste-t-elle collée au mur ?',
      options: {
        drift: {
          label: 'Non : toute la porte se détache et tourne autour de (0, 0)',
          feedback: 'Oui ! Une rotation tourne toujours autour de (0, 0). Il faut d’abord amener (2, 0) en (0, 0).',
        },
        stay: {
          label: 'Oui : elle devine toute seule où est la charnière',
          feedback: 'Désactive le pivot dans la scène pour voir la porte s’éloigner du mur.',
        },
      },
      revealText: 'Décale la charnière vers 0 avec T(−p), tourne avec R(θ), puis remets-la avec T(p).',
    },
    presets: {
      'pv-on': 'Pivot ACTIVÉ (fixe)',
      'pv-off': 'Pivot DÉSACTIVÉ (dérive)',
    },
    explanation: [
      'En 3D, tourner se fait toujours autour de (0, 0). Pour tourner autour d’une charnière en p = (2, 0), on fait en 3 étapes : amener p en 0, tourner, puis remettre p à sa place.',
      'En code, c’est encore plus simple avec un groupe parent placé sur la charnière : on met la porte dedans et on tourne le groupe.',
    ],
    exercises: {
      '07c-1': {
        prompt: 'La charnière est en (2, 0) et la poignée en (4, 0) (porte de 2 m). Après +90° autour de la charnière, où est la poignée ?',
        hints: ['Ramène à 0 : (4, 0) − (2, 0) = (2, 0).', 'Tourne de 90° → (0, 2). Remets (2, 0) → (2, 2).'],
        solution: ['(4, 0) → (2, 0) → (0, 2) → (2, 2).'],
      },
      '07c-2': {
        prompt: 'Avec M = T(2, 0) · R(120°) · T(−2, 0), où arrive la charnière (2, 0) elle-même ?',
        hints: ['1 : (2, 0) − (2, 0) = (0, 0).', '2 : tourner (0, 0) donne (0, 0). 3 : + (2, 0).'],
        solution: ['Elle reste toujours en (2, 0), quel que soit l’angle.'],
        variants: {
          v1: {
            prompt: 'Charnière en (3, −1), poignée en (5, −1). Après +90° autour de la charnière, où est la poignée ?',
            solution: ['(5, −1) − (3, −1) = (2, 0) → (0, 2) → + (3, −1) = (3, 1).'],
          },
        },
      },
      '07c-3': {
        prompt: 'Quel ordre fait tourner autour du pivot p (lu de droite à gauche) ?',
        choices: {
          good: 'T(p) · R(θ) · T(−p)',
          bad1: 'T(−p) · R(θ) · T(p)',
          bad2: 'R(θ) · T(p) · T(−p)',
        },
        hints: ['Il faut d’abord envoyer p vers 0 avec T(−p).', 'T(−p) doit donc être tout à droite.'],
        solution: ['T(p) · R(θ) · T(−p).'],
        variants: {
          v1: {
            prompt: 'Que donne R(θ) · T(p) · T(−p) ?',
            choices: {
              r: 'Juste R(θ) autour de 0 (les deux T s’annulent !)',
              p: 'Une rotation autour de p',
            },
            solution: ['T(p) et T(−p) s’annulent, il ne reste que R(θ).'],
          },
        },
      },
    },
    projectStep: 'Vérifie que ta porte reste bien accrochée dans le projet 07.',
  },

  '08a': {
    title: 'Point de vue de la caméra',
    subtitle: 'Bouger le monde dans le sens inverse de la caméra',
    objective: 'Comprendre pourquoi la matrice de vue V est l’inverse de la position de la caméra.',
    notation: [
      { meaning: 'Matrice de vue (V = C⁻¹) : place tout le monde face à la caméra' },
    ],
    prediction: {
      question: 'Un arbre est en (0, 0, 0). Tu décales ta caméra de 3 m à droite en (3, 0, 0). Où vois-tu l’arbre ?',
      options: {
        left: {
          label: '3 m à gauche : (−3, 0, 0)',
          feedback: 'Oui ! Quand tu bouges la caméra à droite, tout le monde glisse à gauche dans l’image.',
        },
        right: {
          label: '3 m à droite : (+3, 0, 0)',
          feedback: 'Déplace ta tête vers la droite en fixant ton écran : l’écran part vers la gauche.',
        },
      },
      revealText: 'La caméra reste au centre de son propre repère. Donc V fait exactement l’inverse de la caméra : V = C⁻¹.',
    },
    presets: {
      'cv-0': 'Caméra au centre',
      'cv-r': 'Caméra à X = +1',
    },
    explanation: [
      'Pour dessiner plus facilement, on fait comme si la caméra était toujours en (0, 0, 0) en regardant vers −Z. Donc quand la caméra bouge, on déplace tout le reste du monde dans le sens inverse !',
    ],
    exercises: {
      '08a-1': {
        prompt: 'Un point est en (2, 0, −4). La caméra avance en (2, 0, 0). Quelle est la position X vue par la caméra ?',
        hints: ['Enlève la position de la caméra : 2 − 2.', 'Le point est pile au milieu !'],
        solution: ['x_vue = 2 − 2 = 0.'],
      },
      '08a-2': {
        prompt: 'Le point est en (1, 0, −5). La caméra est en (−2, 0, 0). Écris (x, z) vus par la caméra.',
        hints: ['Enlève la caméra : (1 − (−2), −5 − 0).', '1 + 2 = 3.'],
        solution: ['(3, −5).'],
        variants: {
          v1: {
            prompt: 'Point en (1, 0, −2), caméra en (1, 0, 3). Écris (x, z) vus par la caméra.',
            solution: ['(1 − 1, −2 − 3) = (0, −5).'],
          },
        },
      },
      '08a-3': {
        prompt: 'Si la caméra tourne de +20° à gauche, de quel angle V fait-elle tourner le monde ?',
        unit: '°',
        hints: ['V fait toujours l’inverse.', 'L’inverse de +20° est −20°.'],
        solution: ['V tourne le monde de −20° (vers la droite).'],
        variants: {
          v1: {
            prompt: 'Si la caméra tourne de −35° à droite, de quel angle V tourne-t-elle le monde ?',
            solution: ['+35°.'],
          },
        },
      },
    },
    projectStep: 'V place le cube devant la caméra dans le projet 08.',
  },

  '08b': {
    title: 'Vue plate ou perspective',
    subtitle: 'Pourquoi les objets loin semblent plus petits',
    objective: 'Comparer la vue plate (orthographique) et la perspective, et voir l’effet du zoom (FOV).',
    notation: [
      { meaning: 'Angle d’ouverture de la caméra (champ de vision)', unit: '°' },
      { meaning: 'Distances min et max visibles (0 < near < far)' },
    ],
    prediction: {
      question: 'En perspective, tu éloignes un cube deux fois plus loin (de z = −2 à z = −4). Que devient sa taille à l’écran ?',
      options: {
        half: {
          label: 'Deux fois plus petit',
          feedback: 'Oui ! On divise par la profondeur w = −z. Deux fois plus loin = deux fois plus petit.',
        },
        same: {
          label: 'Exactement la même taille',
          feedback: 'Garder la même taille, c’est la vue plate (orthographique), pas la perspective.',
        },
      },
      revealText: 'Change entre Perspective et Orthographique dans la scène pour comparer les deux.',
    },
    presets: {
      'pr-p': 'Perspective (90°)',
      'pr-o': 'Vue plate (ortho)',
      'pr-tele': 'Zoom (45°)',
    },
    explanation: [
      'La vue plate (orthographique) garde toujours la même taille, peu importe la distance. C’est parfait pour des plans.',
      'La perspective imite nos yeux : on divise x et y par la distance w = −z. Les objets loin deviennent donc plus petits.',
    ],
    exercises: {
      '08b-1': {
        prompt: 'Quelle vue garde l’arrière d’un cube aussi grand que l’avant ?',
        choices: {
          ortho: 'Orthographique (rayons parallèles)',
          persp: 'Perspective (on divise par la distance)',
        },
        hints: ['Change le sélecteur de projection au-dessus.', 'En vue plate, rien ne rétrécit avec la distance.'],
        solution: ['La vue orthographique garde les mêmes tailles.'],
      },
      '08b-2': {
        prompt: 'En perspective, passer l’angle FOV de 90° à 45° rend le cube plus grand ou plus petit ?',
        choices: {
          bigger: 'Plus grand (comme un zoom)',
          smaller: 'Plus petit (on recule)',
        },
        hints: ['Un angle plus petit cadre une plus petite zone.', 'Le cube prend donc plus de place à l’écran.'],
        solution: ['Un FOV plus petit zoome sur l’image : le cube paraît plus grand.'],
        variants: {
          v1: {
            prompt: 'Pourquoi la distance minimale near doit-elle être plus grande que 0 ?',
            choices: {
              div0: 'À z = 0, on diviserait par zéro (erreur !)',
              color: 'Sinon les couleurs s’inversent',
            },
            solution: ['Garder 0 < near < far évite toute division par zéro.'],
          },
        },
      },
      '08b-3': {
        prompt: 'Pour un écran carré avec FOV = 90°, combien vaut f = 1 / tan(FOV / 2) ?',
        hints: ['FOV / 2 = 45°.', 'tan(45°) = 1.'],
        solution: ['f = 1 / 1 = 1. C’est pour ça que 90° rend les calculs très simples !'],
        variants: {
          v1: {
            prompt: 'À la profondeur z = −2 (FOV 90°), combien vaut w ?',
            solution: ['w = −z = −(−2) = 2.'],
          },
        },
      },
    },
    projectStep: 'Compare les deux vues sur ton cube dans le projet 08.',
  },

  '08c': {
    title: 'De la caméra à l’écran',
    subtitle: 'Passer d’un point 3D aux pixels de l’écran',
    objective: 'Calculer la position d’un point 3D sur un écran carré de 400 × 400 pixels, et écarter les points derrière la caméra.',
    notation: [
      { meaning: 'Position normalisée entre −1 et +1 après division par w' },
      { meaning: 'Sur un écran, Y descend : 0 est en haut, 400 est en bas', unit: 'px' },
    ],
    prediction: {
      question: 'Sur un écran 400 × 400 (FOV 90°), (1, 0, −2) arrive en (300, 200). Où arrive (1, 0, −4) ?',
      options: {
        '250': {
          label: '(250, 200) : deux fois plus près du centre (200, 200)',
          feedback: 'Bravo ! ndcX = 1 / 4 = 0,25, puis (0,25 × 0,5 + 0,5) × 400 = 250.',
        },
        '400': {
          label: '(400, 200) : deux fois plus à droite',
          feedback: 'Plus loin veut dire diviser par 4 au lieu de 2 : le point se rapproche du centre 200.',
        },
      },
      revealText: 'Avec FOV 90° : ndcX = x / (−z), puis screenX = (ndcX · 0,5 + 0,5) · 400.',
    },
    presets: {
      'cs-2': '(1, 0, −2) → (300, 200)',
      'cs-4': '(1, 0, −4) → (250, 200)',
      'cs-behind': '(1, 0, +2) derrière',
    },
    explanation: [
      'On utilise un écran carré de 400 × 400 pixels, un FOV de 90° et une caméra en (0, 0, 0) qui regarde vers −Z.',
      'Étape 1 : vérifie d’abord que le point est bien devant la caméra (w > 0) AVANT de diviser ! Si z > 0, il est derrière toi : on ne le dessine pas.',
      'Étape 2 : divise par w pour passer entre −1 et 1 (NDC). Étape 3 : transforme en pixels : screenX = (ndcX × 0,5 + 0,5) × 400 et screenY = (0,5 − ndcY × 0,5) × 400 (car Y descend à l’écran).',
    ],
    exercises: {
      '08c-1': {
        prompt: 'Sur l’écran 400 × 400 (FOV 90°), où arrive le point (1, 0, −2) en pixels (screenX, screenY) ?',
        hints: ['w = 2, donc ndcX = 1 / 2 = 0,5 et ndcY = 0.', 'screenX = (0,5 × 0,5 + 0,5) × 400 = 300 ; screenY = 200.'],
        solution: ['NDC = (0,5, 0) → écran = (300, 200).'],
      },
      '08c-2': {
        prompt: 'Où arrive maintenant le point (1, 0, −4) en pixels (screenX, screenY) ?',
        hints: ['w = 4, donc ndcX = 1 / 4 = 0,25.', 'screenX = (0,25 × 0,5 + 0,5) × 400 = 250.'],
        solution: ['NDC = (0,25, 0) → écran = (250, 200).'],
        variants: {
          v1: {
            prompt: 'Projette (−1, 0, −2) sur l’écran (screenX, screenY).',
            solution: ['ndcX = −0,5 → screenX = 100 ; écran = (100, 200).'],
          },
          v2: {
            prompt: 'Projette (0, 1, −2) sur l’écran. Rappel : Y descend à l’écran !',
            solution: ['ndcY = +0,5 → screenY = (0,5 − 0,25) × 400 = 100 (vers le haut).'],
          },
        },
      },
      '08c-3': {
        prompt: 'Que se passe-t-il pour le point (1, 0, 2) avec une caméra qui regarde vers −Z ?',
        choices: {
          behind: 'Il est derrière la caméra (w = −2 < 0) : il faut le couper avant de diviser',
          left: 'Il s’affiche à gauche en (100, 200)',
          right: 'Il s’affiche en (300, 200)',
        },
        hints: ['Un Z positif est derrière la caméra.', 'Diviser par −2 afficherait à l’envers un objet dans ton dos !'],
        solution: ['(1, 0, 2) est derrière la caméra : on l’écarte avant de diviser par w.'],
        variants: {
          v1: {
            prompt: 'Que se passe-t-il pour (1, 0, −0,05) quand near = 0,1 ?',
            choices: {
              near: 'Il est trop près (0,05 < 0,1) et donc coupé',
              ok: 'Il s’affiche normalement',
            },
            solution: ['0,05 est plus petit que near = 0,1 : il est coupé.'],
          },
        },
      },
    },
    projectStep: 'Ouvre le projet 08 pour faire tourner ton cube dessiné à la main.',
  },
};
