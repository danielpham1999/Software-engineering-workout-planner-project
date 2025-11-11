import React from 'react';

interface Props {
  dates: string[];
  consumedCalories: number[];
  burnedCalories: number[];
}

// Very small, dependency-free SVG chart used for analytics pages.
const CalorieChart: React.FC<Props> = ({ dates, consumedCalories, burnedCalories }) => {
  const width = 800;
  const height = 200;
  const padding = 30;

  const allValues = [...consumedCalories, ...burnedCalories];
  const max = Math.max(...allValues, 1);

  const pointCoords = (arr: number[]) =>
    arr.map((v, i) => {
      const x = padding + (i * (width - padding * 2)) / Math.max(1, arr.length - 1);
      const y = height - padding - (v / max) * (height - padding * 2);
      return { x, y, v } as { x: number; y: number; v: number };
    });
  const points = (arr: number[]) => pointCoords(arr).map(p => `${p.x},${p.y}`).join(' ');

  return (
    <div className="w-full h-full">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full">
        {/* background grid lines */}
        {[0, 0.25, 0.5, 0.75, 1].map((t, i) => (
          <line
            key={i}
            x1={padding}
            x2={width - padding}
            y1={padding + t * (height - padding * 2)}
            y2={padding + t * (height - padding * 2)}
            stroke="rgba(255,255,255,0.06)"
          />
        ))}

        {/* consumed (orange) */}
        <polyline
          fill="none"
          stroke="#F97316"
          strokeWidth={2.5}
          strokeLinejoin="round"
          strokeLinecap="round"
          points={points(consumedCalories)}
        />

        {/* consumed points + labels */}
        {pointCoords(consumedCalories).map((p, i) => (
          <g key={`c-${i}`}>
            <circle cx={p.x} cy={p.y} r={3.5} fill="#F97316" />
            <text x={p.x} y={p.y - 8} fontSize={10} textAnchor="middle" fill="#F97316">
              {p.v}
            </text>
          </g>
        ))}

        {/* burned (blue) */}
        <polyline
          fill="none"
          stroke="#60A5FA"
          strokeWidth={2.5}
          strokeLinejoin="round"
          strokeLinecap="round"
          points={points(burnedCalories)}
        />

        {/* burned points + labels */}
        {pointCoords(burnedCalories).map((p, i) => (
          <g key={`b-${i}`}>
            <circle cx={p.x} cy={p.y} r={3.5} fill="#60A5FA" />
            <text x={p.x} y={p.y + 14} fontSize={10} textAnchor="middle" fill="#60A5FA">
              {p.v}
            </text>
          </g>
        ))}

        {/* x labels (sparse) */}
        {dates.map((d, i) => {
          const x = padding + (i * (width - padding * 2)) / Math.max(1, dates.length - 1);
          return (
            <g key={i}>
              <text x={x} y={height - 6} fontSize={10} textAnchor="middle" fill="rgba(255,255,255,0.7)">
                {d}
              </text>
            </g>
          );
        })}
      </svg>

      <div className="flex items-center gap-4 mt-2 text-sm text-gray-300">
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-sm" style={{ background: '#F97316' }} />
          Consumed
        </div>
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-sm" style={{ background: '#60A5FA' }} />
          Burned
        </div>
      </div>
    </div>
  );
};

export default CalorieChart;
