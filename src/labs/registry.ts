import { createElement, lazy, Suspense, type ComponentType } from 'react';
import type { FormulaStep, LabId, Params } from '../domain/types';
import type { LabDefinition, LabProps } from './types';
import { translate } from '../content/translations';
import { LabLoadingStage } from '../ui/LoadingIndicator';
import {
  angleBetween3,
  degToRad,
  detMat2,
  distance3,
  dot3,
  length3,
  mat2FromBasis,
  mat4Identity,
  mat4LookAt,
  mat4Orthographic,
  mat4Perspective,
  mulMat2Vec2,
  projectOnto3,
  projectWorldPoint,
  radToDeg,
  roundTo,
  safeInvertMat2,
  safeNormalize3,
  triangleNormal,
  type Vec3,
} from '../domain/math';
// Eagerly import ONLY the lightweight pure-SVG NumberLineLab so first visit (01a) loads zero Three.js.
import { NumberLineLab } from './NumberLineLab';

const LazyGrid2DLab = lazy(() => import('./Grid2DLab').then((m) => ({ default: m.Grid2DLab })));
const LazyXyzSpaceLab = lazy(() => import('./XyzSpaceLab'));
const LazyRectangleLab = lazy(() => import('./RectangleLab'));
const LazyUnitCircleLab = lazy(() => import('./UnitCircleLab'));
const LazyVector2DLab = lazy(() => import('./Vector2DLab'));
const LazyOrientationLab = lazy(() => import('./OrientationLab'));
const LazyMatrixGridLab = lazy(() => import('./MatrixGridLab'));
const LazyTransformFrameLab = lazy(() => import('./TransformFrameLab'));
const LazyCameraFrustumLab = lazy(() => import('./CameraFrustumLab'));

const LAB_COMPONENTS: Record<LabId, ComponentType<LabProps>> = {
  'number-line': NumberLineLab,
  'grid-2d': LazyGrid2DLab,
  'xyz-space': LazyXyzSpaceLab,
  'rectangle-diagonal': LazyRectangleLab,
  'unit-circle': LazyUnitCircleLab,
  'vector-2d': LazyVector2DLab,
  'orientation-3d': LazyOrientationLab,
  'matrix-grid': LazyMatrixGridLab,
  'transform-frame': LazyTransformFrameLab,
  'camera-frustum': LazyCameraFrustumLab,
};

export function LabRenderer({ labId, ...props }: LabProps & { labId: LabId }) {
  const Comp = LAB_COMPONENTS[labId];
  if (labId === 'number-line') {
    return createElement(Comp, props);
  }
  return createElement(
    Suspense,
    {
      key: labId,
      fallback: createElement(LabLoadingStage, {
        label: translate(props.locale, 'loadingLab'),
        hint: translate(props.locale, 'loadingLabHint'),
      }),
    },
    createElement(Comp, props),
  );
}

const sNum = (n: number, d = 2) => {
  const r = roundTo(n, d);
  return r > 0 ? `+${r}` : String(r);
};

