import type { LabProps } from './types';
import { detMat2, mat2FromBasis, mulMat2, mulMat2Vec2, roundTo, safeInvertMat2, type Mat2, type Vec2 } from '../domain/math';

const SIZE = 340;
const CX = SIZE / 2;
const CY = SIZE / 2;
const UNIT = 34;

export function MatrixGridLab({ params }: LabProps) {
  const mode = String(params.mode ?? 'basis');
  const ix = Number(params.ix ?? 1);
  const iy = Number(params.iy ?? 0);
  const jx = Number(params.jx ?? 0);
  const jy = Number(params.jy ?? 1);
  const px = Number(params.px ?? 2);
  const py = Number(params.py ?? 1);
  const order = String(params.order ?? 'AB');

  // For multiplication-order mode: A = 90° CCW rotation, B = horizontal shear by 1
  const matA: Mat2 = [0, -1, 1, 0];
  const matB: Mat2 = [1, 1, 0, 1];
  const m: Mat2 =
    mode === 'order'
      ? order === 'AB'
        ? mulMat2(matA, matB)
        : mulMat2(matB, matA)
      : mat2FromBasis([ix, iy], [jx, jy]);

  const det = detMat2(m);
  const inv = safeInvertMat2(m);
  const p: Vec2 = [px, py];
  const tp = mulMat2Vec2(m, p);
  const iVec: Vec2 = [m[0], m[2]];
  const jVec: Vec2 = [m[1], m[3]];

  const toS = (x: number, y: number): [number, number] => [CX + x * UNIT, CY - y * UNIT];
  const gridLines = [-4, -3, -2, -1, 0, 1, 2, 3, 4];

  const sq0 = toS(0, 0);
  const sq1 = toS(iVec[0], iVec[1]);
  const sq2 = toS(iVec[0] + jVec[0], iVec[1] + jVec[1]);
  const sq3 = toS(jVec[0], jVec[1]);

  const sp = toS(p[0], p[1]);
  const stp = toS(tp[0], tp[1]);

  return (
    <div className="w-full h-full flex flex-col items-center justify-center bg-[var(--l3d-surface-stage)] px-3 py-2">
      <div dir="ltr" className="w-full max-w-[440px] flex flex-wrap justify-between gap-2 text-xs sm:text-sm tabular ltr-math text-[var(--l3d-ink-secondary)] pb-1">
        <span>
          det ={' '}
          <strong className={`font-mono ${!inv.ok ? 'text-[var(--l3d-error)]' : det < 0 ? 'text-[var(--l3d-warning)]' : 'text-[var(--l3d-ink)]'}`}>
            {roundTo(det, 2)}
          </strong>
          {!inv.ok ? ' (singular)' : det < 0 ? ' (flipped)' : ''}
        </span>
        <span>
          M·p = <strong className="font-mono text-[var(--l3d-primary)]">({roundTo(tp[0], 2)}, {roundTo(tp[1], 2)})</strong>
        </span>
      </div>

      {!inv.ok && (
        <div className="w-full max-w-[440px] mb-1 px-2.5 py-1 rounded-lg border border-[var(--l3d-error-border)] bg-[var(--l3d-error-soft)] text-xs text-[var(--l3d-ink)]">
          det(M) = 0: the 2D grid collapses onto a line or point. No inverse matrix exists.
        </div>
      )}

      <svg viewBox={`0 0 ${SIZE} ${SIZE}`} className="h-full max-h-[290px] w-auto aspect-square max-w-full">
        <rect x={4} y={4} width={SIZE - 8} height={SIZE - 8} fill="var(--l3d-bg)" stroke="var(--l3d-border)" />

        {/* Original faint grid */}
        {gridLines.map((v) => {
          const [x] = toS(v, 0);
          const [, y] = toS(0, v);
          return (
            <g key={`o-${v}`} opacity={0.45}>
              <line x1={x} y1={4} x2={x} y2={SIZE - 4} stroke="var(--l3d-grid)" />
              <line x1={4} y1={y} x2={SIZE - 4} y2={y} stroke="var(--l3d-grid)" />
            </g>
          );
        })}

        {/* Transformed grid */}
        {gridLines.map((v) => {
          const a = toS(...mulMat2Vec2(m, [v, -4]));
          const b = toS(...mulMat2Vec2(m, [v, 4]));
          const c = toS(...mulMat2Vec2(m, [-4, v]));
          const d = toS(...mulMat2Vec2(m, [4, v]));
          return (
            <g key={`t-${v}`}>
              <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="var(--l3d-primary)" strokeOpacity={v === 0 ? 0.55 : 0.22} strokeWidth={v === 0 ? 1.5 : 1} />
              <line x1={c[0]} y1={c[1]} x2={d[0]} y2={d[1]} stroke="var(--l3d-primary)" strokeOpacity={v === 0 ? 0.55 : 0.22} strokeWidth={v === 0 ? 1.5 : 1} />
            </g>
          );
        })}

        {/* Unit square transformed area */}
        <polygon
          points={`${sq0[0]},${sq0[1]} ${sq1[0]},${sq1[1]} ${sq2[0]},${sq2[1]} ${sq3[0]},${sq3[1]}`}
          fill={det < 0 ? 'var(--l3d-error)' : 'var(--l3d-accent)'}
          fillOpacity={0.25}
          stroke={det < 0 ? 'var(--l3d-error)' : 'var(--l3d-accent-text)'}
          strokeWidth={1.5}
        />

        {/* Basis vectors i-hat & j-hat */}
        <line x1={CX} y1={CY} x2={sq1[0]} y2={sq1[1]} stroke="var(--l3d-axis-x)" strokeWidth={3.5} strokeLinecap="round" />
        <circle cx={sq1[0]} cy={sq1[1]} r={5} fill="var(--l3d-axis-x)" />
        <text x={sq1[0] + 8} y={sq1[1] - 6} fontSize="12" fontWeight="700" fill="var(--l3d-axis-x)">î</text>

        <line x1={CX} y1={CY} x2={sq3[0]} y2={sq3[1]} stroke="var(--l3d-axis-y)" strokeWidth={3.5} strokeDasharray="6 3" strokeLinecap="round" />
        <circle cx={sq3[0]} cy={sq3[1]} r={5} fill="var(--l3d-axis-y)" />
        <text x={sq3[0] + 8} y={sq3[1] - 6} fontSize="12" fontWeight="700" fill="var(--l3d-axis-y)">ĵ</text>

        {/* Original and mapped test point */}
        <circle cx={sp[0]} cy={sp[1]} r={6} fill="var(--l3d-surface)" stroke="var(--l3d-ink-secondary)" strokeWidth={2} strokeDasharray="2 2" />
        <line x1={sp[0]} y1={sp[1]} x2={stp[0]} y2={stp[1]} stroke="var(--l3d-ink-muted)" strokeWidth={1.5} strokeDasharray="3 3" />
        <circle cx={stp[0]} cy={stp[1]} r={8} fill="var(--l3d-accent)" stroke="var(--l3d-ink)" strokeWidth={2.5} />
        <text x={stp[0] + 10} y={stp[1] + 4} fontSize="11" fontWeight="700" fill="var(--l3d-ink)">M·p</text>
      </svg>
    </div>
  );
}

export default MatrixGridLab;
