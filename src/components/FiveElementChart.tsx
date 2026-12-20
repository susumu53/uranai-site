import { ELEMENTS, ELEMENT_INFO, type Element } from '../engine/shichu/constants';

interface FiveElementChartProps {
  counts: Record<Element, number>;
  ratios: Record<Element, number>;
  strongElements: Element[];
  weakElements: Element[];
  onSelectElement?: (el: Element) => void;
}

export function FiveElementChart({
  counts,
  ratios,
  strongElements,
  weakElements,
  onSelectElement,
}: FiveElementChartProps) {
  const cx = 140;
  const cy = 132;
  const radius = 84;
  const maxCount = Math.max(3, ...ELEMENTS.map((e) => counts[e]));

  const pointAt = (index: number, scale: number) => {
    const angle = (-90 + index * 72) * (Math.PI / 180);
    return {
      x: cx + Math.cos(angle) * radius * scale,
      y: cy + Math.sin(angle) * radius * scale,
    };
  };

  const polygonPoints = (scale: number) =>
    ELEMENTS.map((_, i) => {
      const p = pointAt(i, scale);
      return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
    }).join(' ');

  const dataPoints = ELEMENTS.map((el, i) => {
    const ratio = counts[el] / maxCount;
    const p = pointAt(i, Math.max(0.12, ratio));
    return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
  }).join(' ');

  return (
    <div className="element-chart-wrap">
      <svg
        className="element-svg"
        viewBox="0 0 280 264"
        role="img"
        aria-label="五行バランス五角形チャート"
      >
        {[1, 0.66, 0.33].map((scale) => (
          <polygon
            key={scale}
            points={polygonPoints(scale)}
            fill="none"
            stroke="#c8b082"
            strokeWidth={scale === 1 ? '1.3' : '0.8'}
            strokeDasharray={scale === 1 ? undefined : '3 3'}
          />
        ))}
        {ELEMENTS.map((_, i) => {
          const p = pointAt(i, 1);
          return (
            <line
              key={i}
              x1={cx}
              y1={cy}
              x2={p.x}
              y2={p.y}
              stroke="#d5cbb8"
              strokeWidth="0.9"
            />
          );
        })}
        <polygon
          points={dataPoints}
          fill="rgba(180, 58, 42, 0.18)"
          stroke="#b43a2a"
          strokeWidth="2"
        />
        {ELEMENTS.map((el, i) => {
          const p = pointAt(i, Math.max(0.12, counts[el] / maxCount));
          const lp = pointAt(i, 1.24);
          return (
            <g key={el}>
              <circle
                cx={p.x}
                cy={p.y}
                r="4"
                fill={ELEMENT_INFO[el].color}
                stroke="#fdfbf6"
                strokeWidth="1.2"
              />
              <text
                x={lp.x}
                y={lp.y + 4}
                textAnchor="middle"
                fontSize="14"
                fontWeight="700"
                fill={ELEMENT_INFO[el].color}
                style={{ fontFamily: 'var(--font-serif)' }}
              >
                {el}({counts[el]})
              </text>
            </g>
          );
        })}
      </svg>

      <div className="element-bars">
        {ELEMENTS.map((el) => {
          const info = ELEMENT_INFO[el];
          const isStrong = strongElements.includes(el);
          const isWeak = weakElements.includes(el);
          return (
            <div key={el} className="el-bar-row">
              {onSelectElement ? (
                <button
                  type="button"
                  className="term-trigger"
                  style={{ color: info.color, fontWeight: 700, textAlign: 'left', justifySelf: 'start' }}
                  onClick={() => onSelectElement(el)}
                  aria-label={`${el}の意味を表示`}
                >
                  {el}
                  {isWeak ? ' ↓' : isStrong ? ' ↑' : ''}
                </button>
              ) : (
                <strong style={{ color: info.color }}>
                  {el}
                  {isWeak ? ' ↓' : isStrong ? ' ↑' : ''}
                </strong>
              )}
              <div className="el-bar-track">
                <div
                  className="el-bar-fill"
                  style={{
                    width: `${Math.max(4, ratios[el])}%`,
                    backgroundColor: info.color,
                  }}
                />
              </div>
              <span className="muted-note">
                {counts[el]}字 / {ratios[el]}%
              </span>
            </div>
          );
        })}
        <div className="muted-note" style={{ marginTop: 4 }}>
          充実：<strong style={{ color: 'var(--indigo)' }}>{strongElements.join('・')}</strong> ／ 補いたい気：
          <strong style={{ color: 'var(--vermilion)' }}>{weakElements.join('・')}</strong>
        </div>
      </div>
    </div>
  );
}
