export interface ChapterRoadmapFr {
  title: string;
  labTitle: string;
  projectTitle: string;
  projectCriterion: string;
  lessons: Record<string, string>;
}

export const ROADMAP_FR: Record<number, ChapterRoadmapFr> = {
  1: {
    title: 'Premiers pas',
    labTitle: 'Déplacer un point, puis comparer les vues de face et de côté',
    projectTitle: 'Repères dans une pièce',
    projectCriterion: 'Placer trois repères aux bonnes positions dans une pièce',
    lessons: {
      '01a': 'Déplacer un point',
      '01b': 'Grille et paires (x, y)',
      '01c': 'Profondeur et espace 3D',
    },
  },
  2: {
    title: 'Mesurer',
    labTitle: 'Changer la taille d’un rectangle et voir sa diagonale',
    projectTitle: 'Règle diagonale 3–4–5',
    projectCriterion: 'Créer un triangle 3–4–5 et vérifier sa diagonale',
    lessons: {
      '02a': 'Fractions et taille (échelle)',
      '02b': 'Équations simples',
      '02c': 'Pythagore et distance',
    },
  },
  3: {
    title: 'Angles',
    labTitle: 'Tourner un bras sur un cercle et voir deux courbes',
    projectTitle: 'Tourner en rond sans dériver',
    projectCriterion: 'Faire tourner un point en gardant le même rayon',
    lessons: {
      '03a': 'Degrés et radians',
      '03b': 'Sinus et cosinus',
      '03c': 'Bouger en cercle',
    },
  },
  4: {
    title: 'Vecteurs (flèches)',
    labTitle: 'Mettre des flèches bout à bout',
    projectTitle: 'Avancer à vitesse fixe',
    projectCriterion: 'Aller vers une cible à vitesse fixe sans la dépasser',
    lessons: {
      '04a': 'Points et déplacements',
      '04b': 'Additionner et agrandir',
      '04c': 'Longueur et direction',
    },
  },
  5: {
    title: 'Orientation',
    labTitle: 'Bouger une lumière et retourner un triangle',
    projectTitle: 'Sens d’une face',
    projectCriterion: 'Afficher la flèche d’une face et repérer un triangle plat',
    lessons: {
      '05a': 'Produit scalaire et angle',
      '05b': 'Projection (ombre d’une flèche)',
      '05c': 'Produit vectoriel et face',
    },
  },
  6: {
    title: 'Matrices',
    labTitle: 'Déformer une grille et inverser l’ordre',
    projectTitle: 'Retrouver le point de départ',
    projectCriterion: 'Annuler une déformation et repérer un cas écrasé',
    lessons: {
      '06a': 'Flèches de base et grille',
      '06b': 'Enchaîner deux matrices',
      '06c': 'Déterminant et inverse',
    },
  },
  7: {
    title: 'Transformations',
    labTitle: 'Comparer les axes de l’objet et du monde',
    projectTitle: 'Porte sur sa charnière',
    projectCriterion: 'Ouvrir une porte sans que sa charnière ne bouge',
    lessons: {
      '07a': 'Points et directions (avec w)',
      '07b': 'Déplacer, tourner, agrandir',
      '07c': 'Pivots et objets parents',
    },
  },
  8: {
    title: 'Caméras',
    labTitle: 'Voir le champ de la caméra à côté de l’image',
    projectTitle: 'Cube en fil de fer',
    projectCriterion: 'Faire tourner un cube dessiné point par point sur un écran',
    lessons: {
      '08a': 'Point de vue de la caméra',
      '08b': 'Vue plate ou perspective',
      '08c': 'De la caméra à l’écran',
    },
  },
  9: {
    title: 'Formes 3D (maillages)',
    labTitle: 'Voir les coins des triangles et créer un cylindre',
    projectTitle: 'Cylindre fermé',
    projectCriterion: 'Créer un cylindre fermé avec un nombre de côtés réglable',
    lessons: {
      '09a': 'Coins et triangles reliés',
      '09b': 'Sens des faces et faces cachées',
      '09c': 'Faces plates ou lisses',
    },
  },
  10: {
    title: 'Dessiner des pixels',
    labTitle: 'Avancer pas à pas sur une grille de pixels',
    projectTitle: 'Triangles qui se croisent',
    projectCriterion: 'Afficher le triangle le plus proche devant l’autre',
    lessons: {
      '10a': 'Pixels et bords du triangle',
      '10b': 'Mélanger les couleurs',
      '10c': 'Profondeur et perspective',
    },
  },
  11: {
    title: 'Lumière et matières',
    labTitle: 'Comparer un damier, l’orientation et la lumière',
    projectTitle: 'Cube éclairé et texturé',
    projectCriterion: 'Habiller et éclairer un cube sans faces à l’envers',
    lessons: {
      '11a': 'Couleurs linéaires et sRGB',
      '11b': 'Lumière douce et reflets',
      '11c': 'Coller une image (UV)',
    },
  },
  12: {
    title: 'Carte graphique (GPU)',
    labTitle: 'Changer un réglage et suivre un point jusqu’au pixel',
    projectTitle: 'Surface qui ondule',
    projectCriterion: 'Créer une vague réglable avec des effets sûrs',
    lessons: {
      '12a': 'Tableaux et appels de dessin',
      '12b': 'Étape des sommets (GLSL)',
      '12c': 'Étape des pixels et réglages',
    },
  },
  13: {
    title: 'Mouvement',
    labTitle: 'Glisser sur le temps et comparer des rotations',
    projectTitle: 'Caméra sur un rail',
    projectCriterion: 'Faire avancer une caméra en douceur sur une courbe',
    lessons: {
      '13a': 'Temps et accélérations douces',
      '13b': 'Courbes de Bézier',
      '13c': 'Angles, quaternions et SLERP',
    },
  },
  14: {
    title: 'Collisions et physique',
    labTitle: 'Comparer les pas de temps et les rebonds',
    projectTitle: 'Balle qui rebondit',
    projectCriterion: 'Cliquer sur une balle en mouvement et la faire rebondir',
    lessons: {
      '14a': 'Rayons et clic en 3D',
      '14b': 'Boîtes et collisions',
      '14c': 'Pas de temps fixes',
    },
  },
  15: {
    title: 'Rendu réaliste',
    labTitle: 'Comparer le grain, la brillance et la vitesse',
    projectTitle: 'Mini lancer de rayons',
    projectCriterion: 'Calculer une scène de sphères sans bloquer l’écran',
    lessons: {
      '15a': 'Lancer des rayons et ombres',
      '15b': 'Reflets et échantillons',
      '15c': 'Matières réalistes (PBR)',
    },
  },
  16: {
    title: 'Grand projet final',
    labTitle: 'Comparer vue manuelle et vue GPU côte à côte',
    projectTitle: 'Visionneuse de modèles 3D',
    projectCriterion: 'Afficher un objet 3D avec mesures, lumière et vues sauvées',
    lessons: {
      '16a': 'Arbre de scène et fichiers GLB',
      '16b': 'Vitesse, copies et niveau de détail',
      '16c': 'Comparer deux moteurs',
    },
  },
};

export const EXTENSIONS_FR: Record<string, { title: string; summary: string }> = {
  'ext-skinning': {
    title: 'Animation de squelette',
    summary: 'Faire bouger un personnage avec des os reliés entre eux.',
  },
  'ext-terrain': {
    title: 'Terrain généré par code',
    summary: 'Créer des collines et des montagnes à partir d’une carte de hauteurs.',
  },
  'ext-bvh': {
    title: 'Trier l’espace pour aller vite',
    summary: 'Regrouper les objets dans des boîtes (BVH) pour tester moins de formes.',
  },
  'ext-webgpu': {
    title: 'WebGPU et WGSL',
    summary: 'Découvrir l’outil moderne pour parler à la carte graphique.',
  },
  'ext-gltf': {
    title: 'De Blender vers glTF',
    summary: 'Exporter des objets 3D propres en fichier GLB prêt pour le web.',
  },
};
