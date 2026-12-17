import type { LabId, Params, ProjectCheck } from '../../domain/types';
import {
  detMat2,
  mat2FromBasis,
  mat4Identity,
  mat4LookAt,
  mat4Orthographic,
  mat4Perspective,
  projectWorldPoint,
  roundTo,
  safeInvertMat2,
  safeNormalize3,
  degToRad,
} from '../../domain/math';

export interface LabFrOverride {
  title: string;
  shortDescription: string;
  controls?: Record<
    string,
    {
      label: string;
      unit?: string;
      options?: Record<string, string>;
    }
  >;
  formulas?: Record<
    string,
    {
      label: string;
      plain: string | ((p: Params) => string);
      latex?: (p: Params, orig: string) => string;
      fallback?: (p: Params, orig: string) => string;
    }
  >;
  snippets?: Record<string, { label: string; description: string }>;
  summary: (p: Params) => string;
}

const sNum = (n: number, d = 2) => {
  const r = roundTo(n, d);
  return r > 0 ? `+${r}` : String(r);
};

export const LABS_FR: Record<LabId, LabFrOverride> = {
  'number-line': {
    title: 'Ligne graduée et déplacements',
    shortDescription: 'Déplace un point sur une ligne et compare le départ, ta position et la cible.',
    controls: {
      x: { label: 'Position du point (x)', unit: 'pas' },
      start: { label: 'Repère de départ', unit: 'pas' },
      target: { label: 'Repère cible', unit: 'pas' },
    },
    formulas: {
      'nl-rule': {
        label: 'Règle du déplacement',
        plain: 'Enlève le point de départ à ta position actuelle.',
        latex: () => '\\Delta x = x_{\\text{actuel}} - x_{\\text{départ}}',
        fallback: () => 'dx = x_actuel - x_départ',
      },
      'nl-sub': {
        label: 'Ton mouvement actuel',
        plain: 'Remplace par tes nombres. Les parenthèses protègent les signes moins.',
        latex: (p) => {
          const start = Number(p.start ?? -2);
          const x = Number(p.x ?? -2);
          const d = roundTo(x - start, 2);
          const dir = d > 0 ? 'pas à droite' : d < 0 ? 'pas à gauche' : 'aucun mouvement';
          return `\\Delta x = ${x} - (${start}) = ${sNum(d)}\\quad\\text{(${Math.abs(d)} ${dir})}`;
        },
        fallback: (p) => {
          const start = Number(p.start ?? -2);
          const x = Number(p.x ?? -2);
          const d = roundTo(x - start, 2);
          const dir = d > 0 ? 'pas à droite' : d < 0 ? 'pas à gauche' : 'aucun mouvement';
          return `dx = ${x} - (${start}) = ${sNum(d)} (${Math.abs(d)} ${dir})`;
        },
      },
      'nl-goal': {
        label: 'Pas pour atteindre la cible',
        plain: (p) => {
          const start = Number(p.start ?? -2);
          const target = Number(p.target ?? 3);
          const g = roundTo(target - start, 2);
          const dir = g > 0 ? 'à droite' : g < 0 ? 'à gauche' : 'sur place';
          return `Pour aller de ${start} à ${sNum(target)}, tu vas ${dir}.`;
        },
      },
    },
    snippets: {
      'nl-s1': { label: 'De −2 vers +3', description: 'Exemple guidé (+5 à droite)' },
      'nl-s2': { label: 'De 4 vers −1', description: 'Passe 0 vers la gauche (−5)' },
      'nl-s3': { label: 'Tout à zéro', description: 'Remet tous les points à 0' },
    },
    summary: (p) => {
      const start = Number(p.start ?? -2);
      const x = Number(p.x ?? -2);
      const target = Number(p.target ?? 3);
      return `Ligne de ${p.min ?? -5} à ${p.max ?? 5}. Départ en ${start}. Point orange en ${x} (écart ${sNum(x - start)}). Cible bleue en ${target}.`;
    },
  },

  'grid-2d': {
    title: 'Grille 2D et paires (x, y)',
    shortDescription: 'Place des points avec (x, y) : +X va à droite et +Y va en haut.',
    controls: {
      x: { label: 'X (gauche / droite)' },
      y: { label: 'Y (bas / haut)' },
    },
    formulas: {
      'g-pair': {
        label: 'Paire de coordonnées',
        plain: 'Lis d’abord X (à plat), puis Y (en hauteur).',
      },
      'g-step': {
        label: 'Écart jusqu’à la cible',
        plain: 'Calcule le changement de X et de Y séparément.',
      },
    },
    snippets: {
      'g-s1': { label: 'Quadrant I (2, 3)', description: 'Les deux sont positifs' },
      'g-s2': { label: 'Quadrant II (−3, 2)', description: 'À gauche et en haut' },
      'g-s3': { label: 'Inverser (3, 2)', description: 'Comparer avec (2, 3)' },
    },
    summary: (p) => `Grille 2D de −5 à 5. Point P en (${p.x ?? 0}, ${p.y ?? 0}). Cible en (${p.targetX ?? -3}, ${p.targetY ?? 2}).`,
  },

  'xyz-space': {
    title: 'Espace 3D (X, Y, Z)',
    shortDescription: 'Explore la profondeur Z avec les vues 3D, Face, Côté et Dessus.',
    controls: {
      activeMarker: {
        label: 'Repère actif',
        options: {
          '1': 'Repère 1 (cible : 2, 0, −2)',
          '2': 'Repère 2 (cible : −2, 2, −1)',
          '3': 'Repère 3 (cible : 1, 3, 2)',
        },
      },
      m1x: { label: 'Repère 1 — X' },
      m1y: { label: 'Repère 1 — Y (hauteur)' },
      m1z: { label: 'Repère 1 — Z (profondeur)' },
      m2x: { label: 'Repère 2 — X' },
      m2y: { label: 'Repère 2 — Y (hauteur)' },
      m2z: { label: 'Repère 2 — Z (profondeur)' },
      m3x: { label: 'Repère 3 — X' },
      m3y: { label: 'Repère 3 — Y (hauteur)' },
      m3z: { label: 'Repère 3 — Z (profondeur)' },
      x: { label: 'X (droite + / gauche −)' },
      y: { label: 'Y (haut + / bas −)' },
      z: { label: 'Z (vers toi + / au fond −)' },
    },
    formulas: {
      'xyz-pt': {
        label: 'Position en 3D',
        plain: '+X va à droite, +Y va en haut, +Z vient vers toi (−Z va au fond).',
      },
      'xyz-proj': {
        label: 'Ce que montrent les vues',
        plain: 'Face montre (X, Y). Côté montre (Z, Y). Dessus montre (X, Z).',
        latex: (p) => `\\text{Face : }(${p.x ?? 0}, ${p.y ?? 0}) \\quad \\text{Côté : }(${p.z ?? 0}, ${p.y ?? 0}) \\quad \\text{Dessus : }(${p.x ?? 0}, ${p.z ?? 0})`,
        fallback: (p) => `Face (${p.x ?? 0}, ${p.y ?? 0}), Côté (${p.z ?? 0}, ${p.y ?? 0}), Dessus (${p.x ?? 0}, ${p.z ?? 0})`,
      },
      'xyz-dist': {
        label: 'Distance droite jusqu’à la cible',
        plain: 'On combine les écarts sur les trois axes.',
      },
    },
    snippets: {
      'xyz-1': { label: 'Proche (0, 1, +3)', description: 'Z positif rapproche le point' },
      'xyz-2': { label: 'Au fond (0, 1, −3)', description: 'Même vue de face, mais loin !' },
      'xyz-3': { label: 'Au sol (2, 0, −2)', description: 'Y = 0 touche le sol' },
    },
    summary: (p) =>
      `Pièce 3D (+X droite, +Y haut, +Z vers toi). Repère actif en (${p.x ?? 0}, ${p.y ?? 0}, ${p.z ?? 0}). Cible en (${p.targetX ?? -2}, ${p.targetY ?? 2}, ${p.targetZ ?? -1}).`,
  },

  'rectangle-diagonal': {
    title: 'Rectangle, taille et diagonale',
    shortDescription: 'Change la taille d’un rectangle et vois les carrés de Pythagore.',
    controls: {
      w: { label: 'Largeur (w)' },
      h: { label: 'Hauteur (h)' },
      scale: { label: 'Échelle (s)' },
      showSquares: { label: 'Afficher les carrés' },
    },
    formulas: {
      'r-1': {
        label: 'Règle de Pythagore',
        plain: 'Le carré de la diagonale vaut la somme des carrés des deux côtés.',
      },
      'r-2': {
        label: 'Avec tes longueurs',
        plain: 'Mets chaque côté au carré, additionne, puis prends la racine carrée.',
      },
    },
    snippets: {
      'r-s1': { label: 'Triangle 3–4–5', description: 'Diagonale exacte de 5' },
      'r-s2': { label: 'Moitié (1,5 × 2)', description: 'La diagonale passe à 2,5' },
    },
    summary: (p) => `Rectangle de largeur ${p.w ?? 3}, hauteur ${p.h ?? 4}, échelle ${p.scale ?? 1}.`,
  },

  'unit-circle': {
    title: 'Cercle, sinus et cosinus',
    shortDescription: 'Tourne le bras et regarde cos (x) et sin (y) tracer deux vagues.',
    controls: {
      deg: { label: 'Angle (θ)' },
      radius: { label: 'Rayon (r)' },
    },
    formulas: {
      'uc-rad': {
        label: 'Degrés vers radians',
        plain: '180° = π radians. En code, Math.cos utilise des radians.',
      },
      'uc-xy': {
        label: 'Point sur le cercle',
        plain: 'Cosinus donne X (à plat). Sinus donne Y (en hauteur).',
      },
    },
    snippets: {
      'uc-0': { label: '0° (droite)', description: 'cos = 1, sin = 0' },
      'uc-90': { label: '90° (π/2, haut)', description: 'cos = 0, sin = 1' },
      'uc-180': { label: '180° (π, gauche)', description: 'cos = −1, sin = 0' },
    },
    summary: (p) => `Cercle à l’angle ${p.deg ?? 45}°, rayon ${p.radius ?? 1}.`,
  },

  'vector-2d': {
    title: 'Vecteurs, somme et direction',
    shortDescription: 'Compare points et flèches, ajoute des flèches et trouve la direction de longueur 1.',
    controls: {
      ux: { label: 'u.x' },
      uy: { label: 'u.y' },
      scale: { label: 'Facteur k (pour k·u)' },
      vx: { label: 'v.x' },
      vy: { label: 'v.y' },
      vz: { label: 'v.z' },
      ax: { label: 'Point A.x' },
      ay: { label: 'Point A.y' },
      lockDirection: { label: 'Bloquer la direction et changer la longueur' },
      magnitude: { label: 'Longueur voulue' },
    },
    formulas: {
      'v-add': {
        label: 'Multiplier puis additionner',
        plain: 'Multiplie u par k, puis ajoute les x et les y.',
      },
      'v-sq': {
        label: 'Nombres au carré',
        plain: 'Mets chaque nombre au carré avant d’additionner.',
      },
      'v-len': {
        label: 'Longueur',
        plain: 'Prends la racine carrée pour obtenir la longueur.',
      },
      'v-norm': {
        label: 'Direction (longueur 1)',
        plain: (p) => {
          const n = safeNormalize3([Number(p.vx ?? 3), Number(p.vy ?? 4), Number(p.vz ?? 0)]);
          return n.ok
            ? 'Divise chaque nombre par la longueur pour obtenir une longueur de 1.'
            : 'Impossible de diviser par 0 : la flèche zéro n’a pas de direction.';
        },
        latex: (p, orig) => {
          const n = safeNormalize3([Number(p.vx ?? 3), Number(p.vy ?? 4), Number(p.vz ?? 0)]);
          return n.ok ? orig : '\\hat{v} = \\text{impossible (}\\|v\\| = 0\\text{)}';
        },
      },
    },
    snippets: {
      'v-1': { label: 'Exemple (3, 4, 0)', description: 'Longueur 5, unité (0,6, 0,8, 0)' },
      'v-2': { label: 'En 3D (0, −3, 4)', description: 'Longueur 5, unité (0, −0,6, 0,8)' },
      'v-3': { label: 'Zéro (0, 0, 0)', description: 'Aucune direction' },
    },
    summary: (p) => `Vecteur v = (${p.vx ?? 3}, ${p.vy ?? 4}, ${p.vz ?? 0}).`,
  },

  'orientation-3d': {
    title: 'Produit scalaire, ombre et normale',
    shortDescription: 'Vérifie si deux flèches s’alignent, projette une ombre et inspecte un triangle.',
    controls: {
      lightDeg: { label: 'Angle de la lumière' },
      reverseWinding: { label: 'Inverser le sens (CW)' },
      degenerate: { label: 'Aplatir le triangle (dégénéré)' },
    },
    formulas: {
      'o-n': {
        label: 'Normale de la face',
        plain: 'Fais le produit vectoriel de deux bords, puis ramène la longueur à 1.',
        latex: (p, orig) => (p.degenerate === true ? 'e_1 \\times e_2 = (0, 0, 0) \\implies \\text{plat}' : orig),
      },
      'o-dot': {
        label: 'Produit scalaire',
        plain: 'Positif = même côté. Zéro = 90°. Négatif = sens opposé.',
      },
      'o-ang': {
        label: 'Angle entre les deux flèches',
        plain: 'Mesuré entre 0° et 180°.',
      },
      'o-proj': {
        label: 'Ombre sur b',
        plain: 'La projection de a posée le long de b.',
      },
    },
    snippets: {
      'o-1': { label: 'Angle droit (0, 3) et (4, 0)', description: 'Produit scalaire = 0' },
      'o-2': { label: 'Retourner le triangle', description: 'Envoie la normale vers −Z' },
    },
    summary: (p) => `Labo d’orientation (mode ${p.mode ?? 'dot'}).`,
  },

  'matrix-grid': {
    title: 'Grille 2×2 et déterminant',
    shortDescription: 'Bouge les flèches de base, change l’ordre de calcul et repère les grilles écrasées.',
    controls: {
      order: {
        label: 'Ordre du calcul',
        options: {
          AB: 'A · B (pencher puis tourner 90°)',
          BA: 'B · A (tourner 90° puis pencher)',
        },
      },
      ix: { label: 'î.x (colonne 1, ligne 1)' },
      iy: { label: 'î.y (colonne 1, ligne 2)' },
      jx: { label: 'ĵ.x (colonne 2, ligne 1)' },
      jy: { label: 'ĵ.y (colonne 2, ligne 2)' },
      px: { label: 'Point test p.x' },
      py: { label: 'Point test p.y' },
    },
    formulas: {
      'm-mul': {
        label: 'Matrice × point',
        plain: 'Les colonnes de M montrent où arrivent î et ĵ.',
      },
      'm-det': {
        label: 'Déterminant et inverse',
        plain: (p) => {
          const m = mat2FromBasis([Number(p.ix ?? 1), Number(p.iy ?? 0)], [Number(p.jx ?? 0), Number(p.jy ?? 1)]);
          const inv = safeInvertMat2(m);
          return inv.ok
            ? `La surface change selon |det| (det = ${roundTo(detMat2(m), 2)}). Comme det ≠ 0, on peut inverser.`
            : 'det = 0 : la grille est écrasée, impossible de revenir en arrière.';
        },
      },
    },
    snippets: {
      'm-rot': { label: 'Tourner 90°', description: 'î=(0,1), ĵ=(−1,0), det=1' },
      'm-sing': { label: 'Matrice écrasée', description: 'î=(2,1), ĵ=(2,1), det=0' },
    },
    summary: (p) => `Matrice 2×2 avec î = (${p.ix ?? 1}, ${p.iy ?? 0}) et ĵ = (${p.jx ?? 0}, ${p.jy ?? 1}).`,
  },

  'transform-frame': {
    title: 'Transformations et pivot de porte',
    shortDescription: 'Teste w = 1 et w = 0, l’ordre TRS, et fais tourner une porte autour de sa charnière.',
    controls: {
      w: { label: 'Nombre w (1 = point, 0 = direction)' },
      tx: { label: 'Décaler X' },
      ty: { label: 'Décaler Y' },
      order: {
        label: 'Ordre',
        options: {
          TRS: 'T · R · S (tourner sur place, puis bouger)',
          RTS: 'R · T · S (bouger, puis tourner autour de 0)',
        },
      },
      angle: { label: 'Angle de rotation' },
      scale: { label: 'Échelle' },
      pivotX: { label: 'Position X de la charnière' },
      usePivot: { label: 'Utiliser le pivot T(p)·R·T(−p)' },
    },
    formulas: {
      'tf-h': {
        label: 'Décalage avec w',
        plain: 'On ajoute w · t. Donc avec w = 0, la direction ne bouge pas.',
      },
      'tf-piv': {
        label: 'Tourner autour d’un pivot',
        plain: 'Ramène la charnière à 0, tourne, puis remets-la en place.',
      },
    },
    snippets: {
      'tf-1': { label: 'Pivot ACTIVÉ', description: 'La charnière reste fixe' },
      'tf-2': { label: 'Pivot DÉSACTIVÉ', description: 'La porte quitte le mur' },
    },
    summary: (p) => `Labo de transformation (mode ${p.mode ?? 'pivot'}), angle ${p.angle ?? 45}°.`,
  },

  'camera-frustum': {
    title: 'Caméra et projection à l’écran',
    shortDescription: 'Bouge un point sur un écran 400 × 400, coupe ce qui est derrière, et fais tourner un cube.',
    controls: {
      px: { label: 'Point X' },
      py: { label: 'Point Y' },
      pz: { label: 'Point Z (profondeur, −Z devant)' },
      fov: { label: 'Ouverture (FOV)' },
      projection: {
        label: 'Type de vue',
        options: {
          perspective: 'Perspective (diviser par w)',
          ortho: 'Orthographique (vue plate)',
        },
      },
      showCube: { label: 'Afficher le cube en fil de fer' },
      cubeYaw: { label: 'Rotation du cube' },
    },
    formulas: {
      'c-clip': {
        label: 'Espace de découpe (avant ÷ w)',
        plain: 'On vérifie d’abord si le point est dans le cadre, avant de diviser par w.',
      },
      'c-ndc': {
        label: 'Division → NDC → Écran',
        plain: (p) => {
          const isPersp = String(p.projection ?? 'perspective') !== 'ortho';
          const vRes = mat4LookAt([Number(p.camX ?? 0), 0, Number(p.camZ ?? 0)], [Number(p.camX ?? 0), 0, Number(p.camZ ?? 0) - 1], [0, 1, 0]);
          const pRes = isPersp ? mat4Perspective(degToRad(Number(p.fov ?? 90)), 1, Number(p.near ?? 0.1), Number(p.far ?? 100)) : mat4Orthographic(-3, 3, -3, 3, Number(p.near ?? 0.1), Number(p.far ?? 100));
          const res = projectWorldPoint([Number(p.px ?? 1), Number(p.py ?? 0), Number(p.pz ?? -2)], mat4Identity(), vRes.ok ? vRes.value : mat4Identity(), pRes.ok ? pRes.value : mat4Identity(), 400, 400, isPersp);
          return res.clipStatus === 'inside' && res.ndc && res.screen
            ? 'Divise x, y, z par w, puis passe à l’écran 400 × 400 (Y vers le bas).'
            : 'Point hors cadre ou derrière la caméra : on ne le dessine pas.';
        },
        latex: (_p, orig) => {
          if (orig.startsWith('\\text{Rejected:')) return '\\text{Hors cadre (coupé)}';
          return orig.replace('\\text{screen}', '\\text{écran}');
        },
      },
    },
    snippets: {
      'c-1': { label: '(1, 0, −2) → (300, 200)', description: 'Profondeur −2' },
      'c-2': { label: '(1, 0, −4) → (250, 200)', description: 'Deux fois plus loin' },
      'c-3': { label: '(1, 0, +2) derrière', description: 'Coupé car w < 0' },
    },
    summary: (p) => `Labo caméra (${p.projection === 'ortho' ? 'vue plate' : 'perspective'}, FOV ${p.fov ?? 90}°). Point (${p.px ?? 1}, ${p.py ?? 0}, ${p.pz ?? -2}).`,
  },
};

