/**
 * Pure TypeScript 3D graphics math utilities.
 *
 * Teaching conventions:
 * - Right-handed world coordinates: +X right, +Y up, +Z toward viewer.
 * - Camera looks along local -Z.
 * - Column vectors: v' = M * v, clip = P * V * M * position.
 * - Mat4 is stored in column-major order internally (matching WebGL and Three.js)
 *   with row-major display helpers so learners read matrices by rows first.
 * - Angles are radians internally; explicit degToRad / radToDeg helpers for UI.
 * - Screen Y points downward: (0, 0) is the top-left of the logical viewport.
 * - Never silently normalize a zero vector, invert a singular matrix, or divide
 *   by an invalid homogeneous coordinate.
 */

export type Vec2 = readonly [number, number];
export type Vec3 = readonly [number, number, number];
export type Vec4 = readonly [number, number, number, number];

/** 2x2 matrix stored row-major: [m00, m01, m10, m11] where column 0 = (m00, m10) = i-hat, column 1 = (m01, m11) = j-hat */
export type Mat2 = readonly [number, number, number, number];

/** 3x3 matrix stored column-major (matching WebGL / Three.js Matrix3) */
export type Mat3 = readonly [
  number, number, number,
  number, number, number,
  number, number, number,
];

/** 4x4 matrix stored column-major (matching WebGL / Three.js Matrix4) */
export type Mat4 = readonly [
  number, number, number, number,
  number, number, number, number,
  number, number, number, number,
  number, number, number, number,
];

export const EPSILON = 1e-6;

export type MathResult<T> =
  | { ok: true; value: T }
  | { ok: false; reason: 'zero-vector' | 'singular-matrix' | 'invalid-w' | 'behind-camera' | 'non-finite' | 'degenerate' };

export function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

export function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

export function roundTo(value: number, decimals = 4): number {
  if (!Number.isFinite(value)) return value;
  const factor = 10 ** decimals;
  const rounded = Math.round((value + Number.EPSILON * Math.sign(value || 1)) * factor) / factor;
  return Object.is(rounded, -0) ? 0 : rounded;
}

export function cleanZero(value: number): number {
  return Math.abs(value) < 1e-12 ? 0 : value;
}

export function degToRad(degrees: number): number {
  return (degrees * Math.PI) / 180;
}

export function radToDeg(radians: number): number {
  return (radians * 180) / Math.PI;
}

/** Normalize an angle in degrees to [0, 360) */
export function normalizeAngleDeg(degrees: number): number {
  const m = degrees % 360;
  return m < 0 ? m + 360 : m;
}

/** Smallest signed angular difference in degrees between a and b in [-180, 180] */
export function angleDiffDeg(a: number, b: number): number {
  const diff = ((a - b + 180) % 360 + 360) % 360 - 180;
  return diff === -180 ? 180 : diff;
}

// --- 1D signed displacement ---
export function signedDisplacement1D(start: number, target: number): number {
  return cleanZero(target - start);
}

// --- Vec2 ---
export function add2(a: Vec2, b: Vec2): Vec2 {
  return [a[0] + b[0], a[1] + b[1]];
}

export function sub2(a: Vec2, b: Vec2): Vec2 {
  return [a[0] - b[0], a[1] - b[1]];
}

export function scale2(v: Vec2, s: number): Vec2 {
  return [v[0] * s, v[1] * s];
}

export function lengthSq2(v: Vec2): number {
  return v[0] * v[0] + v[1] * v[1];
}

export function length2(v: Vec2): number {
  return Math.hypot(v[0], v[1]);
}

export function distance2(a: Vec2, b: Vec2): number {
  return Math.hypot(b[0] - a[0], b[1] - a[1]);
}

export function dot2(a: Vec2, b: Vec2): number {
  return a[0] * b[0] + a[1] * b[1];
}

export function safeNormalize2(v: Vec2, eps = EPSILON): MathResult<Vec2> {
  if (!isFiniteNumber(v[0]) || !isFiniteNumber(v[1])) {
    return { ok: false, reason: 'non-finite' };
  }
  const len = length2(v);
  if (len <= eps) {
    return { ok: false, reason: 'zero-vector' };
  }
  return { ok: true, value: [cleanZero(v[0] / len), cleanZero(v[1] / len)] };
}

