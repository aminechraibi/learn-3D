import { useCallback, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent, KeyboardEvent as ReactKeyboardEvent } from 'react';
import type { LabProps } from './types';
import { clamp, roundTo } from '../domain/math';
import { formatLocaleNumber } from '../content/translations';

const SIZE = 380;
const PAD = 38;
const RANGE = 5;

export function Grid2DLab({ params, onChange, highlightKey, locale }: LabProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [dragging, setDragging] = useState(false);

  const x = Number(params.x ?? 2);
  const y = Number(params.y ?? 3);
  const targetX = Number(params.targetX ?? -3);
  const targetY = Number(params.targetY ?? 2);
  const startX = Number(params.startX ?? 0);
  const startY = Number(params.startY ?? 0);
  const showTarget = params.showTarget !== false;
  const showStart = params.showStart === true;
  const step = Number(params.step ?? 1);

  const inner = SIZE - PAD * 2;
  const toSvg = (vx: number, vy: number): [number, number] => [
    PAD + ((vx + RANGE) / (RANGE * 2)) * inner,
    PAD + ((RANGE - vy) / (RANGE * 2)) * inner, // +Y up
  ];

  const clientToGrid = useCallback(
    (clientX: number, clientY: number): [number, number] => {
      const svg = svgRef.current;
      if (!svg) return [x, y];
      const rect = svg.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return [x, y];
      const sx = ((clientX - rect.left) / rect.width) * SIZE;
      const sy = ((clientY - rect.top) / rect.height) * SIZE;
      const gx = ((sx - PAD) / inner) * (RANGE * 2) - RANGE;
      const gy = RANGE - ((sy - PAD) / inner) * (RANGE * 2);
      const nx = clamp(roundTo(Math.round(gx / step) * step, 2), -RANGE, RANGE);
      const ny = clamp(roundTo(Math.round(gy / step) * step, 2), -RANGE, RANGE);
      return [nx, ny];
    },
    [inner, step, x, y],
  );

  const onPointerDown = (e: ReactPointerEvent<SVGElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    const [nx, ny] = clientToGrid(e.clientX, e.clientY);
    onChange({ x: nx, y: ny }, false);
  };

  const onPointerMove = (e: ReactPointerEvent<SVGElement>) => {
    if (!dragging) return;
    const [nx, ny] = clientToGrid(e.clientX, e.clientY);
    if (nx !== x || ny !== y) onChange({ x: nx, y: ny }, false);
  };

  const finish = (e: ReactPointerEvent<SVGElement>) => {
    if (!dragging) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    setDragging(false);
    const [nx, ny] = clientToGrid(e.clientX, e.clientY);
    onChange({ x: nx, y: ny }, true);
  };

  const onKeyDown = (e: ReactKeyboardEvent<SVGGElement>) => {
    let nx = x;
    let ny = y;
    if (e.key === 'ArrowRight') nx += step;
    else if (e.key === 'ArrowLeft') nx -= step;
    else if (e.key === 'ArrowUp') ny += step;
    else if (e.key === 'ArrowDown') ny -= step;
    else return;
    e.preventDefault();
    onChange({ x: clamp(roundTo(nx, 2), -RANGE, RANGE), y: clamp(roundTo(ny, 2), -RANGE, RANGE) }, true);
  };

  const [ox, oy] = toSvg(0, 0);
  const [px, py] = toSvg(x, y);
  const [tx, ty] = toSvg(targetX, targetY);
  const [stx, sty] = toSvg(startX, startY);
  const atTarget = showTarget && Math.abs(x - targetX) < 0.001 && Math.abs(y - targetY) < 0.001;

  const ticks = Array.from({ length: RANGE * 2 + 1 }, (_, i) => i - RANGE);

  return (
    <div className="w-full h-full flex flex-col items-center justify-center bg-[var(--l3d-surface-stage)] select-none px-4 py-2">
      <div
        className="w-full max-w-[440px] flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm text-[var(--l3d-ink-secondary)] pb-1 tabular ltr-math"
        dir="ltr"
      >
        <span>
          P ={' '}
          <strong className="font-mono text-[var(--l3d-accent-text)]">
            ({formatLocaleNumber(x, locale, 1)}, {formatLocaleNumber(y, locale, 1)})
          </strong>
        </span>
        {showTarget && (
          <span className={atTarget ? 'font-semibold text-[var(--l3d-success)]' : ''}>
            target ={' '}
            <strong className="font-mono">
              ({formatLocaleNumber(targetX, locale, 1)}, {formatLocaleNumber(targetY, locale, 1)})
            </strong>
            {atTarget ? ' ✓' : ''}
          </span>
        )}
      </div>

      {/* Outer scroll gutter keeps edges scrollable on touch devices */}
      <div className="flex-1 min-h-0 w-full flex items-center justify-center px-4">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${SIZE} ${SIZE}`}
          className="h-full max-h-[360px] w-auto max-w-full aspect-square"
          role="img"
          aria-label={`2D coordinate grid from -${RANGE} to ${RANGE}. Point P at (${x}, ${y}).${
            showTarget ? ` Target at (${targetX}, ${targetY}).` : ''
          }`}
        >
          {/* Plot background */}
          <rect
            x={PAD}
            y={PAD}
            width={inner}
            height={inner}
            fill="var(--l3d-bg)"
            stroke="var(--l3d-border)"
            strokeWidth={1}
          />

          {/* Grid lines */}
          {ticks.map((v) => {
            const [gx] = toSvg(v, 0);
            const [, gy] = toSvg(0, v);
            return (
              <g key={v}>
                <line x1={gx} y1={PAD} x2={gx} y2={SIZE - PAD} stroke="var(--l3d-grid)" strokeWidth={1} />
                <line x1={PAD} y1={gy} x2={SIZE - PAD} y2={gy} stroke="var(--l3d-grid)" strokeWidth={1} />
                {v !== 0 && (
                  <>
                    <text x={gx} y={oy + 16} textAnchor="middle" fontSize="11" fill="var(--l3d-ink-muted)" className="tabular">
                      {v < 0 ? `−${Math.abs(v)}` : v}
                    </text>
                    <text x={ox - 10} y={gy + 4} textAnchor="end" fontSize="11" fill="var(--l3d-ink-muted)" className="tabular">
                      {v < 0 ? `−${Math.abs(v)}` : v}
                    </text>
                  </>
                )}
              </g>
            );
          })}

          {/* Subtle quadrant hints */}
          <text x={SIZE - PAD - 8} y={PAD + 16} textAnchor="end" fontSize="10" fill="var(--l3d-ink-muted)">
            I (+, +)
          </text>
          <text x={PAD + 8} y={PAD + 16} textAnchor="start" fontSize="10" fill="var(--l3d-ink-muted)">
            II (−, +)
          </text>
          <text x={PAD + 8} y={SIZE - PAD - 8} textAnchor="start" fontSize="10" fill="var(--l3d-ink-muted)">
            III (−, −)
          </text>
          <text x={SIZE - PAD - 8} y={SIZE - PAD - 8} textAnchor="end" fontSize="10" fill="var(--l3d-ink-muted)">
            IV (+, −)
          </text>

          {/* X axis (solid) */}
          <line x1={PAD} y1={oy} x2={SIZE - PAD} y2={oy} stroke="var(--l3d-axis-x)" strokeWidth={highlightKey === 'x' ? 3.5 : 2.25} />
          <text x={SIZE - PAD + 14} y={oy + 4} textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--l3d-axis-x)">
            +X
          </text>

          {/* Y axis (dashed pattern in addition to color for accessibility) */}
          <line
            x1={ox}
            y1={SIZE - PAD}
            x2={ox}
            y2={PAD}
            stroke="var(--l3d-axis-y)"
            strokeWidth={highlightKey === 'y' ? 3.5 : 2.25}
            strokeDasharray="7 3"
          />
          <text x={ox} y={PAD - 12} textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--l3d-axis-y)">
            +Y
          </text>

          {/* Drop lines showing ordered pair */}
          <line
            x1={ox}
            y1={oy}
            x2={px}
            y2={oy}
            stroke="var(--l3d-axis-x)"
            strokeWidth={highlightKey === 'x' ? 4 : 2.5}
            strokeOpacity={0.85}
          />
          <line
            x1={px}
            y1={oy}
            x2={px}
            y2={py}
            stroke="var(--l3d-axis-y)"
            strokeWidth={highlightKey === 'y' ? 4 : 2.5}
            strokeDasharray="5 3"
          />

          {/* Interactive hit area strictly inside plot */}
          <rect
            x={PAD}
            y={PAD}
            width={inner}
            height={inner}
            fill="transparent"
            className="cursor-crosshair"
            style={{ touchAction: 'none' }}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={finish}
            onPointerCancel={finish}
          />

          {/* Start ghost */}
          {showStart && (
            <g pointerEvents="none">
              <circle cx={stx} cy={sty} r={8} fill="var(--l3d-surface)" stroke="var(--l3d-ink-secondary)" strokeWidth={2} strokeDasharray="3 2" />
              <line x1={stx} y1={sty} x2={px} y2={py} stroke="var(--l3d-primary)" strokeWidth={2} strokeDasharray="4 3" />
            </g>
          )}

          {/* Target diamond */}
          {showTarget && (
            <polygon
              pointerEvents="none"
              points={`${tx},${ty - 12} ${tx + 12},${ty} ${tx},${ty + 12} ${tx - 12},${ty}`}
              fill={atTarget ? 'var(--l3d-success-soft)' : 'var(--l3d-primary-soft)'}
              stroke={atTarget ? 'var(--l3d-success)' : 'var(--l3d-primary)'}
              strokeWidth={2.5}
            />
          )}

          {/* Draggable amber point */}
          <g
            role="application"
            tabIndex={0}
            aria-label={`Point P at (${x}, ${y}). Use arrow keys to move.`}
            className={dragging ? 'cursor-grabbing' : 'cursor-grab'}
            style={{ touchAction: 'none' }}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={finish}
            onPointerCancel={finish}
            onKeyDown={onKeyDown}
          >
            <circle cx={px} cy={py} r={28} fill="transparent" />
            <circle cx={px} cy={py} r={11} fill="var(--l3d-accent)" stroke="var(--l3d-ink)" strokeWidth={2.75} />
            <text
              x={px + (x > 2.5 ? -14 : 14)}
              y={py + (y > 3.5 ? 18 : -12)}
              textAnchor={x > 2.5 ? 'end' : 'start'}
              fontSize="12"
              fontWeight="700"
              fill="var(--l3d-ink)"
              className="tabular"
            >
              ({x}, {y})
            </text>
          </g>
        </svg>
      </div>
    </div>
  );
}
