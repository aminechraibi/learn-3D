import { useCallback, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import type { LabProps } from './types';
import { degToRad, normalizeAngleDeg, radToDeg, roundTo } from '../domain/math';
import { formatLocaleNumber } from '../content/translations';

const VB_W = 580;
const VB_H = 260;
const CX = 128;
const CY = 132;
const R_PX = 82;
const GX = 256;
const GW = 296;

export function UnitCircleLab({ params, onChange, highlightKey, locale }: LabProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [dragging, setDragging] = useState(false);

  const deg = Number(params.deg ?? 45);
  const radius = Number(params.radius ?? 1);
  const rad = degToRad(deg);
  const c = Math.cos(rad);
  const s = Math.sin(rad);
  const px = CX + c * R_PX;
  const py = CY - s * R_PX;

  const clientToDeg = useCallback((clientX: number, clientY: number) => {
    const svg = svgRef.current;
    if (!svg) return deg;
    const rect = svg.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return deg;
    const sx = ((clientX - rect.left) / rect.width) * VB_W;
    const sy = ((clientY - rect.top) / rect.height) * VB_H;
    const angle = radToDeg(Math.atan2(CY - sy, sx - CX));
    return Math.round(normalizeAngleDeg(angle) / 5) * 5;
  }, [deg]);

  const onDown = (e: ReactPointerEvent<SVGGElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    onChange({ deg: clientToDeg(e.clientX, e.clientY) }, false);
  };
  const onMove = (e: ReactPointerEvent<SVGGElement>) => {
    if (!dragging) return;
    onChange({ deg: clientToDeg(e.clientX, e.clientY) }, false);
  };
  const onUp = (e: ReactPointerEvent<SVGGElement>) => {
    if (!dragging) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    setDragging(false);
    onChange({ deg: clientToDeg(e.clientX, e.clientY) }, true);
  };

  // Build sine & cosine paths over 0..360°
  const sinPts: string[] = [];
  const cosPts: string[] = [];
  for (let d = 0; d <= 360; d += 6) {
    const r = degToRad(d);
    const gx = GX + (d / 360) * GW;
    sinPts.push(`${gx.toFixed(1)},${(CY - Math.sin(r) * R_PX).toFixed(1)}`);
    cosPts.push(`${gx.toFixed(1)},${(CY - Math.cos(r) * R_PX).toFixed(1)}`);
  }

  const normDeg = normalizeAngleDeg(deg);
  const scrubX = GX + (normDeg / 360) * GW;
  const arcR = 26;
  const arcLarge = normDeg > 180 ? 1 : 0;
  const arcX = CX + Math.cos(degToRad(normDeg)) * arcR;
  const arcY = CY - Math.sin(degToRad(normDeg)) * arcR;

  return (
    <div className="w-full h-full flex flex-col items-center justify-center bg-[var(--l3d-surface-stage)] select-none px-3 py-2">
      <div
        dir="ltr"
        className="w-full max-w-[580px] flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm text-[var(--l3d-ink-secondary)] tabular ltr-math pb-1"
      >
        <span>
          θ = <strong className="font-mono text-[var(--l3d-ink)]">{formatLocaleNumber(deg, locale, 1)}°</strong>
          {' ('}
          <span className="font-mono">{formatLocaleNumber(rad, locale, 3)} rad</span>)
        </span>
        <span>
          cos = <strong className="font-mono text-[var(--l3d-axis-x)]">{formatLocaleNumber(c, locale, 3)}</strong>
          {' · '}sin = <strong className="font-mono text-[var(--l3d-axis-y)]">{formatLocaleNumber(s, locale, 3)}</strong>
        </span>
      </div>

      <div className="flex-1 min-h-0 w-full flex items-center justify-center">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${VB_W} ${VB_H}`}
          className="w-full h-full max-h-[380px] max-w-[680px]"
          role="img"
          aria-label={`Unit circle at ${deg} degrees (${roundTo(rad, 2)} radians). Cosine ${roundTo(c, 2)}, sine ${roundTo(s, 2)}.`}
        >
          {/* Circle axes */}
          <line x1={CX - R_PX - 18} y1={CY} x2={CX + R_PX + 18} y2={CY} stroke="var(--l3d-grid-major)" strokeWidth={1.5} />
          <line x1={CX} y1={CY - R_PX - 18} x2={CX} y2={CY + R_PX + 18} stroke="var(--l3d-grid-major)" strokeWidth={1.5} />
          <circle cx={CX} cy={CY} r={R_PX} fill="var(--l3d-bg)" stroke="var(--l3d-border-strong)" strokeWidth={2} />

          {/* Angle arc */}
          {normDeg > 0 && normDeg < 360 && (
            <path
              d={`M ${CX + arcR} ${CY} A ${arcR} ${arcR} 0 ${arcLarge} 0 ${arcX} ${arcY}`}
              fill="none"
              stroke="var(--l3d-primary)"
              strokeWidth={2.5}
            />
          )}

          {/* Cosine & sine triangle legs */}
          <line x1={CX} y1={CY} x2={px} y2={CY} stroke="var(--l3d-axis-x)" strokeWidth={highlightKey === 'cos' ? 4.5 : 3} />
          <line x1={px} y1={CY} x2={px} y2={py} stroke="var(--l3d-axis-y)" strokeWidth={highlightKey === 'sin' ? 4.5 : 3} strokeDasharray="6 3" />

          {/* Rotating arm */}
          <line x1={CX} y1={CY} x2={px} y2={py} stroke="var(--l3d-ink)" strokeWidth={2.75} />
          <circle cx={CX} cy={CY} r={4} fill="var(--l3d-ink)" />

          {/* Interactive circle drag ring */}
          <g
            className={dragging ? 'cursor-grabbing' : 'cursor-grab'}
            style={{ touchAction: 'none' }}
            onPointerDown={onDown}
            onPointerMove={onMove}
            onPointerUp={onUp}
            onPointerCancel={onUp}
          >
            <circle cx={px} cy={py} r={28} fill="transparent" />
            <circle cx={px} cy={py} r={9.5} fill="var(--l3d-accent)" stroke="var(--l3d-ink)" strokeWidth={2.5} />
          </g>

          <text x={CX} y={CY + R_PX + 30} textAnchor="middle" fontSize="11" fill="var(--l3d-ink-muted)" className="tabular">
            r = {radius} · ({roundTo(c * radius, 2)}, {roundTo(s * radius, 2)})
          </text>

          {/* Horizontal link line from point to sine graph */}
          <line x1={px} y1={py} x2={scrubX} y2={py} stroke="var(--l3d-axis-y)" strokeWidth={1} strokeDasharray="2 3" opacity={0.65} />

          {/* Graph panel */}
          <rect x={GX} y={CY - R_PX - 12} width={GW} height={R_PX * 2 + 24} fill="var(--l3d-bg)" stroke="var(--l3d-border)" />
          <line x1={GX} y1={CY} x2={GX + GW} y2={CY} stroke="var(--l3d-grid-major)" strokeWidth={1.5} />
          {[0, 90, 180, 270, 360].map((d) => {
            const x = GX + (d / 360) * GW;
            return (
              <g key={d}>
                <line x1={x} y1={CY - R_PX} x2={x} y2={CY + R_PX} stroke="var(--l3d-grid)" strokeWidth={1} />
                <text x={x} y={CY + R_PX + 28} textAnchor="middle" fontSize="10" fill="var(--l3d-ink-muted)" className="tabular">
                  {d}°
                </text>
              </g>
            );
          })}

          <polyline points={cosPts.join(' ')} fill="none" stroke="var(--l3d-axis-x)" strokeWidth={2.25} />
          <polyline points={sinPts.join(' ')} fill="none" stroke="var(--l3d-axis-y)" strokeWidth={2.25} strokeDasharray="6 3" />

          {/* Vertical scrubber */}
          <line x1={scrubX} y1={CY - R_PX - 12} x2={scrubX} y2={CY + R_PX + 12} stroke="var(--l3d-primary)" strokeWidth={1.5} strokeDasharray="3 3" />
          <circle cx={scrubX} cy={CY - s * R_PX} r={5.5} fill="var(--l3d-axis-y)" stroke="var(--l3d-surface)" strokeWidth={2} />
          <circle cx={scrubX} cy={CY - c * R_PX} r={5.5} fill="var(--l3d-axis-x)" stroke="var(--l3d-surface)" strokeWidth={2} />

          {/* Legend */}
          <text x={GX + 6} y={CY - R_PX - 18} fontSize="11" fontWeight="700" fill="var(--l3d-axis-x)">
            — cos(θ)
          </text>
          <text x={GX + 82} y={CY - R_PX - 18} fontSize="11" fontWeight="700" fill="var(--l3d-axis-y)">
            -- sin(θ)
          </text>
        </svg>
      </div>
    </div>
  );
}

export default UnitCircleLab;
