interface SparklineProps {
  data: { price: number }[];
  isPositive: boolean;
  color?: string;
  width?: number;
  height?: number;
}

export function Sparkline({ data, isPositive, color, width = 120, height = 36 }: SparklineProps) {
  if (!data || data.length < 2) return null;

  const prices = data.map((d) => d.price);
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  const range = max - min || 1;

  const strokeColor = color || (isPositive ? '#089981' : '#f23645');

  const points = prices.map((price, idx) => {
    const x = (idx / (prices.length - 1)) * (width - 8) + 4;
    const y = height - 6 - ((price - min) / range) * (height - 12);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });

  const pathString = `M ${points.join(' L ')}`;
  const areaString = `M ${points[0]} L ${points.join(' L ')} L ${width - 4},${height} L 4,${height} Z`;

  const gradientId = `spark-grad-${Math.random().toString(36).substring(2, 8)}`;

  return (
    <svg width={width} height={height} className="overflow-visible">
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={strokeColor} stopOpacity={0.25} />
          <stop offset="100%" stopColor={strokeColor} stopOpacity={0.0} />
        </linearGradient>
      </defs>
      <path d={areaString} fill={`url(#${gradientId})`} />
      <path
        d={pathString}
        fill="none"
        stroke={strokeColor}
        strokeWidth={1.75}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