export interface ProjectFrOverride {
  title: string;
  criterion: string;
  instructions: string[];
  selfReviewPrompts: Record<string, string>;
  translateCheck: (check: ProjectCheck, params: Params) => ProjectCheck;
}

export const PROJECTS_FR: Record<string, ProjectFrOverride> = {
  'project-01': {
    title: 'Repères dans une pièce',
    criterion: 'Placer trois repères aux bonnes positions dans une pièce',
    instructions: [
      'Choisis le Repère 1 et place-le au sol en (2, 0, −2).',
      'Choisis le Repère 2 et place-le vers la gauche en (−2, 2, −1).',
      'Choisis le Repère 3 et place-le haut et proche de toi en (1, 3, 2).',
      'Vérifie leur place avec les vues Face, Côté et Dessus.',
    ],
    selfReviewPrompts: {
      views: 'J’ai vérifié les trois repères depuis les vues Face, Côté et Dessus.',
      depth: 'Je sais expliquer pourquoi le Repère 1 (−Z) est plus au fond que le Repère 3 (+Z).',
    },
    translateCheck: (c, p) => {
      const goals: Record<string, [number, string]> = {
        m1: [1, '(2, 0, −2)'],
        m2: [2, '(−2, 2, −1)'],
        m3: [3, '(1, 3, 2)'],
      };
      const g = goals[c.id];
      if (!g) return c;
      const [idx, txt] = g;
      const cur = `(${p[`m${idx}x`] ?? 0}, ${p[`m${idx}y`] ?? 0}, ${p[`m${idx}z`] ?? 0})`;
      return {
        ...c,
        label: `Repère ${idx} en ${txt}`,
        detail: c.passed ? 'Parfait !' : `Actuellement en ${cur}`,
      };
    },
  },
  'project-02': {
    title: 'Règle diagonale 3–4–5',
    criterion: 'Créer un triangle 3–4–5 et vérifier sa diagonale',
    instructions: [
      'Règle la largeur et la hauteur sur 3 et 4 (ou 4 et 3).',
      'Vérifie que la diagonale vaut 5 et que 9 + 16 = 25.',
    ],
    selfReviewPrompts: {
      sq: 'J’ai affiché les carrés et vérifié que 9 + 16 = 25.',
    },
    translateCheck: (c, p) => {
      const w = roundTo(Number(p.w ?? 0) * Number(p.scale ?? 1), 2);
      const h = roundTo(Number(p.h ?? 0) * Number(p.scale ?? 1), 2);
      if (c.id === 'legs') return { ...c, label: 'Les côtés mesurent 3 et 4', detail: `Actuellement ${w} × ${h}` };
      if (c.id === 'diag') return { ...c, label: 'La diagonale vaut 5', detail: `Actuellement ${roundTo(Math.hypot(w, h), 3)}` };
      return { ...c, label: 'Carrés affichés', detail: c.passed ? 'Affichés' : 'Cachés' };
    },
  },
  'project-03': {
    title: 'Tourner en rond sans dériver',
    criterion: 'Faire tourner un point en gardant le même rayon',
    instructions: [
      'Règle le rayon r = 3 m.',
      'Tourne le bras à θ = 120° et vérifie que √(x² + y²) reste égal à 3.',
    ],
    selfReviewPrompts: {
      wave: 'J’ai regardé les courbes cos et sin suivre le bras qui tourne.',
    },
    translateCheck: (c, p) => {
      const r = Number(p.radius ?? 1);
      const deg = Number(p.deg ?? 0);
      if (c.id === 'r') return { ...c, label: 'Rayon égal à 3 m', detail: `Actuellement ${r} m` };
      if (c.id === 'ang') return { ...c, label: 'Angle réglé à 120°', detail: `Actuellement ${deg}°` };
      return { ...c, label: 'Distance au centre restée à 3', detail: `Calculé : ${roundTo(r, 3)}` };
    },
  },
  'project-04': {
    title: 'Avancer à vitesse fixe',
    criterion: 'Aller vers une cible à vitesse fixe sans la dépasser',
    instructions: [
      'Garde la flèche v = (3, 4, 0) (direction (0,6, 0,8, 0)).',
      'Active « Bloquer la direction ».',
      'Règle la longueur voulue sur 3 (plus petite que 5) pour t’arrêter avant de dépasser.',
    ],
    selfReviewPrompts: {
      zero: 'J’ai testé (0, 0, 0) et vu l’avertissement de flèche nulle.',
    },
    translateCheck: (c, p) => {
      if (c.id === 'dir') {
        const n = safeNormalize3([Number(p.vx ?? 0), Number(p.vy ?? 0), Number(p.vz ?? 0)]);
        return {
          ...c,
          label: 'Direction le long de (3, 4, 0)',
          detail: n.ok ? `v̂ = (${n.value.map((v) => roundTo(v, 2)).join(', ')})` : 'Impossible (zéro)',
        };
      }
      if (c.id === 'lock') return { ...c, label: 'Direction bloquée', detail: c.passed ? 'Bloquée' : 'Libre' };
      return { ...c, label: 'Longueur limitée (≤ 3)', detail: `Actuellement ${p.magnitude ?? 0}` };
    },
  },
  'project-05': {
    title: 'Sens d’une face',
    criterion: 'Afficher la flèche d’une face et repérer un triangle plat',
    instructions: [
      'Commence en sens normal (CCW) et vérifie n̂ = (0, 0, 1).',
      'Inverse le sens (CW) pour voir n̂ passer à (0, 0, −1).',
      'Active « Aplatir le triangle » pour déclencher l’alerte.',
    ],
    selfReviewPrompts: {
      flip: 'J’ai vérifié qu’inverser le sens retourne la normale.',
      deg: 'Je sais pourquoi trois points alignés n’ont pas de normale.',
    },
    translateCheck: (c) => {
      if (c.id === 'mode') return { ...c, label: 'Mode normale actif', detail: c.passed ? 'Actif' : 'Inactif' };
      return { ...c, label: 'Triangle plat repéré', detail: c.passed ? 'Alerte active' : 'Active l’option ci-dessus' };
    },
  },
  'project-06': {
    title: 'Retrouver le point de départ',
    criterion: 'Annuler une déformation et repérer un cas écrasé',
    instructions: [
      'Crée une matrice écrasée où det(M) = 0, avec î différent de zéro (par exemple î = (2, 1) et ĵ = (2, 1)).',
    ],
    selfReviewPrompts: {
      recover: 'J’ai vérifié qu’avec det ≠ 0, on peut retrouver le point de départ.',
      explain: 'Je sais pourquoi det = 0 écrase la grille et bloque le retour.',
    },
    translateCheck: (c, p) => {
      const m = mat2FromBasis([Number(p.ix ?? 0), Number(p.iy ?? 0)], [Number(p.jx ?? 0), Number(p.jy ?? 0)]);
      if (c.id === 'nz') return { ...c, label: 'Flèche î différente de zéro', detail: `î = (${m[0]}, ${m[2]})` };
      return { ...c, label: 'Déterminant égal à 0 (écrasée)', detail: `det = ${roundTo(detMat2(m), 2)}` };
    },
  },
  'project-07': {
    title: 'Porte sur sa charnière',
    criterion: 'Ouvrir une porte sans que sa charnière ne bouge',
    instructions: [
      'Active « Utiliser le pivot T(p)·R·T(−p) ».',
      'Ouvre la porte d’au moins 60° et vérifie que la charnière ne bouge pas.',
    ],
    selfReviewPrompts: {
      compare: 'J’ai d’abord désactivé le pivot pour voir la porte quitter le mur.',
    },
    translateCheck: (c, p) => {
      if (c.id === 'piv') return { ...c, label: 'Pivot activé', detail: c.passed ? 'Activé' : 'Désactivé' };
      if (c.id === 'open') return { ...c, label: 'Porte ouverte à 60° ou plus', detail: `Actuellement ${p.angle ?? 0}°` };
      return { ...c, label: 'La charnière reste fixe', detail: c.passed ? 'Décalage : 0' : c.detail.replace('Drift', 'Décalage') };
    },
  },
  'project-08': {
    title: 'Cube en fil de fer',
    criterion: 'Faire tourner un cube dessiné point par point sur un écran',
    instructions: [
      'Active « Afficher le cube en fil de fer » en vue perspective à 90°.',
      'Fais tourner le cube pour vérifier que ses arêtes s’affichent proprement.',
    ],
    selfReviewPrompts: {
      ref: 'J’ai vérifié que (1, 0, −2) arrive en (300, 200) et que (1, 0, 2) est coupé.',
    },
    translateCheck: (c, p) => {
      if (c.id === 'cube') return { ...c, label: 'Cube visible', detail: c.passed ? 'Visible' : 'Caché' };
      if (c.id === 'persp') return { ...c, label: 'Perspective 90° → (300, 200)', detail: c.detail };
      return { ...c, label: 'Cube tourné (angle ≠ 0°)', detail: `Angle : ${p.cubeYaw ?? 0}°` };
    },
  },
};
