import type { LabProps } from './types';
import {
  angleBetween3,
  degToRad,
  dot3,
  projectOnto3,
  radToDeg,
  roundTo,
  safeNormalize3,
  triangleNormal,
  type Vec3,
} from '../domain/math';
import { formatLocaleNumber } from '../content/translations';

const VB_W = 440;
const VB_H = 260;

export function OrientationLab({ params, locale }: LabProps) {
  const mode = String(params.mode ?? 'dot');
  const t = (n: number, d = 2) => formatLocaleNumber(n, locale, d);

  if (mode === 'normal') {
    const reverse = params.reverseWinding === true;
    const degenerate = params.degenerate === true;
    const lightDeg = Number(params.lightDeg ?? 45);
    const a: Vec3 = [0, 0, 0];
    const b: Vec3 = [2, 0, 0];
    const c: Vec3 = degenerate ? [4, 0, 0] : [0, 2, 0];
    const v1 = reverse ? c : b;
    const v2 = reverse ? b : c;
    const normalRes = triangleNormal(a, v1, v2);
    const lightDir: Vec3 = [Math.cos(degToRad(lightDeg)) * 0.4, 0.35, Math.sin(degToRad(lightDeg))];
    const lightNorm = safeNormalize3(lightDir);
    const ndotl = normalRes.ok && lightNorm.ok ? dot3(normalRes.value, lightNorm.value) : 0;
    const lit = Math.max(0, ndotl);

    // Simple isometric projection helper for the diagram
    const iso = (p: Vec3): [number, number] => [
      220 + (p[0] - p[2]) * 42,
      165 - p[1] * 44 + (p[0] + p[2]) * 18,
    ];
    const pa = iso(a);
    const pb = iso(b);
    const pc = iso(c);
    const center: Vec3 = [(a[0] + b[0] + c[0]) / 3, (a[1] + b[1] + c[1]) / 3, 0];
    const pcen = iso(center);
    const pnorm = normalRes.ok ? iso([center[0] + normalRes.value[0] * 1.6, center[1] + normalRes.value[1] * 1.6, center[2] + normalRes.value[2] * 1.6]) : pcen;
    const plight = lightNorm.ok ? iso([center[0] + lightNorm.value[0] * 2.1, center[1] + lightNorm.value[1] * 2.1, center[2] + lightNorm.value[2] * 2.1]) : pcen;

    const shade = Math.round(90 + lit * 145);
    const fill = degenerate ? 'var(--l3d-error-soft)' : `rgb(${Math.round(shade * 0.55)}, ${Math.round(shade * 0.72)}, ${shade})`;

    return (
      <div className="w-full h-full flex flex-col items-center justify-center bg-[var(--l3d-surface-stage)] px-3 py-2">
        <div dir="ltr" className="w-full max-w-[460px] flex flex-wrap justify-between gap-2 text-xs sm:text-sm tabular ltr-math text-[var(--l3d-ink-secondary)] pb-1">
          <span>
            winding: <strong className="text-[var(--l3d-ink)]">{reverse ? 'CW (A→C→B)' : 'CCW (A→B→C)'}</strong>
          </span>
          <span>
            n̂ ={' '}
            <strong className={`font-mono ${normalRes.ok ? 'text-[var(--l3d-primary)]' : 'text-[var(--l3d-error)]'}`}>
              {normalRes.ok ? `(${t(normalRes.value[0])}, ${t(normalRes.value[1])}, ${t(normalRes.value[2])})` : 'undefined'}
            </strong>
          </span>
          <span>
            n̂·L̂ = <strong className="font-mono text-[var(--l3d-ink)]">{t(ndotl, 2)}</strong>
          </span>
        </div>

        {!normalRes.ok && (
          <div className="w-full max-w-[460px] mb-1 px-2.5 py-1 rounded-lg border border-[var(--l3d-error-border)] bg-[var(--l3d-error-soft)] text-xs text-[var(--l3d-ink)]">
            Degenerate triangle: vertices are collinear, so (B − A) × (C − A) = (0, 0, 0).
          </div>
        )}

        <svg viewBox={`0 0 ${VB_W} ${VB_H}`} className="w-full flex-1 min-h-0 max-h-[260px] max-w-[460px]">
          <polygon
            points={`${pa[0]},${pa[1]} ${pb[0]},${pb[1]} ${pc[0]},${pc[1]}`}
            fill={fill}
            stroke="var(--l3d-ink)"
            strokeWidth={2.5}
          />
          <text x={pa[0] - 12} y={pa[1] + 12} fontSize="12" fontWeight="700" fill="var(--l3d-ink)">A</text>
          <text x={pb[0] + 10} y={pb[1] + 12} fontSize="12" fontWeight="700" fill="var(--l3d-ink)">B</text>
          <text x={pc[0] - 12} y={pc[1] - 8} fontSize="12" fontWeight="700" fill="var(--l3d-ink)">C</text>

          {/* Normal vector */}
          {normalRes.ok && (
            <g>
              <line x1={pcen[0]} y1={pcen[1]} x2={pnorm[0]} y2={pnorm[1]} stroke="var(--l3d-primary)" strokeWidth={3.5} />
              <circle cx={pnorm[0]} cy={pnorm[1]} r={5} fill="var(--l3d-primary)" />
              <text x={pnorm[0] + 8} y={pnorm[1] + 4} fontSize="12" fontWeight="700" fill="var(--l3d-primary)">n̂</text>
            </g>
          )}

          {/* Light direction */}
          <g>
            <line x1={pcen[0]} y1={pcen[1]} x2={plight[0]} y2={plight[1]} stroke="var(--l3d-accent-text)" strokeWidth={2.5} strokeDasharray="5 3" />
            <circle cx={plight[0]} cy={plight[1]} r={7} fill="var(--l3d-accent)" stroke="var(--l3d-ink)" strokeWidth={2} />
            <text x={plight[0] + 10} y={plight[1] - 4} fontSize="12" fontWeight="700" fill="var(--l3d-accent-text)">Light</text>
          </g>
        </svg>
      </div>
    );
  }

  // Dot product & projection 2D view
  const ax = Number(params.ax ?? 3);
  const ay = Number(params.ay ?? 2);
  const bx = Number(params.bx ?? 4);
  const by = Number(params.by ?? 0);
  const a: Vec3 = [ax, ay, 0];
  const b: Vec3 = [bx, by, 0];
  const d = dot3(a, b);
  const angRes = angleBetween3(a, b);
  const proj = projectOnto3(a, b);

  const cx = 220;
  const cy = 140;
  const unit = 28;
  const toS = (x: number, y: number): [number, number] => [cx + x * unit, cy - y * unit];
  const [sax, say] = toS(ax, ay);
  const [sbx, sby] = toS(bx, by);
  const [spx, spy] = proj.ok ? toS(proj.value.vector[0], proj.value.vector[1]) : [cx, cy];

  const relation = d > 0.001 ? 'same side (acute)' : d < -0.001 ? 'opposite side (obtuse)' : 'perpendicular (90°)';

  return (
    <div className="w-full h-full flex flex-col items-center justify-center bg-[var(--l3d-surface-stage)] px-3 py-2">
      <div dir="ltr" className="w-full max-w-[460px] flex flex-wrap justify-between gap-2 text-xs sm:text-sm tabular ltr-math text-[var(--l3d-ink-secondary)] pb-1">
        <span>
          a · b = <strong className="font-mono text-[var(--l3d-primary)]">{t(d, 2)}</strong> ({relation})
        </span>
        {angRes.ok && (
          <span>
            θ = <strong className="font-mono text-[var(--l3d-ink)]">{roundTo(radToDeg(angRes.value), 1)}°</strong>
          </span>
        )}
      </div>

      <svg viewBox={`0 0 ${VB_W} ${VB_H}`} className="w-full flex-1 min-h-0 max-h-[260px] max-w-[460px]">
        <line x1={30} y1={cy} x2={VB_W - 30} y2={cy} stroke="var(--l3d-grid-major)" />
        <line x1={cx} y1={20} x2={cx} y2={VB_H - 20} stroke="var(--l3d-grid-major)" />

        {/* Projection shadow */}
        {mode === 'project' && proj.ok && (
          <g>
            <line x1={sax} y1={say} x2={spx} y2={spy} stroke="var(--l3d-ink-muted)" strokeWidth={1.5} strokeDasharray="4 3" />
            <line x1={cx} y1={cy} x2={spx} y2={spy} stroke="var(--l3d-success)" strokeWidth={5} strokeLinecap="round" />
            <circle cx={spx} cy={spy} r={4.5} fill="var(--l3d-success)" />
          </g>
        )}

        <line x1={cx} y1={cy} x2={sbx} y2={sby} stroke="var(--l3d-primary)" strokeWidth={3} strokeLinecap="round" />
        <circle cx={sbx} cy={sby} r={5} fill="var(--l3d-primary)" />
        <text x={sbx + 10} y={sby + 4} fontSize="12" fontWeight="700" fill="var(--l3d-primary)">b</text>

        <line x1={cx} y1={cy} x2={sax} y2={say} stroke="var(--l3d-accent-text)" strokeWidth={3} strokeLinecap="round" />
        <circle cx={sax} cy={say} r={7} fill="var(--l3d-accent)" stroke="var(--l3d-ink)" strokeWidth={2} />
        <text x={sax + 10} y={say - 6} fontSize="12" fontWeight="700" fill="var(--l3d-accent-text)">a</text>

        <circle cx={cx} cy={cy} r={4} fill="var(--l3d-ink)" />
      </svg>
    </div>
  );
}

export default OrientationLab;
