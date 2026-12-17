import type { ProjectDefinition } from '../domain/types';
import { degToRad, detMat2, mat2FromBasis, mat4Identity, mat4Perspective, mat4PivotRotationZ, mulMat4Vec4, projectWorldPoint, roundTo, safeNormalize3 } from '../domain/math';

export const PLAYABLE_PROJECTS: ProjectDefinition[] = [
  {
    id: 'project-01',
    chapterId: 1,
    title: 'Room coordinate markers',
    criterion: 'Place three markers at given coordinates in a room',
    labId: 'xyz-space',
    defaults: {
      roomProject: true,
      activeMarker: '1',
      m1x: 0, m1y: 0, m1z: 0,
      m2x: 0, m2y: 0, m2z: 0,
      m3x: 0, m3y: 0, m3z: 0,
      step: 1,
    },
    instructions: [
      'Select Marker 1 and place it on the floor at (2, 0, −2).',
      'Select Marker 2 and place it on the left wall area at (−2, 2, −1).',
      'Select Marker 3 and place it high and near the viewer at (1, 3, 2).',
      'Confirm alignment using the Front, Side, and Top camera views.',
    ],
    selfReviewPrompts: [
      { id: 'views', label: 'I checked all three markers from Front, Side, and Top views.' },
      { id: 'depth', label: 'I can explain why Marker 1 (−Z) is deeper in the room than Marker 3 (+Z).' },
    ],
    evaluate: (p) => {
      const check = (idx: number, gx: number, gy: number, gz: number) => {
        const x = Number(p[`m${idx}x`] ?? 0);
        const y = Number(p[`m${idx}y`] ?? 0);
        const z = Number(p[`m${idx}z`] ?? 0);
        const ok = x === gx && y === gy && z === gz;
        return {
          id: `m${idx}`,
          label: `Marker ${idx} at (${gx}, ${gy}, ${gz})`,
          passed: ok,
          detail: ok ? 'Exact match' : `Currently (${x}, ${y}, ${z})`,
        };
      };
      return [
        check(1, 2, 0, -2),
        check(2, -2, 2, -1),
        check(3, 1, 3, 2),
      ];
    },
  },
  {
    id: 'project-02',
    chapterId: 2,
    title: '3–4–5 diagonal ruler',
    criterion: 'Build a ruler that measures a 3–4–5 triangle',
    labId: 'rectangle-diagonal',
    defaults: { w: 2, h: 2, scale: 1, showSquares: true },
    instructions: [
      'Set the scaled width and height to 3 and 4 (or 4 and 3).',
      'Verify that the diagonal equals exactly 5 and the squared areas sum to 25.',
    ],
    selfReviewPrompts: [
      { id: 'sq', label: 'I enabled squared areas and verified 9 + 16 = 25.' },
    ],
    evaluate: (p) => {
      const w = roundTo(Number(p.w ?? 0) * Number(p.scale ?? 1), 2);
      const h = roundTo(Number(p.h ?? 0) * Number(p.scale ?? 1), 2);
      const d = Math.hypot(w, h);
      const legs = (w === 3 && h === 4) || (w === 4 && h === 3);
      return [
        { id: 'legs', label: 'Legs measure 3 and 4', passed: legs, detail: `Now ${w} × ${h}` },
        { id: 'diag', label: 'Diagonal equals 5', passed: Math.abs(d - 5) < 0.01, detail: `Now ${roundTo(d, 3)}` },
        { id: 'squares', label: 'Squared areas visible', passed: p.showSquares === true, detail: p.showSquares === true ? 'Shown' : 'Hidden' },
      ];
    },
  },
  {
    id: 'project-03',
    chapterId: 3,
    title: 'Constant-radius orbit',
    criterion: 'Move a point around a circle while preserving radius',
    labId: 'unit-circle',
    defaults: { deg: 0, radius: 1 },
    instructions: [
      'Set radius r = 3 m.',
      'Rotate the arm to θ = 120° (a point in Quadrant II) and confirm √(x² + y²) stays 3.',
    ],
    selfReviewPrompts: [
      { id: 'wave', label: 'I watched the cos(θ) and sin(θ) graphs track the rotating arm.' },
    ],
    evaluate: (p) => {
      const r = Number(p.radius ?? 1);
      const deg = Number(p.deg ?? 0);
      const x = r * Math.cos(degToRad(deg));
      const y = r * Math.sin(degToRad(deg));
      const dist = Math.hypot(x, y);
      return [
        { id: 'r', label: 'Radius equals 3 m', passed: Math.abs(r - 3) < 0.01, detail: `Now ${r} m` },
        { id: 'ang', label: 'Angle moved to 120°', passed: Math.abs(deg - 120) < 1, detail: `Now ${deg}°` },
        { id: 'pres', label: 'Distance √(x² + y²) preserved at 3', passed: Math.abs(dist - 3) < 0.001, detail: `Computed ${roundTo(dist, 4)}` },
      ];
    },
  },
  {
    id: 'project-04',
    chapterId: 4,
    title: 'Constant-speed navigation',
    criterion: 'Navigate to a target at constant speed without overshooting',
    labId: 'vector-2d',
    defaults: { mode: 'normalize', vx: 3, vy: 4, vz: 0, lockDirection: false, magnitude: 5 },
    instructions: [
      'Keep vector v = (3, 4, 0) (unit direction (0.6, 0.8, 0)).',
      'Toggle "Lock direction" on.',
      'Set the target length to 10 (or 3 to stop short of 5 without overshooting). For this check, set magnitude = 3 (less than distance 5).',
    ],
    selfReviewPrompts: [
      { id: 'zero', label: 'I tested (0, 0, 0) and confirmed the zero-vector warning appears.' },
    ],
    evaluate: (p) => {
      const v: [number, number, number] = [Number(p.vx ?? 0), Number(p.vy ?? 0), Number(p.vz ?? 0)];
      const n = safeNormalize3(v);
      const mag = Number(p.magnitude ?? 0);
      return [
        { id: 'dir', label: 'Non-zero direction along (3, 4, 0)', passed: n.ok && Math.abs(n.value[0] - 0.6) < 0.01 && Math.abs(n.value[1] - 0.8) < 0.01, detail: n.ok ? `v̂ = (${n.value.map((c) => roundTo(c, 2)).join(', ')})` : 'Undefined' },
        { id: 'lock', label: 'Direction locked', passed: p.lockDirection === true, detail: p.lockDirection === true ? 'Locked' : 'Unlocked' },
        { id: 'clamp', label: 'Step length clamped ≤ 5 (at 3)', passed: mag > 0 && mag <= 3, detail: `Now ${mag}` },
      ];
    },
  },
  {
    id: 'project-05',
    chapterId: 5,
    title: 'Face normal inspector',
    criterion: 'Display a unit face normal and detect a degenerate triangle',
    labId: 'orientation-3d',
    defaults: { mode: 'normal', lightDeg: 60, reverseWinding: false, degenerate: false },
    instructions: [
      'Start with CCW winding and verify n̂ = (0, 0, 1).',
      'Flip winding to CW to verify n̂ reverses to (0, 0, −1).',
      'Toggle "Collapse C onto line (degenerate)" to trigger the degenerate detector.',
    ],
    selfReviewPrompts: [
      { id: 'flip', label: 'I verified reversing winding flips the normal and shading.' },
      { id: 'deg', label: 'I can explain why collinear vertices have no unit normal.' },
    ],
    evaluate: (p) => [
      { id: 'mode', label: 'Normal inspector active', passed: String(p.mode) === 'normal', detail: String(p.mode) },
      { id: 'deg', label: 'Degenerate triangle detected', passed: p.degenerate === true, detail: p.degenerate === true ? 'Alert active' : 'Toggle degenerate on' },
    ],
  },
  {
    id: 'project-06',
    chapterId: 6,
    title: 'Inverse transform decoder',
    criterion: 'Recover an original point and explain a singular case',
    labId: 'matrix-grid',
    defaults: { mode: 'basis', ix: 1, iy: 0, jx: 0, jy: 1, px: 2, py: 1 },
    instructions: [
      'Configure a singular matrix where det(M) = 0 with non-zero î (for example î = (2, 1), ĵ = (2, 1)).',
    ],
    selfReviewPrompts: [
      { id: 'recover', label: 'I verified an invertible matrix (det ≠ 0) can be inverted to recover p.' },
      { id: 'explain', label: 'I can explain why det = 0 collapses area and prevents recovery.' },
    ],
    evaluate: (p) => {
      const m = mat2FromBasis([Number(p.ix ?? 0), Number(p.iy ?? 0)], [Number(p.jx ?? 0), Number(p.jy ?? 0)]);
      const det = detMat2(m);
      const nonZero = Math.hypot(m[0], m[2]) > 0.1;
      return [
        { id: 'nz', label: 'Non-zero basis vector î', passed: nonZero, detail: `î = (${m[0]}, ${m[2]})` },
        { id: 'det', label: 'Determinant equals 0 (singular)', passed: Math.abs(det) < 1e-4, detail: `det = ${roundTo(det, 2)}` },
      ];
    },
  },
  {
    id: 'project-07',
    chapterId: 7,
    title: 'Hinged door pivot',
    criterion: 'Build a hinged door whose hinge stays fixed',
    labId: 'transform-frame',
    defaults: { mode: 'pivot', pivotX: 2, pivotY: 0, doorWidth: 2, angle: 0, usePivot: false },
    instructions: [
      'Turn on "Use pivot T(p)·R·T(−p)".',
      'Swing the door open to at least 60° and confirm the hinge drift remains 0.',
    ],
    selfReviewPrompts: [
      { id: 'compare', label: 'I toggled pivot off first to observe the door detaching from the wall.' },
    ],
    evaluate: (p) => {
      const px = Number(p.pivotX ?? 2);
      const ang = Number(p.angle ?? 0);
      const usePivot = p.usePivot === true;
      const M = mat4PivotRotationZ(px, 0, degToRad(ang));
      const h = usePivot ? mulMat4Vec4(M, [px, 0, 0, 1]) : [px * Math.cos(degToRad(ang)), px * Math.sin(degToRad(ang)), 0, 1];
      const drift = Math.hypot(h[0] - px, h[1]);
      return [
        { id: 'piv', label: 'Pivot transform enabled', passed: usePivot, detail: usePivot ? 'On' : 'Off' },
        { id: 'open', label: 'Door swung open ≥ 60°', passed: Math.abs(ang) >= 60, detail: `Now ${ang}°` },
        { id: 'drift', label: 'Hinge stays fixed (drift = 0)', passed: drift < 0.001, detail: `Drift ${roundTo(drift, 3)}` },
      ];
    },
  },
  {
    id: 'project-08',
    chapterId: 8,
    title: 'Manual wireframe cube',
    criterion: 'Make a rotating wireframe cube using Canvas and manual projection',
    labId: 'camera-frustum',
    defaults: { px: 1, py: 0, pz: -2, fov: 90, near: 0.1, far: 100, camX: 0, camZ: 0, projection: 'perspective', showCube: false, cubeYaw: 0 },
    instructions: [
      'Enable "Show wireframe cube" using perspective projection at 90° FOV.',
      'Rotate the cube (via Spin cube or the yaw slider) to confirm edges project cleanly and clip before ÷ w.',
    ],
    selfReviewPrompts: [
      { id: 'ref', label: 'I verified (1, 0, −2) projects to (300, 200) and (1, 0, 2) is clipped behind the camera.' },
    ],
    evaluate: (p) => {
      const fov = Number(p.fov ?? 90);
      const pRes = mat4Perspective(degToRad(fov), 1, 0.1, 100);
      const proj = pRes.ok ? projectWorldPoint([1, 0, -2], mat4Identity(), mat4Identity(), pRes.value, 400, 400, true) : null;
      const matchesRef = Boolean(proj?.screen && Math.abs(proj.screen[0] - 300) < 0.1 && Math.abs(proj.screen[1] - 200) < 0.1);
      return [
        { id: 'cube', label: 'Wireframe cube visible', passed: p.showCube === true, detail: p.showCube === true ? 'Visible' : 'Hidden' },
        { id: 'persp', label: 'Perspective 90° matches (300, 200)', passed: String(p.projection) === 'perspective' && matchesRef, detail: proj?.screen ? `(${roundTo(proj.screen[0], 1)}, ${roundTo(proj.screen[1], 1)})` : '—' },
        { id: 'rot', label: 'Cube rotated away from 0°', passed: Number(p.cubeYaw ?? 0) !== 0, detail: `Yaw ${p.cubeYaw ?? 0}°` },
      ];
    },
  },
];

export function getProjectById(id: string): ProjectDefinition | null {
  return PLAYABLE_PROJECTS.find((p) => p.id === id) ?? null;
}

export function getProjectForChapter(chapterId: number): ProjectDefinition | null {
  return PLAYABLE_PROJECTS.find((p) => p.chapterId === chapterId) ?? null;
}