// --- Vec3 ---
export function add3(a: Vec3, b: Vec3): Vec3 {
  return [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
}

export function sub3(a: Vec3, b: Vec3): Vec3 {
  return [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
}

export function scale3(v: Vec3, s: number): Vec3 {
  return [v[0] * s, v[1] * s, v[2] * s];
}

export function lengthSq3(v: Vec3): number {
  return v[0] * v[0] + v[1] * v[1] + v[2] * v[2];
}

export function length3(v: Vec3): number {
  return Math.hypot(v[0], v[1], v[2]);
}

export function distance3(a: Vec3, b: Vec3): number {
  return Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
}

export function dot3(a: Vec3, b: Vec3): number {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}

export function cross3(a: Vec3, b: Vec3): Vec3 {
  return [
    cleanZero(a[1] * b[2] - a[2] * b[1]),
    cleanZero(a[2] * b[0] - a[0] * b[2]),
    cleanZero(a[0] * b[1] - a[1] * b[0]),
  ];
}

export function safeNormalize3(v: Vec3, eps = EPSILON): MathResult<Vec3> {
  if (!isFiniteNumber(v[0]) || !isFiniteNumber(v[1]) || !isFiniteNumber(v[2])) {
    return { ok: false, reason: 'non-finite' };
  }
  const len = length3(v);
  if (len <= eps) {
    return { ok: false, reason: 'zero-vector' };
  }
  return {
    ok: true,
    value: [cleanZero(v[0] / len), cleanZero(v[1] / len), cleanZero(v[2] / len)],
  };
}

/** Angle in radians between two non-zero 3D vectors */
export function angleBetween3(a: Vec3, b: Vec3, eps = EPSILON): MathResult<number> {
  const na = safeNormalize3(a, eps);
  const nb = safeNormalize3(b, eps);
  if (!na.ok || !nb.ok) return { ok: false, reason: 'zero-vector' };
  const c = clamp(dot3(na.value, nb.value), -1, 1);
  return { ok: true, value: Math.acos(c) };
}

/** Vector projection of a onto b */
export function projectOnto3(a: Vec3, b: Vec3, eps = EPSILON): MathResult<{ scalar: number; vector: Vec3 }> {
  const bLenSq = lengthSq3(b);
  if (bLenSq <= eps * eps) return { ok: false, reason: 'zero-vector' };
  const bLen = Math.sqrt(bLenSq);
  const d = dot3(a, b);
  return {
    ok: true,
    value: {
      scalar: cleanZero(d / bLen),
      vector: scale3(b, d / bLenSq),
    },
  };
}

/** Unit face normal for triangle (a, b, c) using right-handed CCW winding */
export function triangleNormal(a: Vec3, b: Vec3, c: Vec3, eps = EPSILON): MathResult<Vec3> {
  const ab = sub3(b, a);
  const ac = sub3(c, a);
  const n = cross3(ab, ac);
  const res = safeNormalize3(n, eps);
  if (!res.ok) return { ok: false, reason: 'degenerate' };
  return res;
}

// --- Mat2 (row-major, columns are basis vectors i-hat and j-hat) ---
export function mat2FromBasis(iHat: Vec2, jHat: Vec2): Mat2 {
  return [iHat[0], jHat[0], iHat[1], jHat[1]];
}

export function mulMat2Vec2(m: Mat2, v: Vec2): Vec2 {
  return [
    cleanZero(m[0] * v[0] + m[1] * v[1]),
    cleanZero(m[2] * v[0] + m[3] * v[1]),
  ];
}

export function mulMat2(a: Mat2, b: Mat2): Mat2 {
  return [
    cleanZero(a[0] * b[0] + a[1] * b[2]),
    cleanZero(a[0] * b[1] + a[1] * b[3]),
    cleanZero(a[2] * b[0] + a[3] * b[2]),
    cleanZero(a[2] * b[1] + a[3] * b[3]),
  ];
}

export function detMat2(m: Mat2): number {
  return cleanZero(m[0] * m[3] - m[1] * m[2]);
}

export function safeInvertMat2(m: Mat2, eps = EPSILON): MathResult<Mat2> {
  const d = detMat2(m);
  if (!Number.isFinite(d)) return { ok: false, reason: 'non-finite' };
  if (Math.abs(d) <= eps) return { ok: false, reason: 'singular-matrix' };
  return {
    ok: true,
    value: [
      cleanZero(m[3] / d),
      cleanZero(-m[1] / d),
      cleanZero(-m[2] / d),
      cleanZero(m[0] / d),
    ],
  };
}

// --- Mat4 (column-major, matching WebGL and Three.js Matrix4.elements) ---
export function mat4Identity(): Mat4 {
  return [
    1, 0, 0, 0,
    0, 1, 0, 0,
    0, 0, 1, 0,
    0, 0, 0, 1,
  ];
}

/** Build column-major Mat4 from 16 row-major entries (r0c0, r0c1, r0c2, r0c3, ...) */
export function mat4FromRows(
  r0c0: number, r0c1: number, r0c2: number, r0c3: number,
  r1c0: number, r1c1: number, r1c2: number, r1c3: number,
  r2c0: number, r2c1: number, r2c2: number, r2c3: number,
  r3c0: number, r3c1: number, r3c2: number, r3c3: number,
): Mat4 {
  return [
    r0c0, r1c0, r2c0, r3c0,
    r0c1, r1c1, r2c1, r3c1,
    r0c2, r1c2, r2c2, r3c2,
    r0c3, r1c3, r2c3, r3c3,
  ];
}

/** Convert column-major Mat4 into 4 readable rows for math display */
export function mat4ToRows(m: Mat4): [Vec4, Vec4, Vec4, Vec4] {
  return [
    [cleanZero(m[0]), cleanZero(m[4]), cleanZero(m[8]), cleanZero(m[12])],
    [cleanZero(m[1]), cleanZero(m[5]), cleanZero(m[9]), cleanZero(m[13])],
    [cleanZero(m[2]), cleanZero(m[6]), cleanZero(m[10]), cleanZero(m[14])],
    [cleanZero(m[3]), cleanZero(m[7]), cleanZero(m[11]), cleanZero(m[15])],
  ];
}

export function mulMat4(a: Mat4, b: Mat4): Mat4 {
  const out = new Array<number>(16).fill(0);
  for (let col = 0; col < 4; col++) {
    for (let row = 0; row < 4; row++) {
      let sum = 0;
      for (let k = 0; k < 4; k++) {
        sum += a[k * 4 + row] * b[col * 4 + k];
      }
      out[col * 4 + row] = cleanZero(sum);
    }
  }
  return out as unknown as Mat4;
}

export function mulMat4Vec4(m: Mat4, v: Vec4): Vec4 {
  return [
    cleanZero(m[0] * v[0] + m[4] * v[1] + m[8] * v[2] + m[12] * v[3]),
    cleanZero(m[1] * v[0] + m[5] * v[1] + m[9] * v[2] + m[13] * v[3]),
    cleanZero(m[2] * v[0] + m[6] * v[1] + m[10] * v[2] + m[14] * v[3]),
    cleanZero(m[3] * v[0] + m[7] * v[1] + m[11] * v[2] + m[15] * v[3]),
  ];
}

export function mat4Translation(tx: number, ty: number, tz: number): Mat4 {
  return mat4FromRows(
    1, 0, 0, tx,
    0, 1, 0, ty,
    0, 0, 1, tz,
    0, 0, 0, 1,
  );
}

export function mat4Scale(sx: number, sy: number, sz: number): Mat4 {
  return mat4FromRows(
    sx, 0, 0, 0,
    0, sy, 0, 0,
    0, 0, sz, 0,
    0, 0, 0, 1,
  );
}

export function mat4RotationX(rad: number): Mat4 {
  const c = Math.cos(rad);
  const s = Math.sin(rad);
  return mat4FromRows(
    1, 0, 0, 0,
    0, c, -s, 0,
    0, s, c, 0,
    0, 0, 0, 1,
  );
}

export function mat4RotationY(rad: number): Mat4 {
  const c = Math.cos(rad);
  const s = Math.sin(rad);
  return mat4FromRows(
    c, 0, s, 0,
    0, 1, 0, 0,
    -s, 0, c, 0,
    0, 0, 0, 1,
  );
}

export function mat4RotationZ(rad: number): Mat4 {
  const c = Math.cos(rad);
  const s = Math.sin(rad);
  return mat4FromRows(
    c, -s, 0, 0,
    s, c, 0, 0,
    0, 0, 1, 0,
    0, 0, 0, 1,
  );
}

export function mat4PivotRotationZ(px: number, py: number, rad: number): Mat4 {
  return mulMat4(mulMat4(mat4Translation(px, py, 0), mat4RotationZ(rad)), mat4Translation(-px, -py, 0));
}

export function mat4Determinant(m: Mat4): number {
  const n11 = m[0], n12 = m[4], n13 = m[8], n14 = m[12];
  const n21 = m[1], n22 = m[5], n23 = m[9], n24 = m[13];
  const n31 = m[2], n32 = m[6], n33 = m[10], n34 = m[14];
  const n41 = m[3], n42 = m[7], n43 = m[11], n44 = m[15];

  const t11 = n23 * n34 * n42 - n24 * n33 * n42 + n24 * n32 * n43 - n22 * n34 * n43 - n23 * n32 * n44 + n22 * n33 * n44;
  const t12 = n14 * n33 * n42 - n13 * n34 * n42 - n14 * n32 * n43 + n12 * n34 * n43 + n13 * n32 * n44 - n12 * n33 * n44;
  const t13 = n13 * n24 * n42 - n14 * n23 * n42 + n14 * n22 * n43 - n12 * n24 * n43 - n13 * n22 * n44 + n12 * n23 * n44;
  const t14 = n14 * n23 * n32 - n13 * n24 * n32 - n14 * n22 * n33 + n12 * n24 * n33 + n13 * n22 * n34 - n12 * n23 * n34;

  return cleanZero(n11 * t11 + n21 * t12 + n31 * t13 + n41 * t14);
}

export function safeInvertMat4(m: Mat4, eps = EPSILON): MathResult<Mat4> {
  const n11 = m[0], n12 = m[4], n13 = m[8], n14 = m[12];
  const n21 = m[1], n22 = m[5], n23 = m[9], n24 = m[13];
  const n31 = m[2], n32 = m[6], n33 = m[10], n34 = m[14];
  const n41 = m[3], n42 = m[7], n43 = m[11], n44 = m[15];

  const t11 = n23 * n34 * n42 - n24 * n33 * n42 + n24 * n32 * n43 - n22 * n34 * n43 - n23 * n32 * n44 + n22 * n33 * n44;
  const t12 = n14 * n33 * n42 - n13 * n34 * n42 - n14 * n32 * n43 + n12 * n34 * n43 + n13 * n32 * n44 - n12 * n33 * n44;
  const t13 = n13 * n24 * n42 - n14 * n23 * n42 + n14 * n22 * n43 - n12 * n24 * n43 - n13 * n22 * n44 + n12 * n23 * n44;
  const t14 = n14 * n23 * n32 - n13 * n24 * n32 - n14 * n22 * n33 + n12 * n24 * n33 + n13 * n22 * n34 - n12 * n23 * n34;

  const det = n11 * t11 + n21 * t12 + n31 * t13 + n41 * t14;
  if (!Number.isFinite(det)) return { ok: false, reason: 'non-finite' };
  if (Math.abs(det) <= eps) return { ok: false, reason: 'singular-matrix' };

  const inv = 1 / det;
  const te: number[] = new Array(16);
  te[0] = t11 * inv;
  te[1] = (n24 * n33 * n41 - n23 * n34 * n41 - n24 * n31 * n43 + n21 * n34 * n43 + n23 * n31 * n44 - n21 * n33 * n44) * inv;
  te[2] = (n22 * n34 * n41 - n24 * n32 * n41 + n24 * n31 * n42 - n21 * n34 * n42 - n22 * n31 * n44 + n21 * n32 * n44) * inv;
  te[3] = (n23 * n32 * n41 - n22 * n33 * n41 - n23 * n31 * n42 + n21 * n33 * n42 + n22 * n31 * n43 - n21 * n32 * n43) * inv;

  te[4] = t12 * inv;
  te[5] = (n13 * n34 * n41 - n14 * n33 * n41 + n14 * n31 * n43 - n11 * n34 * n43 - n13 * n31 * n44 + n11 * n33 * n44) * inv;
  te[6] = (n14 * n32 * n41 - n12 * n34 * n41 - n14 * n31 * n42 + n11 * n34 * n42 + n12 * n31 * n44 - n11 * n32 * n44) * inv;
  te[7] = (n12 * n33 * n41 - n13 * n32 * n41 + n13 * n31 * n42 - n11 * n33 * n42 - n12 * n31 * n43 + n11 * n32 * n43) * inv;

  te[8] = t13 * inv;
  te[9] = (n14 * n23 * n41 - n13 * n24 * n41 - n14 * n21 * n43 + n11 * n24 * n43 + n13 * n21 * n44 - n11 * n23 * n44) * inv;
  te[10] = (n12 * n24 * n41 - n14 * n22 * n41 + n14 * n21 * n42 - n11 * n24 * n42 - n12 * n21 * n44 + n11 * n22 * n44) * inv;
  te[11] = (n13 * n22 * n41 - n12 * n23 * n41 - n13 * n21 * n42 + n11 * n23 * n42 + n12 * n21 * n43 - n11 * n22 * n43) * inv;

  te[12] = t14 * inv;
  te[13] = (n13 * n24 * n31 - n14 * n23 * n31 + n14 * n21 * n33 - n11 * n24 * n33 - n13 * n21 * n34 + n11 * n23 * n34) * inv;
  te[14] = (n14 * n22 * n31 - n12 * n24 * n31 - n14 * n21 * n32 + n11 * n24 * n32 + n12 * n21 * n34 - n11 * n22 * n34) * inv;
  te[15] = (n12 * n23 * n31 - n13 * n22 * n31 + n13 * n21 * n32 - n11 * n23 * n32 - n12 * n21 * n33 + n11 * n22 * n33) * inv;

  return { ok: true, value: te.map(cleanZero) as unknown as Mat4 };
}

/** Right-handed lookAt view matrix (camera looks along local -Z) */
export function mat4LookAt(eye: Vec3, target: Vec3, up: Vec3): MathResult<Mat4> {
  const zRes = safeNormalize3(sub3(eye, target));
  if (!zRes.ok) return { ok: false, reason: 'degenerate' };
  const z = zRes.value;
  const xRes = safeNormalize3(cross3(up, z));
  if (!xRes.ok) return { ok: false, reason: 'degenerate' };
  const x = xRes.value;
  const y = cross3(z, x);

  return {
    ok: true,
    value: mat4FromRows(
      x[0], x[1], x[2], -dot3(x, eye),
      y[0], y[1], y[2], -dot3(y, eye),
      z[0], z[1], z[2], -dot3(z, eye),
      0, 0, 0, 1,
    ),
  };
}

/** Right-handed perspective projection matching OpenGL / WebGL / Three.js NDC z in [-1, 1] */
export function mat4Perspective(fovYRad: number, aspect: number, near: number, far: number): MathResult<Mat4> {
  if (near <= 0 || far <= near || fovYRad <= 0 || fovYRad >= Math.PI || aspect <= 0) {
    return { ok: false, reason: 'degenerate' };
  }
  const f = 1 / Math.tan(fovYRad / 2);
  const nf = 1 / (near - far);
  return {
    ok: true,
    value: mat4FromRows(
      f / aspect, 0, 0, 0,
      0, f, 0, 0,
      0, 0, (far + near) * nf, 2 * far * near * nf,
      0, 0, -1, 0,
    ),
  };
}

/** Right-handed orthographic projection matching WebGL / Three.js NDC z in [-1, 1] */
export function mat4Orthographic(
  left: number,
  right: number,
  bottom: number,
  top: number,
  near: number,
  far: number,
): MathResult<Mat4> {
  if (right === left || top === bottom || far === near) {
    return { ok: false, reason: 'degenerate' };
  }
  const lr = 1 / (right - left);
  const bt = 1 / (top - bottom);
  const nf = 1 / (far - near);
  return {
    ok: true,
    value: mat4FromRows(
      2 * lr, 0, 0, -(right + left) * lr,
      0, 2 * bt, 0, -(top + bottom) * bt,
      0, 0, -2 * nf, -(far + near) * nf,
      0, 0, 0, 1,
    ),
  };
}

export type ClipStatus =
  | 'inside'
  | 'behind-camera'
  | 'clipped-near'
  | 'clipped-far'
  | 'clipped-left'
  | 'clipped-right'
  | 'clipped-top'
  | 'clipped-bottom'
  | 'invalid-w';

export interface ProjectedPoint {
  view: Vec4;
  clip: Vec4;
  clipStatus: ClipStatus;
  ndc: Vec3 | null;
  screen: Vec2 | null;
}

/**
 * Full camera-to-screen pipeline: clip = P * V * M * [x, y, z, 1].
 * Checks clip volume BEFORE dividing by w, and rejects w <= 0 (behind/on camera plane).
 */
export function projectWorldPoint(
  worldPos: Vec3,
  model: Mat4,
  view: Mat4,
  projection: Mat4,
  viewportWidth: number,
  viewportHeight: number,
  isPerspective = true,
): ProjectedPoint {
  const mv = mulMat4(view, model);
  const viewPt = mulMat4Vec4(mv, [worldPos[0], worldPos[1], worldPos[2], 1]);
  const clip = mulMat4Vec4(projection, viewPt);
  const [cx, cy, cz, cw] = clip;

  if (!Number.isFinite(cw) || Math.abs(cw) <= EPSILON) {
    return { view: viewPt, clip, clipStatus: 'invalid-w', ndc: null, screen: null };
  }
  if (isPerspective && cw < 0) {
    return { view: viewPt, clip, clipStatus: 'behind-camera', ndc: null, screen: null };
  }

  let clipStatus: ClipStatus = 'inside';
  if (cz < -cw - EPSILON) clipStatus = 'clipped-near';
  else if (cz > cw + EPSILON) clipStatus = 'clipped-far';
  else if (cx < -cw - EPSILON) clipStatus = 'clipped-left';
  else if (cx > cw + EPSILON) clipStatus = 'clipped-right';
  else if (cy < -cw - EPSILON) clipStatus = 'clipped-bottom';
  else if (cy > cw + EPSILON) clipStatus = 'clipped-top';

  const ndc: Vec3 = [cleanZero(cx / cw), cleanZero(cy / cw), cleanZero(cz / cw)];
  const screen: Vec2 = [
    cleanZero((ndc[0] * 0.5 + 0.5) * viewportWidth),
    cleanZero((0.5 - ndc[1] * 0.5) * viewportHeight), // screen Y downward
  ];

  return { view: viewPt, clip, clipStatus, ndc, screen };
}

/** Clip a 4D clip-space line segment against the 6 homogeneous planes (-w <= c <= w) before dividing by w */
export function clipSegmentHomogeneous(a: Vec4, b: Vec4): [Vec4, Vec4] | null {
  let t0 = 0;
  let t1 = 1;
  const planes: Array<(v: Vec4) => number> = [
    (v) => v[3] + v[0], // left:   x >= -w
    (v) => v[3] - v[0], // right:  x <=  w
    (v) => v[3] + v[1], // bottom: y >= -w
    (v) => v[3] - v[1], // top:    y <=  w
    (v) => v[3] + v[2], // near:   z >= -w
    (v) => v[3] - v[2], // far:    z <=  w
  ];

  for (const dist of planes) {
    const da = dist(a);
    const db = dist(b);
    if (da < 0 && db < 0) return null;
    if (da < 0 && db >= 0) {
      const t = da / (da - db);
      if (t > t0) t0 = t;
    } else if (da >= 0 && db < 0) {
      const t = da / (da - db);
      if (t < t1) t1 = t;
    }
    if (t0 > t1) return null;
  }

  const lerp4 = (t: number): Vec4 => [
    a[0] + (b[0] - a[0]) * t,
    a[1] + (b[1] - a[1]) * t,
    a[2] + (b[2] - a[2]) * t,
    a[3] + (b[3] - a[3]) * t,
  ];
  return [lerp4(t0), lerp4(t1)];
}

/** Deterministic PRNG (Mulberry32) for seeded replayable variants */
export function createSeededRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Parse a learner-typed numeric string accepting decimal commas and Unicode minus signs.
 * Returns null for incomplete inputs ("", "-", "+", ".", ",", "-.", "-,") or non-finite values.
 */
export function parseLocaleNumber(raw: string): number | null {
  const trimmed = raw
    .trim()
    .replace(/\s+/g, '')
    .replace(/\u2212|\u2013/g, '-') // Unicode minus / en-dash
    .replace(/\u066B/g, '.') // Arabic decimal separator
    .replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(',', '.');

  if (
    trimmed === '' ||
    trimmed === '-' ||
    trimmed === '+' ||
    trimmed === '.' ||
    trimmed === '-.' ||
    trimmed === '+.'
  ) {
    return null;
  }
  if (!/^[+-]?(\d+\.?\d*|\.\d+)$/.test(trimmed)) {
    return null;
  }
  // Do not commit trailing decimal point while typing
  if (trimmed.endsWith('.')) {
    return null;
  }
  const n = Number(trimmed);
  return Number.isFinite(n) ? cleanZero(n) : null;
}

export function isIncompleteNumberDraft(raw: string): boolean {
  const trimmed = raw
    .trim()
    .replace(/\s+/g, '')
    .replace(/\u2212|\u2013/g, '-')
    .replace(',', '.');
  return /^[+-]?(\d*\.)?$/.test(trimmed);
}
