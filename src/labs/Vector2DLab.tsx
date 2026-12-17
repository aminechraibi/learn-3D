import { useCallback, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import type { LabProps } from './types';
import { clamp, length3, roundTo, safeNormalize3, scale3 } from '../domain/math';
import { formatLocaleNumber } from '../content/translations';

const SIZE = 360;
const PAD = 34;
const RANGE = 6;

function Arrow({
  x1,
  y1,
  x2,
  y2,
  color,
  width = 3,
  dash,
}: {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  color: string;
  width?: number;
  dash?: string;
}) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy);
  if (len < 2) return null;
  const ux = dx / len;
  const uy = dy / len;
  const head = Math.min(12, len * 0.45);
  const bx = x2 - ux * head;
  const by = y2 - uy * head;
  const px = -uy * (head * 0.55);
  const py = ux * (head * 0.55);
  return (
    <g>
      <line x1={x1} y1={y1} x2={bx} y2={by} stroke={color} strokeWidth={width} strokeDasharray={dash} strokeLinecap="round" />
      <polygon points={`${x2},${y2} ${bx + px},${by + py} ${bx - px},${by - py}`} fill={color} />
    </g>
  );
}

export function Vector2DLab({ params, onChange, locale }: LabProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [dragging, setDragging] = useState<'v' | 'u' | null>(null);

  const mode = String(params.mode ?? 'normalize');
  const vx = Number(params.vx ?? 3);
  const vy = Number(params.vy ?? 4);
  const vz = Number(params.vz ?? 0);
  const ux = Number(params.ux ?? 2);
  const uy = Number(params.uy ?? 1);
  const scale = Number(params.scale ?? 1);
  const ax = Number(params.ax ?? -2);
  const ay = Number(params.ay ?? 1);

  const inner = SIZE - PAD * 2;
  const toSvg = (gx: number, gy: number): [number, number] => [
    PAD + ((gx + RANGE) / (RANGE * 2)) * inner,
    PAD + ((RANGE - gy) / (RANGE * 2)) * inner,
  ];
  const unitPx = inner / (RANGE * 2);

  const clientToGrid = useCallback((clientX: number, clientY: number): [number, number] => {
    const svg = svgRef.current;
    if (!svg) return [0, 0];
    const rect = svg.getBoundingClientRect();
    const sx = ((clientX - rect.left) / rect.width) * SIZE;
    const sy = ((clientY - rect.top) / rect.height) * SIZE;
    const gx = ((sx - PAD) / inner) * (RANGE * 2) - RANGE;
    const gy = RANGE - ((sy - PAD) / inner) * (RANGE * 2);
    return [clamp(Math.round(gx * 2) / 2, -RANGE, RANGE), clamp(Math.round(gy * 2) / 2, -RANGE, RANGE)];
  }, [inner]);

  const startDrag = (which: 'v' | 'u') => (e: ReactPointerEvent<SVGGElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(which);
  };
  const moveDrag = (e: ReactPointerEvent<SVGGElement>) => {
    if (!dragging) return;
    const [gx, gy] = clientToGrid(e.clientX, e.clientY);
    if (dragging === 'v') {
      if (mode === 'displacement') onChange({ vx: gx - ax, vy: gy - ay }, false);
      else onChange({ vx: gx, vy: gy }, false);
    } else {
      onChange({ ux: gx, uy: gy }, false);
    }
  };
  const endDrag = (e: ReactPointerEvent<SVGGElement>) => {
    if (!dragging) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    setDragging(null);
    onChange({}, true);
  };

  const [ox, oy] = toSvg(0, 0);
  const len = length3([vx, vy, vz]);
  const norm = safeNormalize3([vx, vy, vz]);
  const scaled = norm.ok ? scale3(norm.value, Number(params.magnitude ?? len)) : null;

  const ticks = Array.from({ length: RANGE * 2 + 1 }, (_, i) => i - RANGE);

  return (
    <div className="w-full h-full flex flex-col items-center justify-center bg-[var(--l3d-surface-stage)] select-none px-3 py-2">
      <div
        dir="ltr"
        className="w-full max-w-[460px] flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm text-[var(--l3d-ink-secondary)] tabular ltr-math pb-1"
      >
        {mode === 'normalize' && (
          <>
            <span>
              v = <strong className="font-mono text-[var(--l3d-ink)]">({vx}, {vy}, {vz})</strong>
              {' · '}|v| = <strong className="font-mono text-[var(--l3d-primary)]">{formatLocaleNumber(len, locale, 3)}</strong>
            </span>
            <span>
              v̂ ={' '}
              <strong className={`font-mono ${norm.ok ? 'text-[var(--l3d-success)]' : 'text-[var(--l3d-error)]'}`}>
                {norm.ok
                  ? `(${roundTo(norm.value[0], 3)}, ${roundTo(norm.value[1], 3)}, ${roundTo(norm.value[2], 3)})`
                  : 'undefined'}
              </strong>
            </span>
          </>
        )}
        {mode === 'add' && (
          <span>
            {scale}u + v ={' '}
            <strong className="font-mono text-[var(--l3d-primary)]">
              ({roundTo(scale * ux + vx, 2)}, {roundTo(scale * uy + vy, 2)})
            </strong>
          </span>
        )}
        {mode === 'displacement' && (
          <span>
            A({ax}, {ay}) + v({vx}, {vy}) ={' '}
            <strong className="font-mono text-[var(--l3d-primary)]">
              B({roundTo(ax + vx, 2)}, {roundTo(ay + vy, 2)})
            </strong>
          </span>
        )}
      </div>

      {mode === 'normalize' && !norm.ok && (
        <div className="w-full max-w-[460px] mb-1 px-2.5 py-1.5 rounded-lg border border-[var(--l3d-error-border)] bg-[var(--l3d-error-soft)] text-xs font-medium text-[var(--l3d-ink)]">
          Zero vector (0, 0, 0) has length 0 and no unit direction. Dividing by 0 is undefined.
        </div>
      )}

      <div className="flex-1 min-h-0 w-full flex items-center justify-center gap-3">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${SIZE} ${SIZE}`}
          className="h-full max-h-[300px] w-auto aspect-square max-w-full"
          role="img"
          aria-label={`Vector diagram. v = (${vx}, ${vy}, ${vz}), length ${len.toFixed(2)}.`}
        >
          <rect x={PAD} y={PAD} width={inner} height={inner} fill="var(--l3d-bg)" stroke="var(--l3d-border)" />
          {ticks.map((t) => {
            const [gx] = toSvg(t, 0);
            const [, gy] = toSvg(0, t);
            return (
              <g key={t}>
                <line x1={gx} y1={PAD} x2={gx} y2={SIZE - PAD} stroke="var(--l3d-grid)" />
                <line x1={PAD} y1={gy} x2={SIZE - PAD} y2={gy} stroke="var(--l3d-grid)" />
              </g>
            );
          })}
          <line x1={PAD} y1={oy} x2={SIZE - PAD} y2={oy} stroke="var(--l3d-grid-major)" strokeWidth={1.75} />
          <line x1={ox} y1={PAD} x2={ox} y2={SIZE - PAD} stroke="var(--l3d-grid-major)" strokeWidth={1.75} />
          <text x={SIZE - PAD + 10} y={oy + 4} fontSize="11" fontWeight="700" fill="var(--l3d-axis-x)">X</text>
          <text x={ox} y={PAD - 8} textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--l3d-axis-y)">Y</text>

          {mode === 'normalize' && (
            <>
              {/* Unit circle */}
              <circle cx={ox} cy={oy} r={unitPx} fill="none" stroke="var(--l3d-success)" strokeWidth={1.5} strokeDasharray="4 3" />
              {/* Main vector (XY projection) */}
              {(() => {
                const [tipX, tipY] = toSvg(vx, vy);
                return (
                  <>
                    <line x1={ox} y1={oy} x2={tipX} y2={oy} stroke="var(--l3d-axis-x)" strokeWidth={1.5} strokeDasharray="3 3" />
                    <line x1={tipX} y1={oy} x2={tipX} y2={tipY} stroke="var(--l3d-axis-y)" strokeWidth={1.5} strokeDasharray="3 3" />
                    <Arrow x1={ox} y1={oy} x2={tipX} y2={tipY} color="var(--l3d-primary)" width={3} />
                    {norm.ok && (
                      <Arrow
                        x1={ox}
                        y1={oy}
                        x2={toSvg(norm.value[0], norm.value[1])[0]}
                        y2={toSvg(norm.value[0], norm.value[1])[1]}
                        color="var(--l3d-success)"
                        width={4}
                      />
                    )}
                    {scaled && params.lockDirection === true && (
                      <Arrow
                        x1={ox}
                        y1={oy}
                        x2={toSvg(clamp(scaled[0], -RANGE, RANGE), clamp(scaled[1], -RANGE, RANGE))[0]}
                        y2={toSvg(clamp(scaled[0], -RANGE, RANGE), clamp(scaled[1], -RANGE, RANGE))[1]}
                        color="var(--l3d-accent-text)"
                        width={2.5}
                        dash="6 3"
                      />
                    )}
                    <g
                      className="cursor-grab active:cursor-grabbing"
                      style={{ touchAction: 'none' }}
                      onPointerDown={startDrag('v')}
                      onPointerMove={moveDrag}
                      onPointerUp={endDrag}
                      onPointerCancel={endDrag}
                    >
                      <circle cx={tipX} cy={tipY} r={26} fill="transparent" />
                      <circle cx={tipX} cy={tipY} r={9} fill="var(--l3d-accent)" stroke="var(--l3d-ink)" strokeWidth={2.5} />
                    </g>
                  </>
                );
              })()}
            </>
          )}

          {mode === 'add' && (
            <>
              {(() => {
                const sux = scale * ux;
                const suy = scale * uy;
                const [u1x, u1y] = toSvg(sux, suy);
                const [v1x, v1y] = toSvg(vx, vy);
                const [rx, ry] = toSvg(clamp(sux + vx, -RANGE, RANGE), clamp(suy + vy, -RANGE, RANGE));
                return (
                  <>
                    <Arrow x1={ox} y1={oy} x2={u1x} y2={u1y} color="var(--l3d-axis-x)" width={3} />
                    <Arrow x1={u1x} y1={u1y} x2={rx} y2={ry} color="var(--l3d-axis-y)" width={3} dash="6 3" />
                    <Arrow x1={ox} y1={oy} x2={rx} y2={ry} color="var(--l3d-primary)" width={3.5} />
                    <g
                      className="cursor-grab"
                      style={{ touchAction: 'none' }}
                      onPointerDown={startDrag('u')}
                      onPointerMove={moveDrag}
                      onPointerUp={endDrag}
                      onPointerCancel={endDrag}
                    >
                      <circle cx={u1x} cy={u1y} r={22} fill="transparent" />
                      <circle cx={u1x} cy={u1y} r={8} fill="var(--l3d-accent)" stroke="var(--l3d-ink)" strokeWidth={2} />
                    </g>
                    <g
                      className="cursor-grab"
                      style={{ touchAction: 'none' }}
                      onPointerDown={startDrag('v')}
                      onPointerMove={moveDrag}
                      onPointerUp={endDrag}
                      onPointerCancel={endDrag}
                    >
                      <circle cx={v1x} cy={v1y} r={22} fill="transparent" />
                      <circle cx={v1x} cy={v1y} r={7} fill="var(--l3d-axis-y)" stroke="var(--l3d-surface)" strokeWidth={2} />
                    </g>
                  </>
                );
              })()}
            </>
          )}

          {mode === 'displacement' && (
            <>
              {(() => {
                const [sax, say] = toSvg(ax, ay);
                const [sbx, sby] = toSvg(clamp(ax + vx, -RANGE, RANGE), clamp(ay + vy, -RANGE, RANGE));
                return (
                  <>
                    <Arrow x1={sax} y1={say} x2={sbx} y2={sby} color="var(--l3d-primary)" width={3.5} />
                    <circle cx={sax} cy={say} r={7} fill="var(--l3d-surface)" stroke="var(--l3d-ink)" strokeWidth={2.5} />
                    <text x={sax - 10} y={say - 10} fontSize="11" fontWeight="700" fill="var(--l3d-ink)">A</text>
                    <g
                      className="cursor-grab"
                      style={{ touchAction: 'none' }}
                      onPointerDown={startDrag('v')}
                      onPointerMove={moveDrag}
                      onPointerUp={endDrag}
                      onPointerCancel={endDrag}
                    >
                      <circle cx={sbx} cy={sby} r={26} fill="transparent" />
                      <circle cx={sbx} cy={sby} r={9} fill="var(--l3d-accent)" stroke="var(--l3d-ink)" strokeWidth={2.5} />
                    </g>
                    <text x={sbx + 12} y={sby - 8} fontSize="11" fontWeight="700" fill="var(--l3d-ink)">B</text>
                  </>
                );
              })()}
            </>
          )}
        </svg>

        {mode === 'normalize' && vz !== 0 && (
          <div className="hidden sm:block text-xs text-[var(--l3d-ink-muted)] max-w-[120px] leading-snug">
            Showing the XY plane. Depth <span className="font-mono">z = {vz}</span> is included in{' '}
            <span className="font-mono">|v|</span> and <span className="font-mono">v̂</span>.
          </div>
        )}
      </div>
    </div>
  );
}

export default Vector2DLab;
