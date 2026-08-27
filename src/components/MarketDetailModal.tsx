import { useState } from 'react';
import { MarketIndex } from '../types';
import {
  X,
  TrendingUp,
  TrendingDown,
  Star,
  Bell,
  Activity,
  Maximize2,
  Calendar,
  Layers,
  Share2,
  CheckCircle2,
  AlertTriangle
} from 'lucide-react';

interface MarketDetailModalProps {
  index: MarketIndex | null;
  onClose: () => void;
  isBookmarked: boolean;
  onToggleBookmark: (id: string) => void;
}

type Timeframe = '1D' | '5D' | '1M' | '1Y' | '5Y';
type ChartStyle = 'area' | 'candles' | 'line';

export function MarketDetailModal({
  index,
  onClose,
  isBookmarked,
  onToggleBookmark,
}: MarketDetailModalProps) {
  if (!index) return null;

  const [timeframe, setTimeframe] = useState<Timeframe>('1D');
  const [chartStyle, setChartStyle] = useState<ChartStyle>('area');
  const [showMA, setShowMA] = useState(true);
  const [hoveredPoint, setHoveredPoint] = useState<{
    time: string;
    price: number;
    open?: number;
    high?: number;
    low?: number;
    close?: number;
    volume?: number;
  } | null>(null);

  const [alertPrice, setAlertPrice] = useState(index.price.toString());
  const [alertSet, setAlertSet] = useState(false);
  const [simTradeSuccess, setSimTradeSuccess] = useState<string | null>(null);

  const dataPoints = index.history[timeframe] || index.history['1D'];
  const isPositive = index.change >= 0;

  // Calculate high/low for the selected timeframe
  const prices = dataPoints.map((d) => d.price);
  const minPrice = Math.min(...prices);
  const maxPrice = Math.max(...prices);
  const priceRange = maxPrice - minPrice || 1;

  // Moving Average 5-period
  const maPoints = dataPoints.map((d, i, arr) => {
    const slice = arr.slice(Math.max(0, i - 4), i + 1);
    const avg = slice.reduce((acc, curr) => acc + curr.price, 0) / slice.length;
    return avg;
  });

  const chartHeight = 280;
  const chartWidth = 720;
  const paddingX = 40;
  const paddingY = 20;

  const getX = (indexIdx: number) =>
    paddingX + (indexIdx / (dataPoints.length - 1)) * (chartWidth - paddingX * 2);
  const getY = (val: number) =>
    chartHeight - paddingY - ((val - minPrice) / priceRange) * (chartHeight - paddingY * 2);

  // Build SVG path
  const pathD = dataPoints
    .map((d, i) => `${i === 0 ? 'M' : 'L'} ${getX(i).toFixed(1)} ${getY(d.price).toFixed(1)}`)
    .join(' ');

  const areaD = `${pathD} L ${getX(dataPoints.length - 1)} ${chartHeight - paddingY} L ${getX(0)} ${chartHeight - paddingY} Z`;

  const maPathD = maPoints
    .map((avg, i) => `${i === 0 ? 'M' : 'L'} ${getX(i).toFixed(1)} ${getY(avg).toFixed(1)}`)
    .join(' ');

  const strokeColor = isPositive ? '#089981' : '#f23645';

  const handleSimTrade = (action: 'BUY' | 'SELL') => {
    setSimTradeSuccess(`Simulated ${action} order of 10 units at ${index.prefix || ''}${index.price.toFixed(index.decimals ?? 2)} executed.`);
    setTimeout(() => setSimTradeSuccess(null), 4000);
  };

  const handleSetAlert = () => {
    setAlertSet(true);
    setTimeout(() => setAlertSet(false), 3500);
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-3 sm:p-6 overflow-y-auto animate-in fade-in duration-150">
      <div
        id="market-detail-modal"
        className="bg-[#1e222d] border border-[#2a2e39] rounded-2xl w-full max-w-4xl max-h-[92vh] overflow-y-auto shadow-2xl flex flex-col custom-scrollbar text-[#d1d4dc]"
      >
        {/* Modal Header */}
        <div className="p-6 border-b border-[#2a2e39] flex flex-wrap items-center justify-between gap-4 sticky top-0 bg-[#1e222d] z-20">
          <div className="flex items-center gap-3.5">
            <div
              className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-base shadow-md shrink-0"
              style={{ backgroundColor: index.badgeColor }}
            >
              {index.badgeNumber}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-2xl font-bold text-white tracking-tight">{index.name}</h2>
                <span className="text-xs px-2 py-0.5 rounded bg-[#2a2e39] font-mono text-[#b2b5be]">
                  {index.symbol}
                </span>
                <span className="text-xs text-[#787b86] font-mono">• {index.exchange}</span>
              </div>
              <div className="flex items-center gap-3 mt-1 font-mono">
                <span className="text-2xl font-bold text-white">
                  {index.prefix || ''}
                  {index.price.toLocaleString(undefined, {
                    minimumFractionDigits: index.decimals ?? 2,
                    maximumFractionDigits: index.decimals ?? 2,
                  })}
                  {index.suffix || ''}
                </span>
                <span
                  className={`flex items-center gap-1 text-sm font-semibold ${
                    isPositive ? 'text-[#089981]' : 'text-[#f23645]'
                  }`}
                >
                  {isPositive ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                  {isPositive ? '+' : ''}
                  {index.change.toFixed(index.decimals ?? 2)} (
                  {isPositive ? '+' : ''}
                  {index.changePercent.toFixed(2)}%)
                </span>
              </div>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => onToggleBookmark(index.id)}
              className={`p-2.5 rounded-xl border transition-colors ${
                isBookmarked
                  ? 'border-[#f59e0b] bg-[#f59e0b]/10 text-[#f59e0b]'
                  : 'border-[#2a2e39] bg-[#171b26] text-[#b2b5be] hover:text-white'
              }`}
              title={isBookmarked ? 'In Watchlist' : 'Add to Watchlist'}
            >
              <Star className={`w-4 h-4 ${isBookmarked ? 'fill-[#f59e0b]' : ''}`} />
            </button>
            <button
              onClick={onClose}
              className="p-2.5 rounded-xl border border-[#2a2e39] bg-[#171b26] text-[#b2b5be] hover:text-white hover:bg-[#2a2e39] transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-6">
          {/* Controls Bar: Timeframe & Chart Style */}
          <div className="flex flex-wrap items-center justify-between gap-3 bg-[#171b26] p-2 rounded-xl border border-[#2a2e39]">
            {/* Timeframe selector */}
            <div className="flex items-center space-x-1 bg-[#1e222d] p-1 rounded-lg border border-[#2a2e39]">
              {(['1D', '5D', '1M', '1Y', '5Y'] as Timeframe[]).map((tf) => (
                <button
                  key={tf}
                  onClick={() => setTimeframe(tf)}
                  className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors ${
                    timeframe === tf
                      ? 'bg-[#2962ff] text-white'
                      : 'text-[#787b86] hover:text-[#d1d4dc] hover:bg-[#2a2e39]'
                  }`}
                >
                  {tf}
                </button>
              ))}
            </div>

            {/* Chart type & Overlays */}
            <div className="flex items-center gap-2 text-xs">
              <div className="flex items-center space-x-1 bg-[#1e222d] p-1 rounded-lg border border-[#2a2e39]">
                <button
                  onClick={() => setChartStyle('area')}
                  className={`px-2.5 py-1 rounded transition-colors ${
                    chartStyle === 'area' ? 'bg-[#363a45] text-white' : 'text-[#787b86]'
                  }`}
                >
                  Area
                </button>
                <button
                  onClick={() => setChartStyle('candles')}
                  className={`px-2.5 py-1 rounded transition-colors ${
                    chartStyle === 'candles' ? 'bg-[#363a45] text-white' : 'text-[#787b86]'
                  }`}
                >
                  Candles
                </button>
                <button
                  onClick={() => setChartStyle('line')}
                  className={`px-2.5 py-1 rounded transition-colors ${
                    chartStyle === 'line' ? 'bg-[#363a45] text-white' : 'text-[#787b86]'
                  }`}
                >
                  Line
                </button>
              </div>

              <button
                onClick={() => setShowMA(!showMA)}
                className={`px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors ${
                  showMA
                    ? 'border-[#2962ff] bg-[#2962ff]/10 text-[#2962ff]'
                    : 'border-[#2a2e39] text-[#787b86] hover:text-[#d1d4dc]'
                }`}
              >
                MA (5)
              </button>
            </div>
          </div>

          {/* Interactive Chart Canvas (SVG based) */}
          <div className="bg-[#171b26] p-4 rounded-xl border border-[#2a2e39] relative select-none">
            {/* Chart stats header / Crosshair read-out */}
            <div className="flex items-center justify-between text-xs font-mono text-[#787b86] mb-2 px-2">
              <div className="flex items-center gap-3">
                {hoveredPoint ? (
                  <>
                    <span>Time: <strong className="text-white">{hoveredPoint.time}</strong></span>
                    <span>Close: <strong className="text-white">{hoveredPoint.price.toFixed(index.decimals ?? 2)}</strong></span>
                    {hoveredPoint.open && (
                      <span>O: <strong className="text-[#b2b5be]">{hoveredPoint.open.toFixed(index.decimals ?? 2)}</strong></span>
                    )}
                    {hoveredPoint.high && (
                      <span>H: <strong className="text-[#089981]">{hoveredPoint.high.toFixed(index.decimals ?? 2)}</strong></span>
                    )}
                    {hoveredPoint.low && (
                      <span>L: <strong className="text-[#f23645]">{hoveredPoint.low.toFixed(index.decimals ?? 2)}</strong></span>
                    )}
                  </>
                ) : (
                  <>
                    <span>Range: <strong className="text-[#d1d4dc]">{minPrice.toFixed(index.decimals ?? 2)} - {maxPrice.toFixed(index.decimals ?? 2)}</strong></span>
                    {showMA && <span className="text-[#eab308]">● MA(5) Overlay</span>}
                  </>
                )}
              </div>
              <div className="text-[11px] text-[#787b86]">Live Feed • Active Session</div>
            </div>

            <div className="w-full overflow-x-auto no-scrollbar">
              <svg
                viewBox={`0 0 ${chartWidth} ${chartHeight}`}
                className="w-full h-auto max-h-[320px] overflow-visible cursor-crosshair"
                onMouseLeave={() => setHoveredPoint(null)}
              >
                <defs>
                  <linearGradient id="modal-chart-grad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={strokeColor} stopOpacity={0.35} />
                    <stop offset="100%" stopColor={strokeColor} stopOpacity={0.0} />
                  </linearGradient>
                </defs>

                {/* Grid Lines */}
                {[0, 0.25, 0.5, 0.75, 1].map((pct, i) => {
                  const y = paddingY + pct * (chartHeight - paddingY * 2);
                  const priceLabel = maxPrice - pct * priceRange;
                  return (
                    <g key={i}>
                      <line
                        x1={paddingX}
                        y1={y}
                        x2={chartWidth - paddingX}
                        y2={y}
                        stroke="#2a2e39"
                        strokeDasharray="4 4"
                        strokeWidth="1"
                      />
                      <text
                        x={chartWidth - paddingX + 6}
                        y={y + 3}
                        fill="#787b86"
                        fontSize="10"
                        fontFamily="monospace"
                      >
                        {priceLabel.toFixed(index.decimals ?? 2)}
                      </text>
                    </g>
                  );
                })}

                {/* Area under line */}
                {chartStyle === 'area' && (
                  <path d={areaD} fill="url(#modal-chart-grad)" />
                )}

                {/* Chart path: Area or Line */}
                {(chartStyle === 'area' || chartStyle === 'line') && (
                  <path
                    d={pathD}
                    fill="none"
                    stroke={strokeColor}
                    strokeWidth={2.5}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                )}

                {/* Candlesticks view */}
                {chartStyle === 'candles' &&
                  dataPoints.map((d, i) => {
                    const x = getX(i);
                    const open = d.open ?? d.price;
                    const close = d.close ?? d.price;
                    const high = d.high ?? Math.max(open, close) + 1;
                    const low = d.low ?? Math.min(open, close) - 1;
                    const isUp = close >= open;
                    const candleColor = isUp ? '#089981' : '#f23645';

                    const yOpen = getY(open);
                    const yClose = getY(close);
                    const yHigh = getY(high);
                    const yLow = getY(low);

                    const top = Math.min(yOpen, yClose);
                    const height = Math.max(Math.abs(yOpen - yClose), 2);

                    return (
                      <g key={i}>
                        {/* Wick */}
                        <line x1={x} y1={yHigh} x2={x} y2={yLow} stroke={candleColor} strokeWidth="1.5" />
                        {/* Body */}
                        <rect
                          x={x - 4}
                          y={top}
                          width="8"
                          height={height}
                          fill={candleColor}
                          rx="1"
                        />
                      </g>
                    );
                  })}

                {/* Moving Average Line */}
                {showMA && (
                  <path
                    d={maPathD}
                    fill="none"
                    stroke="#eab308"
                    strokeWidth={1.5}
                    strokeDasharray="2 2"
                  />
                )}

                {/* Interactive Points on Hover */}
                {dataPoints.map((d, i) => {
                  const x = getX(i);
                  const y = getY(d.price);
                  return (
                    <circle
                      key={i}
                      cx={x}
                      cy={y}
                      r="12"
                      fill="transparent"
                      className="cursor-pointer"
                      onMouseEnter={() => setHoveredPoint(d)}
                    />
                  );
                })}

                {/* Crosshair indicator */}
                {hoveredPoint && (
                  (() => {
                    const idx = dataPoints.findIndex((d) => d.time === hoveredPoint.time);
                    if (idx === -1) return null;
                    const cx = getX(idx);
                    const cy = getY(hoveredPoint.price);
                    return (
                      <g>
                        <line
                          x1={cx}
                          y1={paddingY}
                          x2={cx}
                          y2={chartHeight - paddingY}
                          stroke="#2962ff"
                          strokeDasharray="3 3"
                        />
                        <line
                          x1={paddingX}
                          y1={cy}
                          x2={chartWidth - paddingX}
                          y2={cy}
                          stroke="#2962ff"
                          strokeDasharray="3 3"
                        />
                        <circle cx={cx} cy={cy} r="5" fill="#2962ff" stroke="#ffffff" strokeWidth="2" />
                      </g>
                    );
                  })()
                )}
              </svg>
            </div>
          </div>

          {/* Key Stats Grid */}
          <div>
            <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-3">
              Market Key Statistics
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
              <div className="bg-[#171b26] p-3.5 rounded-xl border border-[#2a2e39]">
                <div className="text-xs text-[#787b86]">Day Range</div>
                <div className="font-semibold font-mono text-white mt-1">
                  {index.dayLow?.toFixed(index.decimals ?? 2)} - {index.dayHigh?.toFixed(index.decimals ?? 2)}
                </div>
              </div>
              <div className="bg-[#171b26] p-3.5 rounded-xl border border-[#2a2e39]">
                <div className="text-xs text-[#787b86]">52-Week Range</div>
                <div className="font-semibold font-mono text-white mt-1">
                  {index.yearLow?.toFixed(index.decimals ?? 2)} - {index.yearHigh?.toFixed(index.decimals ?? 2)}
                </div>
              </div>
              <div className="bg-[#171b26] p-3.5 rounded-xl border border-[#2a2e39]">
                <div className="text-xs text-[#787b86]">24h Volume / Cap</div>
                <div className="font-semibold font-mono text-white mt-1">
                  {index.marketCap || index.volume}
                </div>
              </div>
              <div className="bg-[#171b26] p-3.5 rounded-xl border border-[#2a2e39]">
                <div className="text-xs text-[#787b86]">Components</div>
                <div className="font-semibold font-mono text-white mt-1">
                  {index.componentsCount ? `${index.componentsCount} Leaders` : index.category}
                </div>
              </div>
            </div>
          </div>

          {/* Description */}
          <div className="bg-[#171b26] p-4 rounded-xl border border-[#2a2e39] text-sm text-[#b2b5be] leading-relaxed">
            <h4 className="text-xs font-semibold text-[#787b86] uppercase tracking-wider mb-1">
              About {index.name}
            </h4>
            <p>{index.description}</p>
          </div>

          {/* Interactive Trading / Alert Action Bar */}
          <div className="border-t border-[#2a2e39] pt-4 flex flex-wrap items-center justify-between gap-4">
            {/* Price Alert setter */}
            <div className="flex items-center gap-2">
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-2.5 flex items-center text-[#787b86] text-xs font-mono">
                  {index.prefix || ''}
                </span>
                <input
                  type="number"
                  value={alertPrice}
                  onChange={(e) => setAlertPrice(e.target.value)}
                  className="bg-[#171b26] border border-[#2a2e39] rounded-lg pl-7 pr-2.5 py-1.5 text-xs font-mono text-white w-32 focus:border-[#2962ff] focus:outline-none"
                />
              </div>
              <button
                onClick={handleSetAlert}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#2a2e39] hover:bg-[#363a45] text-xs font-semibold text-[#d1d4dc] transition-colors"
              >
                <Bell className="w-3.5 h-3.5 text-[#f59e0b]" /> Set Alert
              </button>
              {alertSet && (
                <span className="text-xs text-[#089981] flex items-center gap-1 animate-in fade-in">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Alert active!
                </span>
              )}
            </div>

            {/* Quick Paper Trading Sim */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => handleSimTrade('BUY')}
                className="px-4 py-2 rounded-xl bg-[#089981] hover:bg-[#07826e] text-white font-semibold text-xs transition-colors shadow-md shadow-[#089981]/20 active:scale-95"
              >
                Simulate BUY
              </button>
              <button
                onClick={() => handleSimTrade('SELL')}
                className="px-4 py-2 rounded-xl bg-[#f23645] hover:bg-[#d92332] text-white font-semibold text-xs transition-colors shadow-md shadow-[#f23645]/20 active:scale-95"
              >
                Simulate SELL
              </button>
            </div>
          </div>

          {/* Trade notification banner */}
          {simTradeSuccess && (
            <div className="bg-[#089981]/15 border border-[#089981]/40 text-[#089981] px-4 py-2.5 rounded-xl text-xs flex items-center gap-2 animate-in fade-in">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{simTradeSuccess}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
