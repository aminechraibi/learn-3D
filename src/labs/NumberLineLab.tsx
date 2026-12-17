import { useCallback, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent, KeyboardEvent as ReactKeyboardEvent } from 'react';
import type { LabProps } from './types';
import { clamp, roundTo } from '../domain/math';
import { formatLocaleNumber, translate } from '../content/translations';

const VB_W = 640;
const VB_H = 220;
const PAD_X = 56;
const LINE_Y = 126;

export function NumberLineLab({ params, onChange, highlightKey, locale }: LabProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [dragging, setDragging] = useState(false);

  const min = Number(params.min ?? -5);
  const max = Number(params.max ?? 5);
  const step = Number(params.step ?? 1);
  const start = Number(params.start ?? -2);
  const x = Number(params.x ?? -2);
  const target = Number(params.target ?? 3);
  const showTarget = params.showTarget !== false;

  const span = Math.max(1, max - min);
  const trackW = VB_W - PAD_X * 2;
  const toSvgX = (val: number) => PAD_X + ((val - min) / span) * trackW;

  const clientToValue = useCallback(
    (clientX: number) => {
      const svg = svgRef.current;
      if (!svg) return x;
      const rect = svg.getBoundingClientRect();
      if (rect.width <= 0) return x;
      const rel = (clientX - rect.left) / rect.width;
      const svgX = rel * VB_W;
      const raw = min + ((svgX - PAD_X) / trackW) * span;
      const snapped = Math.round(raw / step) * step;
      return clamp(roundTo(snapped, 2), min, max);
    },
    [min, max, span, step, trackW, x],
  );

  const handlePointerDown = (e: ReactPointerEvent<SVGGElement | SVGRectElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    const next = clientToValue(e.clientX);
    if (next !== x) onChange({ x: next }, false);
  };

  const handlePointerMove = (e: ReactPointerEvent<SVGGElement | SVGRectElement>) => {
    if (!dragging) return;
    const next = clientToValue(e.clientX);
    if (next !== x) onChange({ x: next }, false);
  };

  const finishDrag = (e: ReactPointerEvent<SVGGElement | SVGRectElement>) => {
    if (!dragging) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    setDragging(false);
    const next = clientToValue(e.clientX);
    onChange({ x: next }, true);
  };

  const handleKeyDown = (e: ReactKeyboardEvent<SVGGElement>) => {
    let next: number | null = null;
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') next = x + step;
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') next = x - step;
    else if (e.key === 'PageUp') next = x + step * 2;
    else if (e.key === 'PageDown') next = x - step * 2;
    else if (e.key === 'Home') next = min;
    else if (e.key === 'End') next = max;
    if (next !== null) {
      e.preventDefault();
      onChange({ x: clamp(roundTo(next, 2), min, max) }, true);
    }
  };

  const ticks: number[] = [];
  for (let v = Math.ceil(min); v <= Math.floor(max); v++) ticks.push(v);

  const sx = toSvgX(start);
  const px = toSvgX(x);
  const tx = toSvgX(target);
  const ox = toSvgX(0);

  const diff = roundTo(x - start, 2);
  const atTarget = showTarget && Math.abs(x - target) < 0.001;
  const arrowY = 76;
  const midX = (sx + px) / 2;
  const hasArrow = Math.abs(diff) > 0.001;
  const arrowColor =
    highlightKey === 'displacement'
      ? 'var(--l3d-accent-text)'
      : atTarget
        ? 'var(--l3d-success)'
        : diff > 0
          ? 'var(--l3d-primary)'
          : 'var(--l3d-axis-x)';

  const t = (k: Parameters<typeof translate>[1]) => translate(locale, k);
  const arrowTextColor =
    highlightKey === 'displacement' || atTarget || diff <= 0 ? arrowColor : 'var(--l3d-primary-text)';

  const dirWord = diff > 0 ? t('nlRight') : diff < 0 ? t('nlLeft') : '';
  const diffLabel = `${formatLocaleNumber(diff, locale, 2, true)}${dirWord ? ` ${dirWord}` : ''}`;

  return (
    <div className="w-full h-full flex flex-col items-center justify-center bg-[var(--l3d-surface-stage)] select-none px-3 py-2">
      {/* Compact top readout */}
      <div
        className="w-full max-w-[640px] flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-xs sm:text-sm text-[var(--l3d-ink-secondary)] px-1 pb-1 tabular ltr-math"
        dir="ltr"
      >
        <span>
          {t('nlStart')} = <strong className="text-[var(--l3d-ink)] font-mono">{formatLocaleNumber(start, locale, 2)}</strong>
          <span aria-hidden="true"> · </span>
          x = <strong className="text-[var(--l3d-accent-text)] font-mono">{formatLocaleNumber(x, locale, 2)}</strong>
          {showTarget && (
            <>
              <span aria-hidden="true"> · </span>
              {t('nlTarget')} ={' '}
              <strong className="text-[var(--l3d-primary-text)] font-mono">
                {formatLocaleNumber(target, locale, 2, target > 0)}
              </strong>
            </>
          )}
        </span>
        <span className={atTarget ? 'font-semibold text-[var(--l3d-success)]' : 'font-mono text-[var(--l3d-ink)]'}>
          Δx = {diffLabel}
          {atTarget ? ' ✓' : ''}
        </span>
      </div>

      {/* Interactive SVG number line with outer scroll gutter */}
      <div className="w-full max-w-[640px] flex-1 min-h-0 flex items-center justify-center">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${VB_W} ${VB_H}`}
          className="w-full h-full max-h-[240px] overflow-visible"
          role="img"
          aria-label={`Number line from ${min} to ${max}. Start at ${start}. Point currently at ${x}.${
            showTarget ? ` Target at ${target}.` : ''
          }`}
        >
          {/* Subtle vertical guide grid at each integer */}
          {ticks.map((v) => {
            const vx = toSvgX(v);
            const isZero = v === 0;
            return (
              <line
                key={`g-${v}`}
                x1={vx}
                y1={isZero ? 34 : 108}
                x2={vx}
                y2={isZero ? 176 : 144}
                stroke={isZero ? 'var(--l3d-grid-major)' : 'var(--l3d-grid)'}
                strokeWidth={isZero ? 1.5 : 1}
                strokeDasharray={isZero ? '4 4' : undefined}
              />
            );
          })}

          {/* Axis direction hints */}
          <text x={PAD_X - 6} y={LINE_Y + 4} textAnchor="end" fontSize="13" fill="var(--l3d-ink-muted)" fontWeight="600">
            −X
          </text>
          <text x={VB_W - PAD_X + 6} y={LINE_Y + 4} textAnchor="start" fontSize="13" fill="var(--l3d-ink-muted)" fontWeight="600">
            +X
          </text>

          {/* Main axis line with arrowheads */}
          <line
            x1={PAD_X - 2}
            y1={LINE_Y}
            x2={VB_W - PAD_X + 2}
            y2={LINE_Y}
            stroke="var(--l3d-ink)"
            strokeWidth={3}
            strokeLinecap="round"
          />
          <polygon
            points={`${VB_W - PAD_X + 10},${LINE_Y} ${VB_W - PAD_X - 1},${LINE_Y - 6} ${VB_W - PAD_X - 1},${LINE_Y + 6}`}
            fill="var(--l3d-ink)"
          />
          <polygon
            points={`${PAD_X - 10},${LINE_Y} ${PAD_X + 1},${LINE_Y - 6} ${PAD_X + 1},${LINE_Y + 6}`}
            fill="var(--l3d-ink)"
          />

          {/* Integer ticks and labels */}
          {ticks.map((v) => {
            const vx = toSvgX(v);
            const isZero = v === 0;
            return (
              <g key={`t-${v}`}>
                <line
                  x1={vx}
                  y1={LINE_Y - (isZero ? 11 : 7)}
                  x2={vx}
                  y2={LINE_Y + (isZero ? 11 : 7)}
                  stroke="var(--l3d-ink)"
                  strokeWidth={isZero ? 2.5 : 1.75}
                />
                <text
                  x={vx}
                  y={LINE_Y + 30}
                  textAnchor="middle"
                  fontSize={isZero ? 15 : 14}
                  fontWeight={isZero ? '700' : '500'}
                  fill="var(--l3d-ink)"
                  className="tabular"
                >
                  {v > 0 ? `+${v}` : v < 0 ? `−${Math.abs(v)}` : '0'}
                </text>
              </g>
            );
          })}

          {/* Origin label */}
          {min <= 0 && max >= 0 && (
            <text x={ox} y={26} textAnchor="middle" fontSize="11" fill="var(--l3d-ink-muted)">
              {t('nlOrigin')}
            </text>
          )}

          {/* Signed displacement segment & arrow */}
          {hasArrow && (
            <g>
              <line
                x1={sx}
                y1={LINE_Y}
                x2={sx}
                y2={arrowY}
                stroke={arrowColor}
                strokeWidth={1.5}
                strokeDasharray="3 3"
              />
              <line
                x1={px}
                y1={LINE_Y}
                x2={px}
                y2={arrowY}
                stroke={arrowColor}
                strokeWidth={1.5}
                strokeDasharray="3 3"
              />
              <line
                x1={sx}
                y1={arrowY}
                x2={px - Math.sign(diff) * 10}
                y2={arrowY}
                stroke={arrowColor}
                strokeWidth={highlightKey === 'displacement' ? 4.5 : 3.25}
                strokeLinecap="round"
              />
              <polygon
                points={
                  diff > 0
                    ? `${px},${arrowY} ${px - 12},${arrowY - 7} ${px - 12},${arrowY + 7}`
                    : `${px},${arrowY} ${px + 12},${arrowY - 7} ${px + 12},${arrowY + 7}`
                }
                fill={arrowColor}
              />
              <rect
                x={midX - 62}
                y={arrowY - 34}
                width={124}
                height={24}
                rx={6}
                fill="var(--l3d-surface)"
                stroke={arrowColor}
                strokeWidth={1.5}
              />
              <text
                x={midX}
                y={arrowY - 18}
                textAnchor="middle"
                fontSize="13"
                fontWeight="700"
                fill={arrowTextColor}
                className="tabular"
              >
                {diffLabel}
              </text>
            </g>
          )}

          {/* Tap-anywhere strip along the track (confined touch-action) */}
          <rect
            x={PAD_X - 18}
            y={LINE_Y - 30}
            width={trackW + 36}
            height={60}
            fill="transparent"
            className="cursor-pointer"
            style={{ touchAction: 'none' }}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={finishDrag}
            onPointerCancel={finishDrag}
          />

          {/* Original start ghost marker (always kept visible) */}
          <g pointerEvents="none">
            <circle
              cx={sx}
              cy={LINE_Y}
              r={10}
              fill="var(--l3d-surface)"
              stroke={highlightKey === 'start' ? 'var(--l3d-accent-text)' : 'var(--l3d-ink-secondary)'}
              strokeWidth={2.5}
              strokeDasharray="3 2"
            />
            <text
              x={sx}
              y={LINE_Y + 52}
              textAnchor="middle"
              fontSize="12"
              fontWeight="600"
              fill="var(--l3d-ink-secondary)"
            >
              {t('nlStart')} ({start})
            </text>
          </g>

          {/* Target diamond marker */}
          {showTarget && (
            <g pointerEvents="none">
              <polygon
                points={`${tx},${LINE_Y - 15} ${tx + 15},${LINE_Y} ${tx},${LINE_Y + 15} ${tx - 15},${LINE_Y}`}
                fill={atTarget ? 'var(--l3d-success-soft)' : 'var(--l3d-primary-soft)'}
                stroke={
                  highlightKey === 'target'
                    ? 'var(--l3d-accent-text)'
                    : atTarget
                      ? 'var(--l3d-success)'
                      : 'var(--l3d-primary)'
                }
                strokeWidth={2.75}
              />
              <text
                x={tx}
                y={LINE_Y + (Math.abs(target - start) < 1.2 ? 68 : 52)}
                textAnchor="middle"
                fontSize="12"
                fontWeight="700"
                fill={atTarget ? 'var(--l3d-success)' : 'var(--l3d-primary-text)'}
              >
                {t('nlTarget')} ({target > 0 ? `+${target}` : target})
              </text>
            </g>
          )}

          {/* Draggable active point handle (amber, >= 48px touch hitbox) */}
          <g
            role="slider"
            tabIndex={0}
            aria-label="Point position x"
            aria-valuemin={min}
            aria-valuemax={max}
            aria-valuenow={x}
            aria-valuetext={`${x}, displacement ${diff} from start ${start}`}
            className={dragging ? 'cursor-grabbing' : 'cursor-grab'}
            style={{ touchAction: 'none' }}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={finishDrag}
            onPointerCancel={finishDrag}
            onKeyDown={handleKeyDown}
          >
            {/* Large invisible hit target */}
            <circle cx={px} cy={LINE_Y} r={32} fill="transparent" />
            {dragging && (
              <circle cx={px} cy={LINE_Y} r={22} fill="var(--l3d-accent)" fillOpacity={0.25} />
            )}
            <circle
              cx={px}
              cy={LINE_Y}
              r={13}
              fill="var(--l3d-accent)"
              stroke="var(--l3d-ink)"
              strokeWidth={3}
            />
            <circle cx={px} cy={LINE_Y} r={4} fill="var(--l3d-ink)" />
            <text
              x={px}
              y={LINE_Y - 22}
              textAnchor="middle"
              fontSize="13"
              fontWeight="700"
              fill="var(--l3d-ink)"
            >
              P
            </text>
          </g>
        </svg>
      </div>

      <p className="text-xs text-[var(--l3d-ink-muted)] m-0 text-center">{t('nlFooter')}</p>
    </div>
  );
}
