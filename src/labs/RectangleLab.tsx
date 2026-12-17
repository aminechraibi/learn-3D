import { useCallback, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import type { LabProps } from './types';
import { clamp, roundTo } from '../domain/math';
import { formatLocaleNumber } from '../content/translations';

const VB_W = 460;
const VB_H = 300;
const OX = 145;
const OY = 215;
const UNIT = 34;

export function RectangleLab({ params, onChange, highlightKey, locale }: LabProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [dragging, setDragging] = useState(false);

  const w = Number(params.w ?? 3);
  const h = Number(params.h ?? 4);
  const scale = Number(params.scale ?? 1);
  const showSquares = params.showSquares !== false;
  const sw = roundTo(w * scale, 2);
  const sh = roundTo(h * scale, 2);
  const diag = Math.hypot(sw, sh);

  const clientToWH = useCallback(
    (clientX: number, clientY: number): [number, number] => {
      const svg = svgRef.current;
      if (!svg) return [w, h];
      const rect = svg.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return [w, h];
      const sx = ((clientX - rect.left) / rect.width) * VB_W;
      const sy = ((clientY - rect.top) / rect.height) * VB_H;
      const nw = clamp(Math.round((sx - OX) / (UNIT * Math.max(scale, 0.25)) * 2) / 2, 0.5, 6);
      const nh = clamp(Math.round((OY - sy) / (UNIT * Math.max(scale, 0.25)) * 2) / 2, 0.5, 6);
      return [nw, nh];
    },
    [h, scale, w],
  );

  const onDown = (e: ReactPointerEvent<SVGGElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
  };
  const onMove = (e: ReactPointerEvent<SVGGElement>) => {
    if (!dragging) return;
    const [nw, nh] = clientToWH(e.clientX, e.clientY);
    onChange({ w: nw, h: nh }, false);
  };
  const onUp = (e: ReactPointerEvent<SVGGElement>) => {
    if (!dragging) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    setDragging(false);
    const [nw, nh] = clientToWH(e.clientX, e.clientY);
    onChange({ w: nw, h: nh }, true);
  };

  const rx = sw * UNIT;
  const ry = sh * UNIT;
  const cx = OX + rx;
  const cy = OY - ry;

  return (
    <div className="w-full h-full flex flex-col items-center justify-center bg-[var(--l3d-surface-stage)] select-none px-3 py-2">
      <div
        dir="ltr"
        className="w-full max-w-[480px] flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm text-[var(--l3d-ink-secondary)] tabular ltr-math pb-1"
      >
        <span>
          w = <strong className="font-mono text-[var(--l3d-axis-x)]">{formatLocaleNumber(sw, locale, 2)}</strong>
          {' · '}h = <strong className="font-mono text-[var(--l3d-axis-y)]">{formatLocaleNumber(sh, locale, 2)}</strong>
          {scale !== 1 && ` (×${formatLocaleNumber(scale, locale, 2)})`}
        </span>
        <span>
          d = <strong className="font-mono text-[var(--l3d-primary)]">{formatLocaleNumber(diag, locale, 3)}</strong>
        </span>
      </div>

      <div className="flex-1 min-h-0 w-full flex items-center justify-center">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${VB_W} ${VB_H}`}
          className="w-full h-full max-h-[320px] max-w-[480px]"
          role="img"
          aria-label={`Rectangle of width ${sw} and height ${sh}, diagonal ${diag.toFixed(2)}.`}
        >
          {/* Optional area squares on w and h */}
          {showSquares && (
            <g opacity={0.28}>
              <rect
                x={OX}
                y={OY}
                width={rx}
                height={Math.min(rx, 76)}
                fill="var(--l3d-axis-x)"
                stroke="var(--l3d-axis-x)"
                strokeWidth={1.5}
              />
              <rect
                x={OX - Math.min(ry, 125)}
                y={cy}
                width={Math.min(ry, 125)}
                height={ry}
                fill="var(--l3d-axis-y)"
                stroke="var(--l3d-axis-y)"
                strokeWidth={1.5}
              />
            </g>
          )}
          {showSquares && (
            <g>
              <text x={OX + rx / 2} y={OY + Math.min(rx, 76) / 2 + 4} textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--l3d-axis-x)" className="tabular">
                w² = {roundTo(sw * sw, 2)}
              </text>
              <text x={OX - Math.min(ry, 125) / 2} y={cy + ry / 2 + 4} textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--l3d-axis-y)" className="tabular">
                h² = {roundTo(sh * sh, 2)}
              </text>
            </g>
          )}

          {/* Rectangle fill */}
          <rect
            x={OX}
            y={cy}
            width={rx}
            height={ry}
            fill="var(--l3d-primary-soft)"
            stroke="var(--l3d-border-strong)"
            strokeWidth={1.5}
            strokeDasharray="4 3"
          />

          {/* Right triangle legs */}
          <line x1={OX} y1={OY} x2={cx} y2={OY} stroke="var(--l3d-axis-x)" strokeWidth={highlightKey === 'w' ? 4.5 : 3} />
          <line x1={cx} y1={OY} x2={cx} y2={cy} stroke="var(--l3d-axis-y)" strokeWidth={highlightKey === 'h' ? 4.5 : 3} strokeDasharray="7 3" />

          {/* Right angle square at bottom-right */}
          {rx > 16 && ry > 16 && (
            <polyline
              points={`${cx - 12},${OY} ${cx - 12},${OY - 12} ${cx},${OY - 12}`}
              fill="none"
              stroke="var(--l3d-ink-secondary)"
              strokeWidth={1.5}
            />
          )}

          {/* Diagonal */}
          <line
            x1={OX}
            y1={OY}
            x2={cx}
            y2={cy}
            stroke="var(--l3d-primary)"
            strokeWidth={highlightKey === 'd' ? 5 : 3.25}
            strokeLinecap="round"
          />

          {/* Labels */}
          <text x={OX + rx / 2} y={OY - 6} textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--l3d-axis-x)" className="tabular">
            w = {sw}
          </text>
          <text x={cx + 10} y={OY - ry / 2 + 4} textAnchor="start" fontSize="12" fontWeight="700" fill="var(--l3d-axis-y)" className="tabular">
            h = {sh}
          </text>
          <text
            x={(OX + cx) / 2 - 12}
            y={(OY + cy) / 2 - 10}
            textAnchor="end"
            fontSize="13"
            fontWeight="700"
            fill="var(--l3d-primary)"
            className="tabular"
          >
            d = {roundTo(diag, 2)}
          </text>

          {/* Origin pin */}
          <circle cx={OX} cy={OY} r={5} fill="var(--l3d-ink)" />

          {/* Draggable corner handle */}
          <g
            className={dragging ? 'cursor-grabbing' : 'cursor-grab'}
            style={{ touchAction: 'none' }}
            onPointerDown={onDown}
            onPointerMove={onMove}
            onPointerUp={onUp}
            onPointerCancel={onUp}
          >
            <circle cx={cx} cy={cy} r={28} fill="transparent" />
            <circle cx={cx} cy={cy} r={10} fill="var(--l3d-accent)" stroke="var(--l3d-ink)" strokeWidth={2.75} />
          </g>
        </svg>
      </div>
    </div>
  );
}

export default RectangleLab;
