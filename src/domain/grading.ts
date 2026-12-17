import type { Answer, Exercise, ExerciseVariant, GradeResult, Locale, Params } from './types';
import { angleDiffDeg, isFiniteNumber, length3, safeNormalize3 } from './math';

export function toleranceForDecimals(decimals = 3): number {
  return 0.5 * 10 ** -decimals + 1e-6;
}

function numsClose(actual: number, expected: number, decimals = 3): boolean {
  if (!isFiniteNumber(actual) || !isFiniteNumber(expected)) return false;
  const absTol = toleranceForDecimals(decimals);
  const relTol = Math.abs(expected) * 1e-3;
  return Math.abs(actual - expected) <= Math.max(absTol, relTol);
}

function formatSigned(n: number): string {
  if (n > 0) return `+${n}`;
  return String(n);
}

function formatVec(v: number[]): string {
  return `(${v.map((n) => Number(n.toFixed(3))).join(', ')})`;
}

export interface GradeContext {
  exercise: Exercise;
  variant?: ExerciseVariant;
  answer: Answer;
  sceneParams?: Params;
  locale?: Locale;
}

export function gradeExercise({ exercise, variant, answer, sceneParams, locale = 'en' }: GradeContext): GradeResult {
  const fr = locale === 'fr';
  const expected = variant ? variant.expected : exercise.expected;
  const inputs = variant ? variant.inputs : exercise.inputs;
  const decimals = exercise.decimals ?? 2;

  switch (exercise.graderId) {
    case 'displacement-1d': {
      if (typeof answer !== 'number' || !isFiniteNumber(answer)) {
        return {
          correct: false,
          summary: fr ? 'Écris un nombre valide' : 'Enter a valid number',
          detail: fr
            ? 'Entre un nombre (utilise le bouton ± pour un nombre négatif).'
            : 'Type a signed number (use the ± button for a negative step).',
        };
      }
      const exp = expected as number;
      const start = Number(inputs.start ?? 0);
      const target = Number(inputs.target ?? 0);
      if (numsClose(answer, exp, decimals)) {
        if (fr) {
          const dir = exp > 0 ? 'à droite' : exp < 0 ? 'à gauche' : 'sur place';
          return {
            correct: true,
            summary: 'Bravo !',
            detail: `${target} − (${start}) = ${formatSigned(exp)} (${Math.abs(exp)} pas ${dir}).`,
            highlightKey: 'displacement',
          };
        }
        const dir = exp > 0 ? 'right' : exp < 0 ? 'left' : 'in place';
        return {
          correct: true,
          summary: 'Correct',
          detail: `${target} − (${start}) = ${formatSigned(exp)} (${Math.abs(exp)} ${Math.abs(exp) === 1 ? 'step' : 'steps'} ${dir}).`,
          highlightKey: 'displacement',
        };
      }
      if (numsClose(answer, -exp, decimals) && exp !== 0) {
        const dir = fr
          ? exp > 0
            ? 'à droite (+)'
            : 'à gauche (−)'
          : exp > 0
            ? 'right (positive)'
            : 'left (negative)';
        return {
          correct: false,
          summary: fr ? 'Vérifie le signe' : 'Check the sign',
          detail: fr
            ? `La distance ${Math.abs(exp)} est bonne, mais tu vas ${dir}. Fais cible − départ.`
            : `The distance ${Math.abs(exp)} is right, but the arrow points ${dir}. Subtract start from target: target − start.`,
          firstIncorrectStep: fr
            ? `Trace d’abord une flèche de ${start} vers ${target} pour voir le sens.`
            : `Draw an arrow from ${start} toward ${target} first to confirm the direction.`,
          misconceptionId: 'sign-reversed',
          highlightKey: 'displacement',
        };
      }
      if (numsClose(answer, Math.abs(target) + Math.abs(start), decimals) && exp < 0) {
        return {
          correct: false,
          summary: fr ? 'Le sens est négatif' : 'Direction is negative',
          detail: fr
            ? `Aller de ${start} vers ${target} passe par 0 vers la gauche : le résultat a un signe moins.`
            : `Moving from ${start} down to ${target} crosses zero to the left, so the step is negative.`,
          firstIncorrectStep: fr
            ? 'Compte vers la gauche depuis le point de départ.'
            : 'Count left along the number line from the start marker.',
          misconceptionId: 'sign-reversed',
        };
      }
      return {
        correct: false,
        summary: fr ? 'Presque, essaie encore' : 'Not quite yet',
        detail: fr
          ? `Calcule cible − départ : ${target} − (${start}). Le départ reste en ${start}.`
          : `Compute target − start: ${target} − (${start}). Remember the original start marker stays at ${start}.`,
        firstIncorrectStep: fr
          ? `Pars de ${start} et compte les pas jusqu’à ${target}.`
          : `Start at ${start} and count each unit until you reach ${target}.`,
        misconceptionId: 'counting-offset',
      };
    }

    case 'number-exact':
    case 'start-from-displacement': {
      if (typeof answer !== 'number' || !isFiniteNumber(answer)) {
        return {
          correct: false,
          summary: fr ? 'Écris un nombre valide' : 'Enter a valid number',
          detail: fr
            ? 'La virgule et le point fonctionnent tous les deux.'
            : 'Only finite numbers are accepted. Both dot and comma decimals work.',
        };
      }
      const exp = expected as number;
      if (numsClose(answer, exp, decimals)) {
        return {
          correct: true,
          summary: fr ? 'Bravo !' : 'Correct',
          detail: fr
            ? `Ta réponse ${formatSigned(Number(answer.toFixed(decimals)))} est bonne.`
            : `Your answer ${formatSigned(Number(answer.toFixed(decimals)))} matches within tolerance.`,
        };
      }
      if (exercise.graderId === 'start-from-displacement') {
        const move = Number(inputs.move ?? 0);
        const end = Number(inputs.end ?? 0);
        if (numsClose(answer, end + move, decimals)) {
          return {
            correct: false,
            summary: fr ? 'Reviens dans l’autre sens' : 'Check the inverse step',
            detail: fr
              ? `Tu as ajouté ${move} à ${end}. Pour annuler ${formatSigned(move)}, fais l’inverse : ${end} − (${move}).`
              : `You added ${move} to ${end}. To undo moving ${formatSigned(move)}, move the opposite way: ${end} − (${move}).`,
            firstIncorrectStep: fr
              ? 'Formule : départ = arrivée − déplacement.'
              : 'Reverse the arrow: start = end − displacement.',
            misconceptionId: 'inverse-sign',
          };
        }
      }
      if (numsClose(answer, -exp, decimals) && exp !== 0) {
        return {
          correct: false,
          summary: fr ? 'Signe inversé' : 'Opposite sign',
          detail: fr
            ? 'Le nombre est bon, mais le signe (+ ou −) est inversé.'
            : 'Your magnitude matches, but the sign is flipped. Check the axis direction and minus signs.',
          misconceptionId: 'sign-reversed',
        };
      }
      return {
        correct: false,
        summary: fr ? 'Essaie encore' : 'Try again',
        detail: fr
          ? 'Regarde les calculs dans l’onglet Maths ou ouvre un indice.'
          : 'Check the live numbers in the Math tab or open a hint for the next step.',
        misconceptionId: exercise.misconceptionIds[0] ?? 'arithmetic-error',
        prerequisiteLessonId: exercise.prerequisiteSuggestion,
      };
    }

    case 'angle-deg': {
      if (typeof answer !== 'number' || !isFiniteNumber(answer)) {
        return {
          correct: false,
          summary: fr ? 'Écris un angle en degrés' : 'Enter an angle in degrees',
          detail: fr ? 'Entre un nombre en degrés.' : 'Provide a finite number in degrees.',
        };
      }
      const exp = expected as number;
      const diff = Math.abs(angleDiffDeg(answer, exp));
      if (diff <= Math.max(toleranceForDecimals(decimals), 0.1)) {
        return {
          correct: true,
          summary: fr ? 'Bravo !' : 'Correct',
          detail: fr
            ? `${answer}° pointe dans la bonne direction (${exp}°).`
            : `${answer}° points in the matching direction (${exp}°).`,
        };
      }
      if (Math.abs(angleDiffDeg(answer, -exp)) <= 0.1 && exp !== 0 && exp !== 180) {
        return {
          correct: false,
          summary: fr ? 'Vérifie le sens de rotation' : 'Check rotation direction',
          detail: fr
            ? 'Les angles positifs tournent dans le sens inverse des aiguilles.'
            : 'Positive angles turn counter-clockwise from +X toward +Y.',
          misconceptionId: 'angle-direction',
        };
      }
      return {
        correct: false,
        summary: fr ? 'Presque, essaie encore' : 'Not quite yet',
        detail: fr
          ? 'Rappel : 180° = π radians.'
          : 'Use 180° = π radians (and check the quadrant on the unit circle).',
        misconceptionId: 'angle-conversion',
      };
    }

    case 'vector-exact':
    case 'vector-unit': {
      if (!Array.isArray(answer) || !Array.isArray(expected)) {
        return {
          correct: false,
          summary: fr ? 'Remplis toutes les cases' : 'Enter all components',
          detail: fr
            ? 'Écris un nombre dans chaque case avant de vérifier.'
            : 'Fill in every coordinate box before checking.',
        };
      }
      if (answer.length !== expected.length || answer.some((n) => !isFiniteNumber(n))) {
        return {
          correct: false,
          summary: fr ? 'Réponse incomplète' : 'Incomplete or invalid vector',
          detail: fr ? 'Chaque case doit contenir un nombre.' : 'Every component must be a finite number.',
        };
      }
      const allClose = expected.every((expVal, i) => numsClose(answer[i], expVal, decimals));
      if (allClose) {
        if (exercise.graderId === 'vector-unit') {
          return {
            correct: true,
            summary: fr ? 'Bravo !' : 'Correct unit vector',
            detail: fr
              ? `${formatVec(answer)} a bien une longueur de 1 et garde la bonne direction.`
              : `${formatVec(answer)} has length 1 and keeps the original direction.`,
          };
        }
        return {
          correct: true,
          summary: fr ? 'Bravo !' : 'Correct',
          detail: fr
            ? `${formatVec(answer)} est exactement la bonne réponse.`
            : `${formatVec(answer)} matches the target coordinates.`,
        };
      }

      if (exercise.graderId === 'vector-unit') {
        const a3: [number, number, number] = [answer[0] ?? 0, answer[1] ?? 0, answer[2] ?? 0];
        const e3: [number, number, number] = [expected[0] ?? 0, expected[1] ?? 0, expected[2] ?? 0];
        const lenA = length3(a3);
        const normA = safeNormalize3(a3);
        const normE = safeNormalize3(e3);
        if (lenA < 1e-6) {
          return {
            correct: false,
            summary: fr ? 'Le vecteur zéro n’a pas de direction' : 'Zero vector has no unit direction',
            detail: fr
              ? 'Un vecteur unitaire doit avoir une longueur de 1. On ne peut pas normaliser (0, 0, 0).'
              : 'A unit vector must have length 1. (0, 0, 0) cannot be normalized.',
            misconceptionId: 'zero-vector',
          };
        }
        if (normA.ok && normE.ok) {
          const dot = normA.value[0] * normE.value[0] + normA.value[1] * normE.value[1] + normA.value[2] * normE.value[2];
          if (Math.abs(dot - 1) < 0.01) {
            return {
              correct: false,
              summary: fr ? 'Bon sens, mauvaise longueur' : 'Right direction, wrong length',
              detail: fr
                ? `La direction est bonne, mais la longueur vaut ${lenA.toFixed(3)} au lieu de 1. Divise chaque nombre par la longueur.`
                : `Your vector points the right way, but its length is ${lenA.toFixed(3)} instead of 1. Divide every component by the length.`,
              firstIncorrectStep: fr
                ? 'Divise chaque nombre par √(x² + y² + z²).'
                : 'Divide each component by √(x² + y² + z²).',
              misconceptionId: 'not-normalized',
            };
          }
          if (Math.abs(dot + 1) < 0.01) {
            return {
              correct: false,
              summary: fr ? 'Sens opposé' : 'Opposite direction',
              detail: fr
                ? 'La longueur est bonne, mais tous les signes sont inversés.'
                : 'Your length matches, but every sign is flipped. Keep the original signs when dividing by positive length.',
              misconceptionId: 'sign-reversed',
            };
          }
        }
      }

      if (answer.length >= 2 && numsClose(answer[0], expected[1], decimals) && numsClose(answer[1], expected[0], decimals)) {
        return {
          correct: false,
          summary: fr ? 'X et Y semblent inversés' : 'X and Y look swapped',
          detail: fr
            ? 'Le premier nombre est X (gauche/droite) et le deuxième est Y (bas/haut).'
            : 'The first number is X (left/right) and the second number is Y (up/down).',
          firstIncorrectStep: fr
            ? 'Lis d’abord X à plat, puis Y en hauteur.'
            : 'Read X first along the horizontal axis, then Y along the vertical axis.',
          misconceptionId: 'xy-swapped',
        };
      }

      return {
        correct: false,
        summary: fr ? 'Vérifie chaque nombre' : 'Check each component',
        detail: fr
          ? `Vérifie ${formatVec(answer)} axe par axe, ou ouvre un indice.`
          : `Compare ${formatVec(answer)} against each axis separately. Open a hint if you want the next step.`,
        misconceptionId: exercise.misconceptionIds[0] ?? 'component-error',
        prerequisiteLessonId: exercise.prerequisiteSuggestion,
      };
    }

    case 'choice-exact': {
      if (typeof answer !== 'string' || answer === '') {
        return {
          correct: false,
          summary: fr ? 'Choisis une réponse' : 'Choose an option',
          detail: fr ? 'Sélectionne une case avant de vérifier.' : 'Select one of the answers before checking.',
        };
      }
      if (answer === String(expected)) {
        return {
          correct: true,
          summary: fr ? 'Bravo !' : 'Correct',
          detail: fr
            ? 'Bien joué ! Tu peux ouvrir la solution si tu veux revoir l’explication.'
            : 'Good reasoning. Review the steps below if you want to double-check why.',
        };
      }
      return {
        correct: false,
        summary: fr ? 'Pas celle-là' : 'Not that one',
        detail: fr
          ? 'Teste l’idée dans la scène au-dessus ou lis un indice, puis réessaie.'
          : 'Test this idea in the scene above or read a hint, then try again.',
        misconceptionId: exercise.misconceptionIds[0] ?? 'concept-choice',
      };
    }

    case 'scene-target': {
      const current = sceneParams ?? (typeof answer === 'object' ? {} : {});
      const keys = Object.keys(inputs).filter((k) => k.startsWith('target_'));
      const tol = Number(inputs.tolerance ?? 0.25);
      const mismatches: string[] = [];
      for (const tk of keys) {
        const paramKey = tk.replace('target_', '');
        const expVal = Number(inputs[tk]);
        const curVal = Number(current[paramKey] ?? NaN);
        if (!isFiniteNumber(curVal) || Math.abs(curVal - expVal) > tol) {
          mismatches.push(
            fr
              ? `${paramKey} (actuel ${Number.isFinite(curVal) ? curVal.toFixed(1) : '?'}, cible ${expVal})`
              : `${paramKey} (now ${Number.isFinite(curVal) ? curVal.toFixed(1) : '?'}, goal ${expVal})`,
          );
        }
      }
      if (mismatches.length === 0) {
        return {
          correct: true,
          summary: fr ? 'Cible atteinte !' : 'Target reached',
          detail: fr
            ? 'Le point est exactement au bon endroit.'
            : 'The scene matches every required coordinate.',
        };
      }
      return {
        correct: false,
        summary: fr ? 'Ajuste encore un peu' : 'Keep adjusting the scene',
        detail: fr
          ? `À corriger : ${mismatches.join(', ')}. Utilise la poignée ou les boutons − et +.`
          : `Still off on: ${mismatches.join(', ')}. Use the handle or the −/+ step buttons.`,
        misconceptionId: 'scene-offset',
      };
    }

    default: {
      const match = JSON.stringify(answer) === JSON.stringify(expected);
      return {
        correct: match,
        summary: match ? (fr ? 'Bravo !' : 'Correct') : fr ? 'Essaie encore' : 'Try again',
        detail: match
          ? fr
            ? 'Bonne réponse.'
            : 'Answer matches.'
          : fr
            ? 'Vérifie tes valeurs et réessaie.'
            : 'Check your values and try again.',
      };
    }
  }
}
