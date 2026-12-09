import React from 'react';

export type RadarAxis = {
  key: string;
  label: string;
  value?: number;   // 0..1; undefined = no data (left out of the shape, axis dashed, caption greyed)
  title?: string;   // accessible text for the axis point
};

type Props = {
  axes: RadarAxis[];
  color: string;        // shape fill and outline
  size?: number;
  rings?: number;       // concentric scale circles
  threshold?: { at: number; label: string };   // a highlighted, labelled ring (e.g. the pathogenic cut-off)
  active?: string | null;
  onActive?: (key: string | null) => void;   // hover / keyboard focus on a point
};

// Geometry as before (react-svg-radar-chart): chart radius = size / 2.4, captions at 0.95 of the half size.
const ZOOM = 1.2;
const CAPTION_MARGIN = 10;

const polar = (angle: number, r: number): [number, number] =>
  [Math.cos(angle - Math.PI / 2) * r, Math.sin(angle - Math.PI / 2) * r];

/** Radar (spider) chart in plain SVG; colours come from the theme (see .radar-* in function.css). */
export function RadarChart({ axes, color, size = 200, rings = 4, threshold, active, onActive }: Props) {
  const R = size / ZOOM / 2;
  const angle = (i: number) => (2 * Math.PI * i) / axes.length;
  const pts = axes.map((a, i) => polar(angle(i), (a.value ?? 0) * R));
  // the shape joins only the axes that have a score: a missing score is left out, not drawn at the centre
  const shape = pts.filter((_, i) => axes[i].value != null)
    .map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(2)},${y.toFixed(2)}`).join('') + 'Z';
  const c = size / 2;

  return (
    <svg className="radar-chart" width={size} height={size} role="img"
         viewBox={`${-CAPTION_MARGIN} 0 ${size + 2 * CAPTION_MARGIN} ${size}`}
         aria-label={axes.map(a => a.title ?? `${a.label}: ${a.value == null ? 'not available' : a.value.toFixed(2)}`).join('; ')}>
      <g transform={`translate(${c},${c})`}>
        {Array.from({ length: rings }, (_, i) => rings - i).map(n =>
          <circle key={n} className="radar-ring" r={(n / rings) * R} />)}
        {axes.map((a, i) => {
          const [x, y] = polar(angle(i), R);
          return <line key={a.key} className={`radar-axis${a.value == null ? ' radar-axis--na' : ''}`} x1={0} y1={0} x2={x} y2={y} />;
        })}
        {threshold && <>
          <circle className="radar-threshold" r={threshold.at * R} />
          <text className="radar-threshold-label" x={0} y={threshold.at * R + 9} textAnchor="middle">{threshold.label}</text>
        </>}
        {pts.length > 0 && axes.some(a => a.value != null) &&
          <path className="radar-shape" d={shape} style={{ fill: color, stroke: color }} />}
        {axes.map((a, i) => {
          const [x, y] = polar(angle(i), c * 0.95);
          return <text key={a.key} x={x} y={y} dy="0.35em" textAnchor="middle"
                       className={`radar-caption${a.value == null ? ' radar-caption--na' : ''}`}>{a.label}</text>;
        })}
        {axes.map((a, i) => a.value == null ? null : (
          <circle key={a.key} className="radar-point" cx={pts[i][0]} cy={pts[i][1]}
                  r={active === a.key ? 5 : 3} tabIndex={onActive ? 0 : undefined}
                  aria-label={a.title ?? `${a.label}: ${a.value.toFixed(2)}`}
                  onMouseEnter={() => onActive?.(a.key)} onMouseLeave={() => onActive?.(null)}
                  onFocus={() => onActive?.(a.key)} onBlur={() => onActive?.(null)} />
        ))}
      </g>
    </svg>
  );
}

export default RadarChart;
