import type { LabProps } from './types';
import {
  degToRad,
  mat4PivotRotationZ,
  mat4RotationZ,
  mat4Scale,
  mat4Translation,
  mulMat4,
  mulMat4Vec4,
  roundTo,
} from '../domain/math';

const VB_W = 400;
const VB_H = 290;
const CX = 200;
const CY = 155;
const UNIT = 34;

export function TransformFrameLab({ params }: LabProps) {
  const mode = String(params.mode ?? 'pivot');
  const toS = (x: number, y: number): [number, number] => [CX + x * UNIT, CY - y * UNIT];

  if (mode === 'homogeneous') {
    const tx = Number(params.tx ?? 2);
    const ty = Number(params.ty ?? 1);
    const w = Number(params.w ?? 1);
    const x = Number(params.x ?? 1);
    const y = Number(params.y ?? 1);
    const m = mat4Translation(tx, ty, 0);
    const out = mulMat4Vec4(m, [x, y, 0, w]);
    const [ox, oy] = toS(0, 0);
    const [sx, sy] = toS(x, y);
    const [dx, dy] = toS(out[0], out[1]);
    return (
      <div className="w-full h-full flex flex-col items-center justify-center bg-[var(--l3d-surface-stage)] px-3 py-2">
        <div dir="ltr" className="text-xs sm:text-sm tabular ltr-math text-[var(--l3d-ink-secondary)] pb-1">
          {w === 1 ? 'Point (w = 1)' : 'Direction (w = 0)'}: ({x}, {y}, 0, {w}) →{' '}
          <strong className="font-mono text-[var(--l3d-primary)]">
            ({roundTo(out[0], 2)}, {roundTo(out[1], 2)}, 0, {w})
          </strong>
        </div>
        <svg viewBox={`0 0 ${VB_W} ${VB_H}`} className="w-full flex-1 min-h-0 max-h-[260px] max-w-[420px]">
          <line x1={20} y1={oy} x2={VB_W - 20} y2={oy} stroke="var(--l3d-grid-major)" />
          <line x1={ox} y1={20} x2={ox} y2={VB_H - 20} stroke="var(--l3d-grid-major)" />
          <line x1={ox} y1={oy} x2={sx} y2={sy} stroke="var(--l3d-ink-muted)" strokeWidth={2} strokeDasharray="4 3" />
          <line x1={ox} y1={oy} x2={dx} y2={dy} stroke="var(--l3d-primary)" strokeWidth={3} />
          <circle cx={sx} cy={sy} r={6} fill="var(--l3d-surface)" stroke="var(--l3d-ink)" strokeWidth={2} />
          <circle cx={dx} cy={dy} r={9} fill="var(--l3d-accent)" stroke="var(--l3d-ink)" strokeWidth={2.5} />
          <text x={dx + 12} y={dy - 6} fontSize="12" fontWeight="700" fill="var(--l3d-ink)">
            {w === 1 ? 'moved!' : 'unchanged'}
          </text>
        </svg>
      </div>
    );
  }

  if (mode === 'trs') {
    const tx = Number(params.tx ?? 2);
    const angle = Number(params.angle ?? 90);
    const scale = Number(params.scale ?? 1);
    const order = String(params.order ?? 'TRS');
    const T = mat4Translation(tx, 0, 0);
    const R = mat4RotationZ(degToRad(angle));
    const S = mat4Scale(scale, scale, 1);
    const M = order === 'TRS' ? mulMat4(mulMat4(T, R), S) : mulMat4(mulMat4(R, T), S);
    const center = mulMat4Vec4(M, [0, 0, 0, 1]);
    const corners: [number, number][] = [
      [-0.6, -0.4],
      [0.6, -0.4],
      [0.6, 0.4],
      [-0.6, 0.4],
    ].map(([cx, cy]) => {
      const r = mulMat4Vec4(M, [cx, cy, 0, 1]);
      return toS(r[0], r[1]);
    });
    const [ox, oy] = toS(0, 0);
    const [scx, scy] = toS(center[0], center[1]);
    return (
      <div className="w-full h-full flex flex-col items-center justify-center bg-[var(--l3d-surface-stage)] px-3 py-2">
        <div dir="ltr" className="text-xs sm:text-sm tabular ltr-math text-[var(--l3d-ink-secondary)] pb-1">
          Order: <strong className="text-[var(--l3d-ink)]">{order}</strong> · center ={' '}
          <strong className="font-mono text-[var(--l3d-primary)]">
            ({roundTo(center[0], 2)}, {roundTo(center[1], 2)})
          </strong>
        </div>
        <svg viewBox={`0 0 ${VB_W} ${VB_H}`} className="w-full flex-1 min-h-0 max-h-[260px] max-w-[420px]">
          <line x1={20} y1={oy} x2={VB_W - 20} y2={oy} stroke="var(--l3d-grid-major)" />
          <line x1={ox} y1={20} x2={ox} y2={VB_H - 20} stroke="var(--l3d-grid-major)" />
          <polygon
            points={corners.map((c) => c.join(',')).join(' ')}
            fill="var(--l3d-accent)"
            fillOpacity={0.35}
            stroke="var(--l3d-ink)"
            strokeWidth={2.5}
          />
          <circle cx={scx} cy={scy} r={5} fill="var(--l3d-primary)" />
          <circle cx={ox} cy={oy} r={4} fill="var(--l3d-ink)" />
        </svg>
      </div>
    );
  }

  // Hinged door pivot mode (07c & Project 07)
  const pivotX = Number(params.pivotX ?? 2);
  const pivotY = Number(params.pivotY ?? 0);
  const doorWidth = Number(params.doorWidth ?? 2);
  const angle = Number(params.angle ?? 45);
  const usePivot = params.usePivot !== false;

  const M = usePivot ? mat4PivotRotationZ(pivotX, pivotY, degToRad(angle)) : mat4RotationZ(degToRad(angle));
  const hingeWorld = mulMat4Vec4(M, [pivotX, pivotY, 0, 1]);
  const latchWorld = mulMat4Vec4(M, [pivotX + doorWidth, pivotY, 0, 1]);
  const drift = Math.hypot(hingeWorld[0] - pivotX, hingeWorld[1] - pivotY);

  const [ox, oy] = toS(0, 0);
  const [px, py] = toS(pivotX, pivotY);
  const [hx, hy] = toS(hingeWorld[0], hingeWorld[1]);
  const [lx, ly] = toS(latchWorld[0], latchWorld[1]);
  const [wallL, wallLY] = toS(pivotX - 2.2, pivotY);

  return (
    <div className="w-full h-full flex flex-col items-center justify-center bg-[var(--l3d-surface-stage)] px-3 py-2">
      <div dir="ltr" className="w-full max-w-[420px] flex flex-wrap justify-between gap-2 text-xs sm:text-sm tabular ltr-math text-[var(--l3d-ink-secondary)] pb-1">
        <span>
          hinge = <strong className="font-mono text-[var(--l3d-ink)]">({roundTo(hingeWorld[0], 2)}, {roundTo(hingeWorld[1], 2)})</strong>
        </span>
        <span className={drift < 0.01 ? 'font-semibold text-[var(--l3d-success)]' : 'font-semibold text-[var(--l3d-error)]'}>
          {drift < 0.01 ? 'Hinge fixed ✓' : `Drifted ${roundTo(drift, 2)} units!`}
        </span>
      </div>
      <svg viewBox={`0 0 ${VB_W} ${VB_H}`} className="w-full flex-1 min-h-0 max-h-[260px] max-w-[420px]">
        <line x1={20} y1={oy} x2={VB_W - 20} y2={oy} stroke="var(--l3d-grid-major)" />
        <line x1={ox} y1={20} x2={ox} y2={VB_H - 20} stroke="var(--l3d-grid-major)" />
        <circle cx={ox} cy={oy} r={4} fill="var(--l3d-ink-muted)" />

        {/* Fixed wall up to pivot bolt */}
        <line x1={wallL} y1={wallLY} x2={px} y2={py} stroke="var(--l3d-ink-secondary)" strokeWidth={8} strokeLinecap="round" />

        {/* Swing arc around pivot */}
        <circle cx={px} cy={py} r={doorWidth * UNIT} fill="none" stroke="var(--l3d-grid-major)" strokeDasharray="4 4" />

        {/* Door panel */}
        <line x1={hx} y1={hy} x2={lx} y2={ly} stroke="var(--l3d-accent)" strokeWidth={10} strokeLinecap="round" />
        <line x1={hx} y1={hy} x2={lx} y2={ly} stroke="var(--l3d-ink)" strokeWidth={2} />

        {/* Expected wall hinge socket */}
        <circle cx={px} cy={py} r={8} fill="none" stroke="var(--l3d-primary)" strokeWidth={2.5} strokeDasharray="3 2" />
        {/* Actual door hinge end */}
        <circle cx={hx} cy={hy} r={5.5} fill={drift < 0.01 ? 'var(--l3d-success)' : 'var(--l3d-error)'} />
        <text x={px} y={py + 22} textAnchor="middle" fontSize="11" fontWeight="600" fill="var(--l3d-primary)">
          hinge ({pivotX}, {pivotY})
        </text>
      </svg>
    </div>
  );
}

export default TransformFrameLab;
