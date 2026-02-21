import type { PricePoint } from '../types/stock';

type Props = {
  data: PricePoint[];
  width?: number;
  height?: number;
};

export function CandlestickChart({ data, width = 820, height = 320 }: Props) {
  const high = Math.max(...data.map((d) => d.high));
  const low = Math.min(...data.map((d) => d.low));
  const chartTop = 20;
  const chartBottom = height - 30;
  const chartHeight = chartBottom - chartTop;
  const candleWidth = (width - 40) / data.length;

  const priceToY = (price: number) => {
    const norm = (price - low) / (high - low || 1);
    return chartBottom - norm * chartHeight;
  };

  return (
    <div className="panel chart-panel slide-up">
      <div className="panel-header">
        <h3>Price Action (Candlestick)</h3>
      </div>
      <svg viewBox={`0 0 ${width} ${height}`} className="candlestick-svg">
        {data.map((point, i) => {
          const x = 20 + i * candleWidth + candleWidth / 2;
          const bodyTop = priceToY(Math.max(point.open, point.close));
          const bodyBottom = priceToY(Math.min(point.open, point.close));
          const color = point.close >= point.open ? '#00c08b' : '#ff5b7e';
          return (
            <g key={point.date}>
              <line x1={x} x2={x} y1={priceToY(point.high)} y2={priceToY(point.low)} stroke={color} strokeWidth="1.8" />
              <rect
                x={x - candleWidth * 0.28}
                y={bodyTop}
                width={candleWidth * 0.56}
                height={Math.max(2, bodyBottom - bodyTop)}
                fill={color}
                opacity="0.85"
                rx="1"
              />
            </g>
          );
        })}
      </svg>
    </div>
  );
}
