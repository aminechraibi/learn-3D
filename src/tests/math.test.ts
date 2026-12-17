import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import {
  angleBetween3,
  angleDiffDeg,
  clipSegmentHomogeneous,
  createSeededRng,
  degToRad,
  detMat2,
  isIncompleteNumberDraft,
  length3,
  mat2FromBasis,
  mat4Identity,
  mat4LookAt,
  mat4Orthographic,
  mat4Perspective,
  mat4PivotRotationZ,
  mat4RotationY,
  mat4Translation,
  mulMat4,
  mulMat4Vec4,
  parseLocaleNumber,
  projectOnto3,
  projectWorldPoint,
  radToDeg,
  safeInvertMat2,
  safeInvertMat4,
  safeNormalize2,
  safeNormalize3,
  scale3,
  signedDisplacement1D,
  triangleNormal,
} from '../domain/math';

describe('Reference lesson 01a (signed displacement)', () => {
  it('matches all reference lesson answers', () => {
    expect(signedDisplacement1D(-2, 3)).toBe(5);
    expect(signedDisplacement1D(4, -1)).toBe(-5);
    expect(1 - 4).toBe(-3);
  });

  it('avoids negative zero', () => {
    expect(Object.is(signedDisplacement1D(3, 3), -0)).toBe(false);
    expect(signedDisplacement1D(3, 3)).toBe(0);
  });
});

describe('Reference lesson 04c (length and direction)', () => {
  it('normalizes (3, 4, 0) and (0, -3, 4)', () => {
    expect(length3([3, 4, 0])).toBeCloseTo(5, 10);
    const n1 = safeNormalize3([3, 4, 0]);
    expect(n1.ok).toBe(true);
    if (n1.ok) {
      expect(n1.value[0]).toBeCloseTo(0.6, 10);
      expect(n1.value[1]).toBeCloseTo(0.8, 10);
      expect(n1.value[2]).toBeCloseTo(0, 10);
      expect(scale3(n1.value, 10)).toEqual([6, 8, 0]);
    }

    const n2 = safeNormalize3([0, -3, 4]);
    expect(n2.ok).toBe(true);
    if (n2.ok) {
      expect(n2.value[0]).toBeCloseTo(0, 10);
      expect(n2.value[1]).toBeCloseTo(-0.6, 10);
      expect(n2.value[2]).toBeCloseTo(0.8, 10);
    }
  });

  it('rejects zero, near-zero, and non-finite vectors without dividing by zero', () => {
    expect(safeNormalize3([0, 0, 0])).toEqual({ ok: false, reason: 'zero-vector' });
    expect(safeNormalize3([1e-9, -1e-9, 0])).toEqual({ ok: false, reason: 'zero-vector' });
    expect(safeNormalize2([0, 0])).toEqual({ ok: false, reason: 'zero-vector' });
    expect(safeNormalize3([NaN, 1, 0])).toEqual({ ok: false, reason: 'non-finite' });
    expect(safeNormalize3([Infinity, 0, 0])).toEqual({ ok: false, reason: 'non-finite' });
  });
});

describe('Orientation & matrices', () => {
  it('computes angles, projections, and triangle normals safely', () => {
    const a = angleBetween3([1, 0, 0], [0, 1, 0]);
    expect(a.ok).toBe(true);
    if (a.ok) expect(radToDeg(a.value)).toBeCloseTo(90, 6);

    const p = projectOnto3([3, 2, 0], [4, 0, 0]);
    expect(p.ok).toBe(true);
    if (p.ok) {
      expect(p.value.scalar).toBeCloseTo(3, 6);
      expect(p.value.vector).toEqual([3, 0, 0]);
    }

    const n = triangleNormal([0, 0, 0], [2, 0, 0], [0, 2, 0]);
    expect(n.ok).toBe(true);
    if (n.ok) expect(n.value).toEqual([0, 0, 1]);

    const deg = triangleNormal([0, 0, 0], [2, 0, 0], [4, 0, 0]);
    expect(deg).toEqual({ ok: false, reason: 'degenerate' });
  });

  it('detects singular 2x2 and 4x4 matrices and inverts valid ones', () => {
    const singular2 = mat2FromBasis([2, 1], [4, 2]);
    expect(detMat2(singular2)).toBe(0);
    expect(safeInvertMat2(singular2)).toEqual({ ok: false, reason: 'singular-matrix' });

    const singular4 = mulMat4(mat4Translation(1, 2, 3), [
      1, 0, 0, 0,
      2, 0, 0, 0,
      0, 0, 1, 0,
      0, 0, 0, 1,
    ]);
    expect(safeInvertMat4(singular4)).toEqual({ ok: false, reason: 'singular-matrix' });

    const tr = mulMat4(mat4Translation(3, -2, 5), mat4RotationY(degToRad(37)));
    const inv = safeInvertMat4(tr);
    expect(inv.ok).toBe(true);
    if (inv.ok) {
      const prod = mulMat4(tr, inv.value);
      const id = mat4Identity();
      for (let i = 0; i < 16; i++) {
        expect(prod[i]).toBeCloseTo(id[i], 6);
      }
    }
  });

  it('keeps hinged pivot fixed during rotation', () => {
    const M = mat4PivotRotationZ(2, 0, degToRad(90));
    const hinge = mulMat4Vec4(M, [2, 0, 0, 1]);
    expect(hinge[0]).toBeCloseTo(2, 10);
    expect(hinge[1]).toBeCloseTo(0, 10);
  });

  it('handles wrapped angular difference', () => {
    expect(angleDiffDeg(350, 10)).toBeCloseTo(-20, 6);
    expect(angleDiffDeg(10, 350)).toBeCloseTo(20, 6);
  });
});