export const LAB_DEFINITIONS: Record<LabId, LabDefinition> = {
  'number-line': {
    id: 'number-line',
    chapterId: 1,
    title: 'Number line and signed steps',
    shortDescription: 'Move a point along one axis and compare start, position, target, and signed displacement.',
    usesWebGL: false,
    defaults: { min: -5, max: 5, step: 1, start: -2, x: -2, target: 3, showTarget: true },
    getControls: (p) => [
      { key: 'x', label: 'Point position (x)', kind: 'number', min: Number(p.min ?? -5), max: Number(p.max ?? 5), step: Number(p.step ?? 1), unit: 'units', axis: 'x' },
      { key: 'start', label: 'Start marker', kind: 'number', min: -5, max: 5, step: 1, unit: 'units' },
      { key: 'target', label: 'Target marker', kind: 'number', min: -5, max: 5, step: 1, unit: 'units' },
    ],
    getFormulas: (p) => {
      const start = Number(p.start ?? -2);
      const x = Number(p.x ?? -2);
      const target = Number(p.target ?? 3);
      const curDiff = roundTo(x - start, 2);
      const goalDiff = roundTo(target - start, 2);
      const dir = curDiff > 0 ? 'steps right' : curDiff < 0 ? 'steps left' : 'no movement';
      const goalDir = goalDiff > 0 ? 'right' : goalDiff < 0 ? 'left' : 'in place';
      return [
        {
          id: 'nl-rule',
          label: 'Displacement formula',
          plain: 'Subtract where you started from where you are now.',
          latex: '\\Delta x = x_{\\text{now}} - x_{\\text{start}}',
          fallback: 'dx = x_now - x_start',
          highlightKey: 'displacement',
        },
        {
          id: 'nl-sub',
          label: 'Your current move',
          plain: 'Substitute your current point and the start marker (parentheses protect negative signs).',
          latex: `\\Delta x = ${x} - (${start}) = ${sNum(curDiff)}\\quad\\text{(${Math.abs(curDiff)} ${dir})}`,
          fallback: `dx = ${x} - (${start}) = ${sNum(curDiff)} (${Math.abs(curDiff)} ${dir})`,
          highlightKey: 'displacement',
        },
        ...(p.showTarget !== false
          ? [
              {
                id: 'nl-goal',
                label: 'Move needed for target',
                plain: `From start ${start} to target ${sNum(target)} goes ${goalDir}.`,
                latex: `${target} - (${start}) = ${sNum(goalDiff)}`,
                fallback: `${target} - (${start}) = ${sNum(goalDiff)}`,
                highlightKey: 'target',
              } satisfies FormulaStep,
            ]
          : []),
      ];
    },
    getCode: (p) => {
      const start = Number(p.start ?? -2);
      const x = Number(p.x ?? -2);
      const target = Number(p.target ?? 3);
      const dx = roundTo(x - start, 2);
      const goalDx = roundTo(target - start, 2);
      return [
        `const start = ${start};`,
        `const x = ${x};`,
        `const target = ${target};`,
        ``,
        `// Signed displacement: positive = right, negative = left`,
        `const displacement = x - start; // ${sNum(dx)}`,
        `const toTarget = target - start; // ${sNum(goalDx)}`,
        `const reached = x === target; // ${x === target}`,
      ].join('\n');
    },
    getSnippets: () => [
      { id: 'nl-s1', label: 'Start at −2 → target +3', description: 'Guided example (+5 right)', params: { start: -2, x: 3, target: 3 } },
      { id: 'nl-s2', label: 'Start at 4 → target −1', description: 'Cross zero going left (−5)', params: { start: 4, x: -1, target: -1 } },
      { id: 'nl-s3', label: 'Origin reset', description: 'Both markers at 0', params: { start: 0, x: 0, target: 0 } },
    ],
    getSummary: (p) => {
      const start = Number(p.start ?? -2);
      const x = Number(p.x ?? -2);
      const target = Number(p.target ?? 3);
      const dx = roundTo(x - start, 2);
      return `Number line from ${p.min ?? -5} to ${p.max ?? 5}. Original start is at ${start}. Selected amber point is at ${x}, a signed displacement of ${sNum(dx)}. Target diamond is at ${target}.`;
    },
  },

  'grid-2d': {
    id: 'grid-2d',
    chapterId: 1,
    title: 'Ordered pairs and 2D grid',
    shortDescription: 'Place points with (x, y) pairs where +X points right and +Y points up.',
    usesWebGL: false,
    defaults: { x: 2, y: 3, targetX: -3, targetY: 2, showTarget: true, step: 1 },
    getControls: () => [
      { key: 'x', label: 'X (left / right)', kind: 'number', min: -5, max: 5, step: 1, axis: 'x' },
      { key: 'y', label: 'Y (down / up)', kind: 'number', min: -5, max: 5, step: 1, axis: 'y' },
    ],
    getFormulas: (p) => {
      const x = Number(p.x ?? 0);
      const y = Number(p.y ?? 0);
      const tx = Number(p.targetX ?? -3);
      const ty = Number(p.targetY ?? 2);
      return [
        {
          id: 'g-pair',
          label: 'Ordered pair',
          plain: 'Read the horizontal coordinate X first, then the vertical coordinate Y.',
          latex: `P = (x, y) = (${x},\\, ${y})`,
          fallback: `P = (${x}, ${y})`,
          highlightKey: 'x',
        },
        {
          id: 'g-step',
          label: 'Steps to target',
          plain: 'Compute X and Y changes independently.',
          latex: `\\Delta P = (${tx} - (${x}),\\; ${ty} - (${y})) = (${sNum(tx - x)},\\; ${sNum(ty - y)})`,
          fallback: `dP = (${sNum(tx - x)}, ${sNum(ty - y)})`,
          highlightKey: 'y',
        },
      ];
    },
    getCode: (p) => [
      `const x = ${Number(p.x ?? 0)}; // horizontal (+ right)`,
      `const y = ${Number(p.y ?? 0)}; // vertical (+ up)`,
      `const point = { x, y };`,
      `const target = { x: ${Number(p.targetX ?? -3)}, y: ${Number(p.targetY ?? 2)} };`,
      `const dx = target.x - point.x; // ${Number(p.targetX ?? -3) - Number(p.x ?? 0)}`,
      `const dy = target.y - point.y; // ${Number(p.targetY ?? 2) - Number(p.y ?? 0)}`,
    ].join('\n'),
    getSnippets: () => [
      { id: 'g-s1', label: 'Quadrant I (2, 3)', description: 'Both positive', params: { x: 2, y: 3 } },
      { id: 'g-s2', label: 'Quadrant II (−3, 2)', description: 'Left of zero, above zero', params: { x: -3, y: 2 } },
      { id: 'g-s3', label: 'Swap (3, 2)', description: 'Compare with (2, 3)', params: { x: 3, y: 2 } },
    ],
    getSummary: (p) => `2D grid from -5 to 5. Point P is at (${p.x ?? 0}, ${p.y ?? 0}). Target is at (${p.targetX ?? -3}, ${p.targetY ?? 2}).`,
  },

  'xyz-space': {
    id: 'xyz-space',
    chapterId: 1,
    title: '3D right-handed XYZ space',
    shortDescription: 'Explore depth along Z with +Y up, camera views (3D, Front, Side, Top), and plane dragging.',
    usesWebGL: true,
    defaults: { x: 2, y: 1, z: 2, targetX: -2, targetY: 2, targetZ: -1, showTarget: true, step: 1 },
    getControls: (p) => {
      if (p.roomProject === true) {
        const idx = Number(p.activeMarker ?? 1);
        return [
          {
            key: 'activeMarker',
            label: 'Active room marker',
            kind: 'select',
            options: [
              { value: '1', label: 'Marker 1 (goal: 2, 0, −2)' },
              { value: '2', label: 'Marker 2 (goal: −2, 2, −1)' },
              { value: '3', label: 'Marker 3 (goal: 1, 3, 2)' },
            ],
          },
          { key: `m${idx}x`, label: `Marker ${idx} — X`, kind: 'number', min: -4, max: 4, step: 1, unit: 'm', axis: 'x' },
          { key: `m${idx}y`, label: `Marker ${idx} — Y (height)`, kind: 'number', min: 0, max: 4, step: 1, unit: 'm', axis: 'y' },
          { key: `m${idx}z`, label: `Marker ${idx} — Z (depth)`, kind: 'number', min: -4, max: 4, step: 1, unit: 'm', axis: 'z' },
        ];
      }
      return [
        { key: 'x', label: 'X (right + / left −)', kind: 'number', min: -4, max: 4, step: 1, unit: 'm', axis: 'x' },
        { key: 'y', label: 'Y (up + / down −)', kind: 'number', min: -3, max: 4, step: 1, unit: 'm', axis: 'y' },
        { key: 'z', label: 'Z (toward you + / deeper −)', kind: 'number', min: -4, max: 4, step: 1, unit: 'm', axis: 'z' },
      ];
    },
    getFormulas: (p) => {
      const x = Number(p.x ?? 0);
      const y = Number(p.y ?? 0);
      const z = Number(p.z ?? 0);
      const tx = Number(p.targetX ?? -2);
      const ty = Number(p.targetY ?? 2);
      const tz = Number(p.targetZ ?? -1);
      const dist = distance3([x, y, z], [tx, ty, tz]);
      return [
        {
          id: 'xyz-pt',
          label: '3D position vector',
          plain: 'Right-handed coordinates: +X right, +Y up, +Z toward the viewer (−Z into the room).',
          latex: `P = \\begin{bmatrix} x \\\\ y \\\\ z \\end{bmatrix} = \\begin{bmatrix} ${x} \\\\ ${y} \\\\ ${z} \\end{bmatrix}`,
          fallback: `P = (${x}, ${y}, ${z})`,
          highlightKey: 'z',
        },
        {
          id: 'xyz-proj',
          label: 'Orthographic view projections',
          plain: 'Front view drops Z to show (X, Y). Side view drops X to show (Z, Y). Top view drops Y to show (X, Z).',
          latex: `\\text{Front: }(${x}, ${y}) \\quad \\text{Side: }(${z}, ${y}) \\quad \\text{Top: }(${x}, ${z})`,
          fallback: `Front (${x}, ${y}), Side (${z}, ${y}), Top (${x}, ${z})`,
          highlightKey: 'x',
        },
        {
          id: 'xyz-dist',
          label: 'Straight-line distance to target',
          plain: 'Distance combines all three axis differences.',
          latex: `d = ${roundTo(dist, 2)}\\text{ m}`,
          fallback: `d = ${roundTo(dist, 2)} m`,
          highlightKey: 'y',
        },
      ];
    },
    getCode: (p) => [
      `// Right-handed world: +X right, +Y up, -Z forward into the scene`,
      `const x = ${Number(p.x ?? 0)};`,
      `const y = ${Number(p.y ?? 0)};`,
      `const z = ${Number(p.z ?? 0)};`,
      `marker.position.set(x, y, z);`,
    ].join('\n'),
    getSnippets: () => [
      { id: 'xyz-1', label: 'Near viewer (0, 1, +3)', description: 'Positive Z comes closer', params: { x: 0, y: 1, z: 3 } },
      { id: 'xyz-2', label: 'Deep in room (0, 1, −3)', description: 'Same Front view, deeper Z!', params: { x: 0, y: 1, z: -3 } },
      { id: 'xyz-3', label: 'On the floor (2, 0, −2)', description: 'Y = 0 touches the floor', params: { x: 2, y: 0, z: -2 } },
    ],
    getSummary: (p) =>
      `3D right-handed room (+X right, +Y up, +Z toward viewer). Active marker at (${p.x ?? 0}, ${p.y ?? 0}, ${p.z ?? 0}). Target at (${p.targetX ?? -2}, ${p.targetY ?? 2}, ${p.targetZ ?? -1}). Use Front, Side, Top buttons or numeric steppers.`,
  },

  'rectangle-diagonal': {
    id: 'rectangle-diagonal',
    chapterId: 2,
    title: 'Rectangle, scale, and diagonal',
    shortDescription: 'Scale width and height and reveal the Pythagorean squares behind diagonal distance.',
    usesWebGL: false,
    defaults: { w: 3, h: 4, scale: 1, showSquares: true },
    getControls: () => [
      { key: 'w', label: 'Width (w)', kind: 'number', min: 0.5, max: 6, step: 0.5, unit: 'm', axis: 'x' },
      { key: 'h', label: 'Height (h)', kind: 'number', min: 0.5, max: 6, step: 0.5, unit: 'm', axis: 'y' },
      { key: 'scale', label: 'Scale factor (s)', kind: 'number', min: 0.5, max: 2, step: 0.25 },
      { key: 'showSquares', label: 'Show squared areas', kind: 'toggle' },
    ],
    getFormulas: (p) => {
      const w = roundTo(Number(p.w ?? 3) * Number(p.scale ?? 1), 2);
      const h = roundTo(Number(p.h ?? 4) * Number(p.scale ?? 1), 2);
      const sum = roundTo(w * w + h * h, 3);
      const d = Math.hypot(w, h);
      return [
        {
          id: 'r-1',
          label: 'Pythagorean theorem',
          plain: 'The square on the diagonal equals the sum of the squares on width and height.',
          latex: 'd = \\sqrt{w^2 + h^2}',
          fallback: 'd = sqrt(w^2 + h^2)',
          highlightKey: 'd',
        },
        {
          id: 'r-2',
          label: 'Substitute current lengths',
          plain: 'Square each side, add them, then take the square root.',
          latex: `d = \\sqrt{${w}^2 + ${h}^2} = \\sqrt{${roundTo(w * w, 2)} + ${roundTo(h * h, 2)}} = \\sqrt{${sum}} = ${roundTo(d, 3)}`,
          fallback: `d = sqrt(${roundTo(w * w, 2)} + ${roundTo(h * h, 2)}) = ${roundTo(d, 3)}`,
          highlightKey: 'd',
        },
      ];
    },
    getCode: (p) => {
      const w = roundTo(Number(p.w ?? 3) * Number(p.scale ?? 1), 2);
      const h = roundTo(Number(p.h ?? 4) * Number(p.scale ?? 1), 2);
      return [
        `const w = ${w};`,
        `const h = ${h};`,
        `const wSq = w * w; // ${roundTo(w * w, 2)}`,
        `const hSq = h * h; // ${roundTo(h * h, 2)}`,
        `const diagonal = Math.sqrt(wSq + hSq); // ${roundTo(Math.hypot(w, h), 3)}`,
      ].join('\n');
    },
    getSnippets: () => [
      { id: 'r-s1', label: '3–4–5 right triangle', description: 'Exact integer diagonal 5', params: { w: 3, h: 4, scale: 1 } },
      { id: 'r-s2', label: 'Half scale (1.5 × 2)', description: 'Diagonal scales to 2.5', params: { w: 3, h: 4, scale: 0.5 } },
    ],
    getSummary: (p) => `Rectangle width ${p.w ?? 3}, height ${p.h ?? 4}, scale ${p.scale ?? 1}.`,
  },

  'unit-circle': {
    id: 'unit-circle',
    chapterId: 3,
    title: 'Unit circle, sine, and cosine',
    shortDescription: 'Rotate an arm and watch cosine (x) and sine (y) trace synchronized wave graphs.',
    usesWebGL: false,
    defaults: { deg: 45, radius: 1 },
    getControls: () => [
      { key: 'deg', label: 'Angle (θ)', kind: 'number', min: 0, max: 360, step: 15, unit: '°' },
      { key: 'radius', label: 'Radius (r)', kind: 'number', min: 1, max: 5, step: 0.5, unit: 'm' },
    ],
    getFormulas: (p) => {
      const deg = Number(p.deg ?? 45);
      const r = Number(p.radius ?? 1);
      const rad = degToRad(deg);
      const c = Math.cos(rad);
      const s = Math.sin(rad);
      return [
        {
          id: 'uc-rad',
          label: 'Degrees to radians',
          plain: '180° equals π radians. Code functions like Math.cos expect radians.',
          latex: `\\theta_{\\text{rad}} = ${deg}^\\circ \\times \\frac{\\pi}{180^\\circ} \\approx ${roundTo(rad, 4)}\\text{ rad}`,
          fallback: `rad = ${deg} * pi / 180 = ${roundTo(rad, 4)}`,
        },
        {
          id: 'uc-xy',
          label: 'Point on the circle',
          plain: 'Cosine gives the horizontal X coordinate; sine gives the vertical Y coordinate.',
          latex: `x = ${r}\\cos(${deg}^\\circ) = ${roundTo(r * c, 3)},\\quad y = ${r}\\sin(${deg}^\\circ) = ${roundTo(r * s, 3)}`,
          fallback: `x = ${roundTo(r * c, 3)}, y = ${roundTo(r * s, 3)}`,
          highlightKey: 'cos',
        },
      ];
    },
    getCode: (p) => {
      const deg = Number(p.deg ?? 45);
      const r = Number(p.radius ?? 1);
      const rad = degToRad(deg);
      return [
        `const deg = ${deg};`,
        `const rad = deg * (Math.PI / 180); // ${roundTo(rad, 4)}`,
        `const radius = ${r};`,
        `const x = radius * Math.cos(rad); // ${roundTo(r * Math.cos(rad), 3)}`,
        `const y = radius * Math.sin(rad); // ${roundTo(r * Math.sin(rad), 3)}`,
      ].join('\n');
    },
    getSnippets: () => [
      { id: 'uc-0', label: '0° (right)', description: 'cos = 1, sin = 0', params: { deg: 0 } },
      { id: 'uc-90', label: '90° (π/2, top)', description: 'cos = 0, sin = 1', params: { deg: 90 } },
      { id: 'uc-180', label: '180° (π, left)', description: 'cos = −1, sin = 0', params: { deg: 180 } },
    ],
    getSummary: (p) => `Unit circle at angle ${p.deg ?? 45} degrees, radius ${p.radius ?? 1}.`,
  },

  'vector-2d': {
    id: 'vector-2d',
    chapterId: 4,
    title: 'Vectors, addition, and normalization',
    shortDescription: 'Compare points and displacements, add arrows head to tail, and split a vector into length and unit direction.',
    usesWebGL: false,
    defaults: { mode: 'normalize', vx: 3, vy: 4, vz: 0, ux: 2, uy: 1, scale: 1, ax: -2, ay: 1, lockDirection: false, magnitude: 5 },
    getControls: (p) => {
      const mode = String(p.mode ?? 'normalize');
      if (mode === 'add') {
        return [
          { key: 'ux', label: 'u.x', kind: 'number', min: -5, max: 5, step: 0.5, axis: 'x' },
          { key: 'uy', label: 'u.y', kind: 'number', min: -5, max: 5, step: 0.5, axis: 'y' },
          { key: 'scale', label: 'Scale k (for k·u)', kind: 'number', min: -2, max: 3, step: 0.5 },
          { key: 'vx', label: 'v.x', kind: 'number', min: -5, max: 5, step: 0.5, axis: 'x' },
          { key: 'vy', label: 'v.y', kind: 'number', min: -5, max: 5, step: 0.5, axis: 'y' },
        ];
      }
      if (mode === 'displacement') {
        return [
          { key: 'ax', label: 'Point A.x', kind: 'number', min: -5, max: 5, step: 1, axis: 'x' },
          { key: 'ay', label: 'Point A.y', kind: 'number', min: -5, max: 5, step: 1, axis: 'y' },
          { key: 'vx', label: 'Displacement v.x', kind: 'number', min: -5, max: 5, step: 1, axis: 'x' },
          { key: 'vy', label: 'Displacement v.y', kind: 'number', min: -5, max: 5, step: 1, axis: 'y' },
        ];
      }
      return [
        { key: 'vx', label: 'v.x', kind: 'number', min: -6, max: 6, step: 1, axis: 'x' },
        { key: 'vy', label: 'v.y', kind: 'number', min: -6, max: 6, step: 1, axis: 'y' },
        { key: 'vz', label: 'v.z', kind: 'number', min: -6, max: 6, step: 1, axis: 'z' },
        { key: 'lockDirection', label: 'Lock direction & vary magnitude', kind: 'toggle' },
        ...(p.lockDirection === true
          ? [{ key: 'magnitude', label: 'Target length (speed × time)', kind: 'number' as const, min: 0, max: 12, step: 1 }]
          : []),
      ];
    },
    getFormulas: (p) => {
      const mode = String(p.mode ?? 'normalize');
      const vx = Number(p.vx ?? 3);
      const vy = Number(p.vy ?? 4);
      const vz = Number(p.vz ?? 0);
      if (mode === 'add') {
        const ux = Number(p.ux ?? 2);
        const uy = Number(p.uy ?? 1);
        const k = Number(p.scale ?? 1);
        return [
          {
            id: 'v-add',
            label: 'Scale and add component by component',
            plain: 'Multiply u by k, then add matching x and y components.',
            latex: `${k}(${ux}, ${uy}) + (${vx}, ${vy}) = (${roundTo(k * ux + vx, 2)},\\, ${roundTo(k * uy + vy, 2)})`,
            fallback: `k*u + v = (${roundTo(k * ux + vx, 2)}, ${roundTo(k * uy + vy, 2)})`,
          },
        ];
      }
      const x2 = roundTo(vx * vx, 2);
      const y2 = roundTo(vy * vy, 2);
      const z2 = roundTo(vz * vz, 2);
      const len = length3([vx, vy, vz]);
      const norm = safeNormalize3([vx, vy, vz]);
      return [
        {
          id: 'v-sq',
          label: 'Squared components',
          plain: 'Square each coordinate before adding.',
          latex: `\\|v\\|^2 = (${vx})^2 + (${vy})^2 + (${vz})^2 = ${x2} + ${y2} + ${z2} = ${roundTo(x2 + y2 + z2, 2)}`,
          fallback: `|v|^2 = ${x2} + ${y2} + ${z2}`,
        },
        {
          id: 'v-len',
          label: 'Length (magnitude)',
          plain: 'Take the square root to get the length.',
          latex: `\\|v\\| = \\sqrt{${roundTo(x2 + y2 + z2, 2)}} = ${roundTo(len, 3)}`,
          fallback: `|v| = ${roundTo(len, 3)}`,
        },
        {
          id: 'v-norm',
          label: 'Unit direction vector',
          plain: norm.ok
            ? 'Divide every component by the length so the new length is 1.'
            : 'Cannot divide by zero: the zero vector has no direction.',
          latex: norm.ok
            ? `\\hat{v} = \\frac{1}{${roundTo(len, 3)}}(${vx}, ${vy}, ${vz}) = (${roundTo(norm.value[0], 3)},\\, ${roundTo(norm.value[1], 3)},\\, ${roundTo(norm.value[2], 3)})`
            : `\\hat{v} = \\text{undefined (}\\|v\\| = 0\\text{)}`,
          fallback: norm.ok
            ? `v_hat = (${roundTo(norm.value[0], 3)}, ${roundTo(norm.value[1], 3)}, ${roundTo(norm.value[2], 3)})`
            : 'v_hat = undefined (zero vector)',
        },
      ];
    },
    getCode: (p) => {
      const vx = Number(p.vx ?? 3);
      const vy = Number(p.vy ?? 4);
      const vz = Number(p.vz ?? 0);
      const len = length3([vx, vy, vz]);
      const norm = safeNormalize3([vx, vy, vz]);
      return [
        `const v = [${vx}, ${vy}, ${vz}];`,
        `const length = Math.hypot(v[0], v[1], v[2]); // ${roundTo(len, 3)}`,
        `if (length <= 1e-6) {`,
        `  // Never silently divide by zero!`,
        `  return null;`,
        `}`,
        `const unit = [v[0] / length, v[1] / length, v[2] / length];`,
        `// ${norm.ok ? `[${norm.value.map((n) => roundTo(n, 3)).join(', ')}]` : 'undefined'}`,
      ].join('\n');
    },
    getSnippets: () => [
      { id: 'v-1', label: 'Reference (3, 4, 0)', description: 'Length 5, unit (0.6, 0.8, 0)', params: { mode: 'normalize', vx: 3, vy: 4, vz: 0 } },
      { id: 'v-2', label: '3D example (0, −3, 4)', description: 'Length 5, unit (0, −0.6, 0.8)', params: { mode: 'normalize', vx: 0, vy: -3, vz: 4 } },
      { id: 'v-3', label: 'Zero vector (0, 0, 0)', description: 'No unit direction', params: { mode: 'normalize', vx: 0, vy: 0, vz: 0 } },
    ],
    getSummary: (p) => `Vector v = (${p.vx ?? 3}, ${p.vy ?? 4}, ${p.vz ?? 0}).`,
  },

  'orientation-3d': {
    id: 'orientation-3d',
    chapterId: 5,
    title: 'Dot product, projection, and normals',
    shortDescription: 'Measure alignment between vectors, cast shadows, reverse triangle winding, and detect degenerate triangles.',
    usesWebGL: false,
    defaults: { mode: 'dot', ax: 3, ay: 2, bx: 4, by: 0, lightDeg: 60, reverseWinding: false, degenerate: false },
    getControls: (p) => {
      if (String(p.mode) === 'normal') {
        return [
          { key: 'lightDeg', label: 'Light angle', kind: 'number', min: -180, max: 180, step: 15, unit: '°' },
          { key: 'reverseWinding', label: 'Reverse winding (CW)', kind: 'toggle' },
          { key: 'degenerate', label: 'Collapse C onto line (degenerate)', kind: 'toggle' },
        ];
      }
      return [
        { key: 'ax', label: 'a.x', kind: 'number', min: -5, max: 5, step: 1, axis: 'x' },
        { key: 'ay', label: 'a.y', kind: 'number', min: -5, max: 5, step: 1, axis: 'y' },
        { key: 'bx', label: 'b.x', kind: 'number', min: -5, max: 5, step: 1, axis: 'x' },
        { key: 'by', label: 'b.y', kind: 'number', min: -5, max: 5, step: 1, axis: 'y' },
      ];
    },
    getFormulas: (p) => {
      if (String(p.mode) === 'normal') {
        const rev = p.reverseWinding === true;
        const deg = p.degenerate === true;
        const a: Vec3 = [0, 0, 0];
        const b: Vec3 = [2, 0, 0];
        const c: Vec3 = deg ? [4, 0, 0] : [0, 2, 0];
        const n = triangleNormal(a, rev ? c : b, rev ? b : c);
        return [
          {
            id: 'o-n',
            label: 'Unit face normal',
            plain: 'Take the cross product of two edges from vertex A, then normalize.',
            latex: n.ok
              ? `\\hat{n} = \\text{normalize}(e_1 \\times e_2) = (${n.value.map((v) => roundTo(v, 2)).join(',\\, ')})`
              : `e_1 \\times e_2 = (0, 0, 0) \\implies \\text{degenerate}`,
            fallback: n.ok ? `n = (${n.value.join(', ')})` : 'degenerate triangle',
          },
        ];
      }
      const a: Vec3 = [Number(p.ax ?? 3), Number(p.ay ?? 2), 0];
      const b: Vec3 = [Number(p.bx ?? 4), Number(p.by ?? 0), 0];
      const d = dot3(a, b);
      const ang = angleBetween3(a, b);
      const proj = projectOnto3(a, b);
      return [
        {
          id: 'o-dot',
          label: 'Dot product',
          plain: 'Multiply matching components and add them. Positive means same general direction; 0 means 90°.',
          latex: `a \\cdot b = (${a[0]})(${b[0]}) + (${a[1]})(${b[1]}) = ${roundTo(d, 2)}`,
          fallback: `a.b = ${roundTo(d, 2)}`,
        },
        ...(ang.ok
          ? [
              {
                id: 'o-ang',
                label: 'Angle between vectors',
                plain: 'Normalize both vectors first, then take arccos of their dot product.',
                latex: `\\theta = ${roundTo(radToDeg(ang.value), 1)}^\\circ`,
                fallback: `theta = ${roundTo(radToDeg(ang.value), 1)} deg`,
              } satisfies FormulaStep,
            ]
          : []),
        ...(String(p.mode) === 'project' && proj.ok
          ? [
              {
                id: 'o-proj',
                label: 'Projection onto b',
                plain: 'The shadow of a landing along b.',
                latex: `\\text{proj}_b(a) = (${roundTo(proj.value.vector[0], 2)},\\, ${roundTo(proj.value.vector[1], 2)})`,
                fallback: `proj = (${roundTo(proj.value.vector[0], 2)}, ${roundTo(proj.value.vector[1], 2)})`,
              } satisfies FormulaStep,
            ]
          : []),
      ];
    },
    getCode: (p) => [
      `const dot = ${Number(p.ax ?? 3)} * ${Number(p.bx ?? 4)} + ${Number(p.ay ?? 2)} * ${Number(p.by ?? 0)};`,
      `// > 0 facing same way, 0 perpendicular, < 0 facing opposite`,
    ].join('\n'),
    getSnippets: () => [
      { id: 'o-1', label: 'Perpendicular (0, 3) & (4, 0)', description: 'Dot product equals 0', params: { mode: 'dot', ax: 0, ay: 3, bx: 4, by: 0 } as Params },
      { id: 'o-2', label: 'Reverse winding', description: 'Flips normal to −Z', params: { mode: 'normal', reverseWinding: true, degenerate: false } as Params },
    ],
    getSummary: (p) => `Orientation lab in ${p.mode ?? 'dot'} mode.`,
  },

  'matrix-grid': {
    id: 'matrix-grid',
    chapterId: 6,
    title: '2×2 matrix grid and determinant',
    shortDescription: 'Move basis vectors, watch grid area scale by the determinant, flip multiplication order, and spot singular cases.',
    usesWebGL: false,
    defaults: { mode: 'basis', ix: 1, iy: 0, jx: 0, jy: 1, px: 2, py: 1, order: 'AB' },
    getControls: (p) => {
      if (String(p.mode) === 'order') {
        return [
          {
            key: 'order',
            label: 'Multiplication order',
            kind: 'select',
            options: [
              { value: 'AB', label: 'A · B (shear first, then rotate 90°)' },
              { value: 'BA', label: 'B · A (rotate 90° first, then shear)' },
            ],
          },
          { key: 'px', label: 'p.x', kind: 'number', min: -3, max: 3, step: 1, axis: 'x' },
          { key: 'py', label: 'p.y', kind: 'number', min: -3, max: 3, step: 1, axis: 'y' },
        ];
      }
      return [
        { key: 'ix', label: 'î.x (column 1, row 1)', kind: 'number', min: -3, max: 3, step: 1, axis: 'x' },
        { key: 'iy', label: 'î.y (column 1, row 2)', kind: 'number', min: -3, max: 3, step: 1, axis: 'x' },
        { key: 'jx', label: 'ĵ.x (column 2, row 1)', kind: 'number', min: -3, max: 3, step: 1, axis: 'y' },
        { key: 'jy', label: 'ĵ.y (column 2, row 2)', kind: 'number', min: -3, max: 3, step: 1, axis: 'y' },
        { key: 'px', label: 'Test point p.x', kind: 'number', min: -3, max: 3, step: 1 },
        { key: 'py', label: 'Test point p.y', kind: 'number', min: -3, max: 3, step: 1 },
      ];
    },
    getFormulas: (p) => {
      const m = mat2FromBasis([Number(p.ix ?? 1), Number(p.iy ?? 0)], [Number(p.jx ?? 0), Number(p.jy ?? 1)]);
      const det = detMat2(m);
      const inv = safeInvertMat2(m);
      const tp = mulMat2Vec2(m, [Number(p.px ?? 2), Number(p.py ?? 1)]);
      return [
        {
          id: 'm-mul',
          label: 'Matrix times column vector',
          plain: 'The columns of M are where î and ĵ land.',
          latex: `\\begin{bmatrix}${m[0]} & ${m[1]} \\\\ ${m[2]} & ${m[3]}\\end{bmatrix}\\begin{bmatrix}${p.px ?? 2} \\\\ ${p.py ?? 1}\\end{bmatrix} = \\begin{bmatrix}${roundTo(tp[0], 2)} \\\\ ${roundTo(tp[1], 2)}\\end{bmatrix}`,
          fallback: `M*p = (${roundTo(tp[0], 2)}, ${roundTo(tp[1], 2)})`,
        },
        {
          id: 'm-det',
          label: 'Determinant and inverse',
          plain: inv.ok
            ? 'Area scales by |det|. Because det ≠ 0, the matrix is invertible.'
            : 'det = 0 means space collapsed; no inverse can recover the original point.',
          latex: `\\det(M) = (${m[0]})(${m[3]}) - (${m[1]})(${m[2]}) = ${roundTo(det, 2)}`,
          fallback: `det(M) = ${roundTo(det, 2)}`,
        },
      ];
    },
    getCode: (p) => [
      `const iHat = [${p.ix ?? 1}, ${p.iy ?? 0}]; // column 0`,
      `const jHat = [${p.jx ?? 0}, ${p.jy ?? 1}]; // column 1`,
      `const det = iHat[0] * jHat[1] - jHat[0] * iHat[1]; // ${detMat2(mat2FromBasis([Number(p.ix ?? 1), Number(p.iy ?? 0)], [Number(p.jx ?? 0), Number(p.jy ?? 1)]))}`,
    ].join('\n'),
    getSnippets: () => [
      { id: 'm-rot', label: 'Rotate 90° CCW', description: 'î=(0,1), ĵ=(−1,0), det=1', params: { mode: 'basis', ix: 0, iy: 1, jx: -1, jy: 0 } },
      { id: 'm-sing', label: 'Singular matrix', description: 'î=(2,1), ĵ=(2,1), det=0', params: { mode: 'basis', ix: 2, iy: 1, jx: 2, jy: 1 } },
    ],
    getSummary: (p) => `2x2 matrix with i-hat (${p.ix ?? 1}, ${p.iy ?? 0}) and j-hat (${p.jx ?? 0}, ${p.jy ?? 1}).`,
  },

  'transform-frame': {
    id: 'transform-frame',
    chapterId: 7,
    title: 'Transforms and hinged door pivot',
    shortDescription: 'Distinguish points (w=1) from directions (w=0), test TRS order, and rotate a door around its fixed hinge.',
    usesWebGL: false,
    defaults: { mode: 'pivot', pivotX: 2, pivotY: 0, doorWidth: 2, angle: 45, usePivot: true, tx: 2, ty: 1, x: 1, y: 1, w: 1, scale: 1, order: 'TRS' },
    getControls: (p) => {
      const mode = String(p.mode ?? 'pivot');
      if (mode === 'homogeneous') {
        return [
          { key: 'w', label: 'Homogeneous w (1=point, 0=direction)', kind: 'number', min: 0, max: 1, step: 1 },
          { key: 'tx', label: 'Translate X', kind: 'number', min: -3, max: 3, step: 1, axis: 'x' },
          { key: 'ty', label: 'Translate Y', kind: 'number', min: -3, max: 3, step: 1, axis: 'y' },
        ];
      }
      if (mode === 'trs') {
        return [
          {
            key: 'order',
            label: 'Compose order',
            kind: 'select',
            options: [
              { value: 'TRS', label: 'T · R · S (spin in place, then move)' },
              { value: 'RTS', label: 'R · T · S (move out, then orbit origin)' },
            ],
          },
          { key: 'tx', label: 'Translate X', kind: 'number', min: -3, max: 3, step: 1, axis: 'x' },
          { key: 'angle', label: 'Rotate Z', kind: 'number', min: 0, max: 360, step: 15, unit: '°' },
          { key: 'scale', label: 'Scale', kind: 'number', min: 0.5, max: 2, step: 0.25 },
        ];
      }
      return [
        { key: 'pivotX', label: 'Hinge X', kind: 'number', min: -2, max: 3, step: 1, axis: 'x' },
        { key: 'angle', label: 'Door swing angle', kind: 'number', min: -120, max: 120, step: 15, unit: '°' },
        { key: 'usePivot', label: 'Use pivot T(p)·R·T(−p)', kind: 'toggle' },
      ];
    },
    getFormulas: (p) => {
      if (String(p.mode) === 'homogeneous') {
        const w = Number(p.w ?? 1);
        return [
          {
            id: 'tf-h',
            label: 'Homogeneous translation',
            plain: 'Translation adds w · t, so directions with w = 0 ignore translation.',
            latex: `x' = x + ${w} \\cdot t_x,\\quad y' = y + ${w} \\cdot t_y`,
            fallback: `x' = x + ${w}*tx, y' = y + ${w}*ty`,
          },
        ];
      }
      return [
        {
          id: 'tf-piv',
          label: 'Rotate around a pivot',
          plain: 'Move the hinge to the origin, rotate, then move the hinge back.',
          latex: 'M = T(p_x, p_y)\\, R(\\theta)\\, T(-p_x, -p_y)',
          fallback: 'M = T(px, py) * R(theta) * T(-px, -py)',
        },
      ];
    },
    getCode: (p) => [
      `const pivotX = ${p.pivotX ?? 2};`,
      `const angleRad = (${p.angle ?? 45}) * Math.PI / 180;`,
      `// Column-vector order reads right to left:`,
      `const M = mul(translate(pivotX, 0), rotateZ(angleRad), translate(-pivotX, 0));`,
    ].join('\n'),
    getSnippets: () => [
      { id: 'tf-1', label: 'Pivot ON (hinge stays put)', description: 'Correct T·R·T⁻¹', params: { mode: 'pivot', usePivot: true, angle: 60 } },
      { id: 'tf-2', label: 'Pivot OFF (orbits origin)', description: 'Compare drift from wall', params: { mode: 'pivot', usePivot: false, angle: 60 } },
    ],
    getSummary: (p) => `Transform lab in ${p.mode ?? 'pivot'} mode, angle ${p.angle ?? 45} degrees.`,
  },

  'camera-frustum': {
    id: 'camera-frustum',
    chapterId: 8,
    title: 'Camera frustum and screen projection',
    shortDescription: 'Scrub depth in a 400×400 logical viewport, clip before dividing by w, and spin a manually projected wireframe cube.',
    usesWebGL: false,
    defaults: { px: 1, py: 0, pz: -2, fov: 90, near: 0.1, far: 100, camX: 0, camZ: 0, projection: 'perspective', showCube: false, cubeYaw: 30 },
    getControls: (p) => [
      { key: 'px', label: 'Point X', kind: 'number', min: -4, max: 4, step: 0.5, axis: 'x' },
      { key: 'py', label: 'Point Y', kind: 'number', min: -4, max: 4, step: 0.5, axis: 'y' },
      { key: 'pz', label: 'Point Z (depth, −Z is forward)', kind: 'number', min: -8, max: 3, step: 0.5, axis: 'z' },
      { key: 'fov', label: 'Vertical FOV', kind: 'number', min: 30, max: 120, step: 5, unit: '°' },
      {
        key: 'projection',
        label: 'Projection',
        kind: 'select',
        options: [
          { value: 'perspective', label: 'Perspective (divide by w)' },
          { value: 'ortho', label: 'Orthographic (parallel rays)' },
        ],
      },
      { key: 'showCube', label: 'Show wireframe cube', kind: 'toggle' },
      ...(p.showCube === true ? [{ key: 'cubeYaw', label: 'Cube yaw', kind: 'number' as const, min: 0, max: 360, step: 10, unit: '°' }] : []),
    ],
    getFormulas: (p) => {
      const px = Number(p.px ?? 1);
      const py = Number(p.py ?? 0);
      const pz = Number(p.pz ?? -2);
      const fov = Number(p.fov ?? 90);
      const near = Number(p.near ?? 0.1);
      const far = Number(p.far ?? 100);
      const isPersp = String(p.projection ?? 'perspective') !== 'ortho';
      const vRes = mat4LookAt([Number(p.camX ?? 0), 0, Number(p.camZ ?? 0)], [Number(p.camX ?? 0), 0, Number(p.camZ ?? 0) - 1], [0, 1, 0]);
      const pRes = isPersp ? mat4Perspective(degToRad(fov), 1, near, far) : mat4Orthographic(-3, 3, -3, 3, near, far);
      const res = projectWorldPoint([px, py, pz], mat4Identity(), vRes.ok ? vRes.value : mat4Identity(), pRes.ok ? pRes.value : mat4Identity(), 400, 400, isPersp);
      return [
        {
          id: 'c-clip',
          label: 'Clip space (before dividing by w)',
          plain: 'Multiply clip = P · V · M · [x, y, z, 1]ᵀ. Check −w ≤ x, y, z ≤ w before dividing.',
          latex: `\\text{clip} = (${res.clip.map((n) => roundTo(n, 2)).join(',\\, ')})`,
          fallback: `clip = (${res.clip.map((n) => roundTo(n, 2)).join(', ')})`,
        },
        {
          id: 'c-ndc',
          label: 'Perspective divide → NDC → Screen',
          plain:
            res.clipStatus === 'inside' && res.ndc && res.screen
              ? 'Divide x, y, z by w, then map [−1, 1] to 400×400 with screen Y pointing downward.'
              : `Status: ${res.clipStatus}. Do not project points behind the camera!`,
          latex:
            res.clipStatus === 'inside' && res.ndc && res.screen
              ? `\\text{NDC} = (${roundTo(res.ndc[0], 3)},\\, ${roundTo(res.ndc[1], 3)}) \\implies \\text{screen} = (${roundTo(res.screen[0], 1)},\\, ${roundTo(res.screen[1], 1)})`
              : `\\text{Rejected: } \\text{${res.clipStatus}}`,
          fallback:
            res.screen && res.clipStatus === 'inside'
              ? `screen = (${roundTo(res.screen[0], 1)}, ${roundTo(res.screen[1], 1)})`
              : `Rejected: ${res.clipStatus}`,
        },
      ];
    },
    getCode: (p) => [
      `// 400x400 logical viewport, camera at origin looking along -Z`,
      `const point = [${p.px ?? 1}, ${p.py ?? 0}, ${p.pz ?? -2}, 1];`,
      `const clip = mulMat4Vec4(P, mulMat4Vec4(V, point));`,
      `if (clip[3] <= 0) return 'behind-camera';`,
      `const ndcX = clip[0] / clip[3];`,
      `const ndcY = clip[1] / clip[3];`,
      `const screenX = (ndcX * 0.5 + 0.5) * 400;`,
      `const screenY = (0.5 - ndcY * 0.5) * 400; // Y downward`,
    ].join('\n'),
    getSnippets: () => [
      { id: 'c-1', label: '(1, 0, −2) → (300, 200)', description: 'Reference depth −2', params: { px: 1, py: 0, pz: -2, fov: 90, projection: 'perspective' } },
      { id: 'c-2', label: '(1, 0, −4) → (250, 200)', description: 'Twice as far, half as wide', params: { px: 1, py: 0, pz: -4, fov: 90, projection: 'perspective' } },
      { id: 'c-3', label: '(1, 0, +2) behind camera', description: 'Negative w — clipped!', params: { px: 1, py: 0, pz: 2, fov: 90, projection: 'perspective' } },
    ],
    getSummary: (p) => `Camera projection lab (${p.projection ?? 'perspective'}, FOV ${p.fov ?? 90}°). Point (${p.px ?? 1}, ${p.py ?? 0}, ${p.pz ?? -2}).`,
  },
};

export const VALID_LAB_IDS = new Set<string>(Object.keys(LAB_DEFINITIONS));

export function getMergedLabDefaults(labId: LabId, overrides: Params): Params {
  return { ...LAB_DEFINITIONS[labId].defaults, ...overrides };
}
