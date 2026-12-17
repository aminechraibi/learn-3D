import { useEffect, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import type { LabProps } from './types';
import {
  clipSegmentHomogeneous,
  degToRad,
  mat4Identity,
  mat4LookAt,
  mat4Orthographic,
  mat4Perspective,
  mat4RotationX,
  mat4RotationY,
  mat4Translation,
  mulMat4,
  mulMat4Vec4,
  projectWorldPoint,
  roundTo,
  type Vec3,
} from '../domain/math';

const LOGICAL_W = 400;
const LOGICAL_H = 400;

const CUBE_VERTS: Vec3[] = [
  [-0.9, -0.9, -0.9],
  [0.9, -0.9, -0.9],
  [0.9, 0.9, -0.9],
  [-0.9, 0.9, -0.9],
  [-0.9, -0.9, 0.9],
  [0.9, -0.9, 0.9],
  [0.9, 0.9, 0.9],
  [-0.9, 0.9, 0.9],
];

const CUBE_EDGES: [number, number][] = [
  [0, 1], [1, 2], [2, 3], [3, 0],
  [4, 5], [5, 6], [6, 7], [7, 4],
  [0, 4], [1, 5], [2, 6], [3, 7],
];

export function CameraFrustumLab({ params, onChange, reducedMotion }: LabProps) {
  const frustumRef = useRef<HTMLCanvasElement | null>(null);
  const screenRef = useRef<HTMLCanvasElement | null>(null);
  const [spinning, setSpinning] = useState(false);

  const px = Number(params.px ?? 1);
  const py = Number(params.py ?? 0);
  const pz = Number(params.pz ?? -2);
  const fov = Number(params.fov ?? 90);
  const near = Number(params.near ?? 0.1);
  const far = Number(params.far ?? 100);
  const camX = Number(params.camX ?? 0);
  const camZ = Number(params.camZ ?? 0);
  const projectionMode = String(params.projection ?? 'perspective');
  const showCube = params.showCube === true;
  const cubeYaw = Number(params.cubeYaw ?? 30);

  // Optional gentle wireframe cube spin
  useEffect(() => {
    if (!spinning || !showCube || reducedMotion) return;
    let id = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const next = (cubeYaw + dt * 40) % 360;
      onChange({ cubeYaw: Math.round(next) }, false);
      id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [spinning, showCube, reducedMotion, cubeYaw, onChange]);

  const viewRes = mat4LookAt([camX, 0, camZ], [camX, 0, camZ - 1], [0, 1, 0]);
  const view = viewRes.ok ? viewRes.value : mat4Identity();
  const isPersp = projectionMode !== 'ortho';
  const projRes = isPersp
    ? mat4Perspective(degToRad(fov), 1, Math.max(0.05, near), Math.max(near + 1, far))
    : mat4Orthographic(-3, 3, -3, 3, Math.max(0.05, near), Math.max(near + 1, far));
  const proj = projRes.ok ? projRes.value : mat4Identity();

  const projected = projectWorldPoint([px, py, pz], mat4Identity(), view, proj, LOGICAL_W, LOGICAL_H, isPersp);

  useEffect(() => {
    const isDark = document.documentElement.classList.contains('dark');
    const bg = isDark ? '#0D192C' : '#F2F7FF';
    const grid = isDark ? '#1A2D4C' : '#DCE6F5';
    const ink = isDark ? '#EEF4FD' : '#102544';
    const muted = isDark ? '#93AED3' : '#4C658A';
    const primary = isDark ? '#6EA6FF' : '#1254C4';
    const err = isDark ? '#FF8A80' : '#B42318';

    // 1. Top-down frustum canvas (XZ)
    const fc = frustumRef.current;
    if (fc) {
      const r = fc.getBoundingClientRect();
      const w = Math.max(1, Math.floor(r.width));
      const h = Math.max(1, Math.floor(r.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      fc.width = Math.floor(w * dpr);
      fc.height = Math.floor(h * dpr);
      const ctx = fc.getContext('2d');
      if (ctx) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, w, h);

        // Map world z in [-8, +3] vertically (-Z up), x in [-5, 5] horizontally
        const toX = (wx: number) => w * 0.5 + (wx / 10) * w;
        const toY = (wz: number) => h * 0.72 + (wz / 10) * h;

        ctx.strokeStyle = grid;
        ctx.lineWidth = 1;
        for (let i = -5; i <= 5; i++) {
          ctx.beginPath();
          ctx.moveTo(toX(i), 0);
          ctx.lineTo(toX(i), h);
          ctx.stroke();
        }
        for (let z = -8; z <= 3; z++) {
          ctx.beginPath();
          ctx.moveTo(0, toY(z));
          ctx.lineTo(w, toY(z));
          ctx.stroke();
        }

        // Frustum outline (drawn up to z = -7 for readability)
        const visFar = Math.min(far, 7);
        const visNear = Math.min(near, 6);
        const halfNear = isPersp ? visNear * Math.tan(degToRad(fov) / 2) : 3;
        const halfFar = isPersp ? visFar * Math.tan(degToRad(fov) / 2) : 3;

        ctx.fillStyle = isDark ? 'rgba(110,166,255,0.14)' : 'rgba(18,84,196,0.1)';
        ctx.strokeStyle = primary;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(toX(camX - halfNear), toY(camZ - visNear));
        ctx.lineTo(toX(camX - halfFar), toY(camZ - visFar));
        ctx.lineTo(toX(camX + halfFar), toY(camZ - visFar));
        ctx.lineTo(toX(camX + halfNear), toY(camZ - visNear));
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Camera icon
        const cx = toX(camX);
        const cy = toY(camZ);
        ctx.fillStyle = ink;
        ctx.beginPath();
        ctx.moveTo(cx, cy - 8);
        ctx.lineTo(cx - 7, cy + 6);
        ctx.lineTo(cx + 7, cy + 6);
        ctx.closePath();
        ctx.fill();

        // Test point
        const tx = toX(px);
        const ty = toY(pz);
        ctx.fillStyle = projected.clipStatus === 'inside' ? '#F4AB32' : err;
        ctx.strokeStyle = ink;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(tx, ty, 6.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = muted;
        ctx.font = '600 11px system-ui, sans-serif';
        ctx.fillText('Top view (XZ, −Z up)', 8, 16);
      }
    }

    // 2. Logical 400x400 projected screen canvas (DPR scaled separately)
    const sc = screenRef.current;
    if (sc) {
      const r = sc.getBoundingClientRect();
      const cssW = Math.max(1, Math.floor(r.width));
      const cssH = Math.max(1, Math.floor(r.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      sc.width = Math.floor(cssW * dpr);
      sc.height = Math.floor(cssH * dpr);
      const ctx = sc.getContext('2d');
      if (ctx) {
        // Scale from logical 400x400 into physical DPR backing store
        ctx.setTransform((cssW * dpr) / LOGICAL_W, 0, 0, (cssH * dpr) / LOGICAL_H, 0, 0);
        ctx.fillStyle = isDark ? '#08111F' : '#FFFFFF';
        ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

        // 50px logical grid
        ctx.strokeStyle = grid;
        ctx.lineWidth = 1.5;
        for (let i = 0; i <= 400; i += 50) {
          ctx.beginPath();
          ctx.moveTo(i, 0);
          ctx.lineTo(i, 400);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(0, i);
          ctx.lineTo(400, i);
          ctx.stroke();
        }

        // Crosshair at logical (200, 200)
        ctx.strokeStyle = primary;
        ctx.lineWidth = 1.5;
        ctx.setLineDash([6, 6]);
        ctx.beginPath();
        ctx.moveTo(200, 0);
        ctx.lineTo(200, 400);
        ctx.moveTo(0, 200);
        ctx.lineTo(400, 200);
        ctx.stroke();
        ctx.setLineDash([]);

        // Manual wireframe cube (clip = P * V * M * pos, clipped BEFORE divide by w)
        if (showCube) {
          const model = mulMat4(
            mulMat4(mat4Translation(0, 0, -4.2), mat4RotationY(degToRad(cubeYaw))),
            mat4RotationX(degToRad(22)),
          );
          const mvp = mulMat4(proj, mulMat4(view, model));
          const clipVerts = CUBE_VERTS.map((v) => mulMat4Vec4(mvp, [v[0], v[1], v[2], 1]));
          ctx.strokeStyle = primary;
          ctx.lineWidth = 3;
          for (const [a, b] of CUBE_EDGES) {
            const seg = clipSegmentHomogeneous(clipVerts[a], clipVerts[b]);
            if (!seg) continue;
            const [c0, c1] = seg;
            if (Math.abs(c0[3]) < 1e-6 || Math.abs(c1[3]) < 1e-6) continue;
            const x0 = ((c0[0] / c0[3]) * 0.5 + 0.5) * LOGICAL_W;
            const y0 = (0.5 - (c0[1] / c0[3]) * 0.5) * LOGICAL_H;
            const x1 = ((c1[0] / c1[3]) * 0.5 + 0.5) * LOGICAL_W;
            const y1 = (0.5 - (c1[1] / c1[3]) * 0.5) * LOGICAL_H;
            ctx.beginPath();
            ctx.moveTo(x0, y0);
            ctx.lineTo(x1, y1);
            ctx.stroke();
          }
        }

        // Projected test point
        if (projected.screen && projected.clipStatus === 'inside') {
          ctx.fillStyle = '#F4AB32';
          ctx.strokeStyle = ink;
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.arc(projected.screen[0], projected.screen[1], 11, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = ink;
          ctx.font = '700 18px ui-monospace, monospace';
          ctx.fillText(
            `(${Math.round(projected.screen[0])}, ${Math.round(projected.screen[1])})`,
            Math.min(270, Math.max(12, projected.screen[0] + 14)),
            Math.max(30, projected.screen[1] - 12),
          );
        } else {
          ctx.fillStyle = err;
          ctx.font = '700 20px system-ui, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(
            projected.clipStatus === 'behind-camera' ? 'Behind camera (clipped)' : `Outside frustum (${projected.clipStatus})`,
            200,
            200,
          );
          ctx.textAlign = 'left';
        }

        // Explicit screen Y-down annotations
        ctx.fillStyle = muted;
        ctx.font = '600 15px system-ui, sans-serif';
        ctx.fillText('(0,0)  400×400 screen', 10, 22);
        ctx.fillText('↓ +Y down', 10, 386);
        ctx.textAlign = 'right';
        ctx.fillText('(400,400)', 390, 386);
        ctx.textAlign = 'left';
      }
    }
  }, [px, py, pz, fov, near, far, camX, camZ, isPersp, showCube, cubeYaw, projected, view, proj]);

  return (
    <div className="w-full h-full flex flex-col bg-[var(--l3d-surface-stage)] px-2.5 py-2 gap-1.5">
      <div dir="ltr" className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--l3d-ink-secondary)] tabular ltr-math">
        <span>
          P = <strong className="font-mono text-[var(--l3d-ink)]">({px}, {py}, {pz})</strong>
          {' → '}
          <strong className={`font-mono ${projected.clipStatus === 'inside' ? 'text-[var(--l3d-primary)]' : 'text-[var(--l3d-error)]'}`}>
            {projected.screen && projected.clipStatus === 'inside'
              ? `(${roundTo(projected.screen[0], 1)}, ${roundTo(projected.screen[1], 1)}) px`
              : projected.clipStatus}
          </strong>
        </span>
        {showCube && !reducedMotion && (
          <button
            type="button"
            onClick={() => setSpinning((s) => !s)}
            className="min-h-[36px] px-2.5 rounded-md border border-[var(--l3d-border)] bg-[var(--l3d-surface)] text-xs font-semibold text-[var(--l3d-ink)] inline-flex items-center gap-1"
          >
            {spinning ? <Pause className="w-3.5 h-3.5" aria-hidden="true" /> : <Play className="w-3.5 h-3.5" aria-hidden="true" />}
            <span>{spinning ? 'Pause cube' : 'Spin cube'}</span>
          </button>
        )}
      </div>

      <div className="flex-1 min-h-0 grid grid-cols-2 gap-2 items-center">
        <div className="w-full h-full min-h-[140px] rounded-lg border border-[var(--l3d-border)] overflow-hidden">
          <canvas ref={frustumRef} className="w-full h-full block" />
        </div>
        <div className="w-full h-full min-h-[140px] flex items-center justify-center">
          <canvas
            ref={screenRef}
            className="max-w-full max-h-full aspect-square rounded-lg border border-[var(--l3d-border)] block"
          />
        </div>
      </div>
    </div>
  );
}

export default CameraFrustumLab;