describe('Reference lesson 08c (camera-to-screen pipeline)', () => {
  const pRes = mat4Perspective(degToRad(90), 1, 0.1, 100);
  if (!pRes.ok) throw new Error('Expected valid perspective matrix');
  const P = pRes.value;
  const I = mat4Identity();

  it('matches all reference screen coordinates and clip statuses on 400x400', () => {
    const a = projectWorldPoint([1, 0, -2], I, I, P, 400, 400, true);
    expect(a.clipStatus).toBe('inside');
    expect(a.screen?.[0]).toBeCloseTo(300, 4);
    expect(a.screen?.[1]).toBeCloseTo(200, 4);

    const b = projectWorldPoint([1, 0, -4], I, I, P, 400, 400, true);
    expect(b.clipStatus).toBe('inside');
    expect(b.screen?.[0]).toBeCloseTo(250, 4);
    expect(b.screen?.[1]).toBeCloseTo(200, 4);

    const c = projectWorldPoint([1, 0, 2], I, I, P, 400, 400, true);
    expect(c.clipStatus).toBe('behind-camera');
    expect(c.screen).toBeNull();

    const d = projectWorldPoint([1, 0, -0.05], I, I, P, 400, 400, true);
    expect(d.clipStatus).toBe('clipped-near');

    const e = projectWorldPoint([0, 1, -2], I, I, P, 400, 400, true);
    expect(e.clipStatus).toBe('inside');
    expect(e.screen?.[0]).toBeCloseTo(200, 4);
    expect(e.screen?.[1]).toBeCloseTo(100, 4);
  });

  it('matches Three.js PerspectiveCamera view, projection, and Vector3.project', () => {
    const cam = new THREE.PerspectiveCamera(60, 16 / 9, 0.2, 50);
    cam.position.set(4, 3, 6);
    cam.up.set(0, 1, 0);
    cam.lookAt(-1, 0.5, -2);
    cam.updateMatrixWorld(true);
    cam.updateProjectionMatrix();

    const vRes = mat4LookAt([4, 3, 6], [-1, 0.5, -2], [0, 1, 0]);
    const prRes = mat4Perspective(degToRad(60), 16 / 9, 0.2, 50);
    expect(vRes.ok && prRes.ok).toBe(true);
    if (vRes.ok && prRes.ok) {
      for (let i = 0; i < 16; i++) {
        expect(vRes.value[i]).toBeCloseTo(cam.matrixWorldInverse.elements[i], 5);
        expect(prRes.value[i]).toBeCloseTo(cam.projectionMatrix.elements[i], 5);
      }

      const world = new THREE.Vector3(0.5, 1.2, -1.5);
      const projected = world.clone().project(cam);
      const manual = projectWorldPoint([0.5, 1.2, -1.5], I, vRes.value, prRes.value, 400, 400, true);
      expect(manual.ndc?.[0]).toBeCloseTo(projected.x, 5);
      expect(manual.ndc?.[1]).toBeCloseTo(projected.y, 5);
      expect(manual.ndc?.[2]).toBeCloseTo(projected.z, 5);
    }
  });

  it('rejects degenerate frustums and clips segments crossing the near plane', () => {
    expect(mat4Perspective(degToRad(90), 1, 0, 100).ok).toBe(false);
    expect(mat4Orthographic(1, 1, -1, 1, 0.1, 10).ok).toBe(false);

    const inside = mulMat4Vec4(P, [0, 0, -2, 1]);
    const behind = mulMat4Vec4(P, [0, 0, 2, 1]);
    const clipped = clipSegmentHomogeneous(inside, behind);
    expect(clipped).not.toBeNull();
    if (clipped) {
      expect(clipped[1][3]).toBeGreaterThan(0);
      expect(clipped[1][2] / clipped[1][3]).toBeCloseTo(-1, 5);
    }

    const bothBehind = clipSegmentHomogeneous(mulMat4Vec4(P, [0, 0, 1, 1]), mulMat4Vec4(P, [0, 0, 4, 1]));
    expect(bothBehind).toBeNull();
  });
});

describe('Deterministic RNG & locale-aware numeric parsing', () => {
  it('reproduces identical sequences for the same seed', () => {
    const a = createSeededRng(42);
    const b = createSeededRng(42);
    expect([a(), a(), a()]).toEqual([b(), b(), b()]);
  });

  it('parses decimal commas, Unicode minus, and Arabic-Indic digits', () => {
    expect(parseLocaleNumber('0,6')).toBe(0.6);
    expect(parseLocaleNumber('−3,5')).toBe(-3.5);
    expect(parseLocaleNumber('١٢٫٥')).toBe(12.5);
    expect(parseLocaleNumber('-0')).toBe(0);
  });

  it('rejects incomplete drafts without committing', () => {
    for (const draft of ['', '-', '+', '.', ',', '-.', '-,', '3.', '3,']) {
      expect(parseLocaleNumber(draft)).toBeNull();
      expect(isIncompleteNumberDraft(draft)).toBe(true);
    }
    expect(parseLocaleNumber('abc')).toBeNull();
    expect(isIncompleteNumberDraft('abc')).toBe(false);
  });
});
