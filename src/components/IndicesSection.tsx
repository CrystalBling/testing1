import { useState } from 'react';
import { MarketCategory, MarketIndex } from '../types';
import { Sparkline } from './Sparkline';
import { ChevronRight, TrendingUp, TrendingDown, Star, BarChart2 } from 'lucide-react';

interface IndicesSectionProps {
  selectedCategory: MarketCategory;
  onSelectCategory: (cat: MarketCategory) => void;
  indices: MarketIndex[];
  onSelectIndex: (index: MarketIndex) => void;
  watchlist: string[];
  onToggleWatchlist: (id: string) => void;
  activeSelectedId?: string;
}

const CATEGORIES: MarketCategory[] = [
  'US stocks',
  'World stocks',
  'Crypto',
  'Futures',
  'Forex',
  'Government bonds',
  'Corporate bonds',
  'ETFs',
  'Economy',
];

export function IndicesSection({
  selectedCategory,
  onSelectCategory,
  indices,
  onSelectIndex,
  watchlist,
  onToggleWatchlist,
  activeSelectedId = 'sp500',
}: IndicesSectionProps) {
  const [hoveredCard, setHoveredCard] = useState<string | null>(null);

  const formatPrice = (idx: MarketIndex) => {
    const formatted = idx.price.toLocaleString(undefined, {
      minimumFractionDigits: idx.decimals ?? 2,
      maximumFractionDigits: idx.decimals ?? 2,
    });
    return `${idx.prefix || ''}${formatted}${idx.suffix || ''}`;
  };

  const formatChange = (idx: MarketIndex) => {
    const isPos = idx.change >= 0;
    const sign = isPos ? '+' : '';
    const formatted = Math.abs(idx.change).toLocaleString(undefined, {
      minimumFractionDigits: idx.decimals ?? 2,
      maximumFractionDigits: idx.decimals ?? 2,
    });
    return `${sign}${formatted}`;
  };

  return (
    <section id="indices-main-section" className="mb-14">
      {/* Title & Filter Pills */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 mb-8">
        <button
          id="indices-header-title"
          onClick={() => onSelectCategory('US stocks')}
          className="text-3xl font-bold text-[#d1d4dc] hover:text-[#2962ff] flex items-center gap-1.5 transition-colors cursor-pointer group text-left w-fit"
        >
          <span>Indices</span>
          <ChevronRight className="w-6 h-6 text-[#d1d4dc] group-hover:text-[#2962ff] group-hover:translate-x-0.5 transition-all" strokeWidth={3} />
        </button>

        {/* Filter Pills Container */}
        <div className="overflow-x-auto no-scrollbar py-1">
          <div className="flex items-center space-x-1.5 bg-[#1e222d] rounded-full p-1.5 border border-[#2a2e39] inline-flex">
            {CATEGORIES.map((cat) => {
              const isActive = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  id={`pill-category-${cat.toLowerCase().replace(/\s+/g, '-')}`}
                  onClick={() => onSelectCategory(cat)}
                  className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all whitespace-nowrap cursor-pointer select-none ${
                    isActive
                      ? 'bg-[#363a45] text-[#d1d4dc] shadow-sm font-semibold'
                      : 'text-[#b2b5be] hover:bg-[#2a2e39] hover:text-[#d1d4dc]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Index Cards Grid */}
      <div id="index-cards-grid" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {indices.map((item) => {
          const isPositive = item.change >= 0;
          const isSelected = activeSelectedId === item.id;
          const isBookmarked = watchlist.includes(item.id);

          return (
            <div
              key={item.id}
              id={`index-card-${item.id}`}
              onClick={() => onSelectIndex(item)}
              onMouseEnter={() => setHoveredCard(item.id)}
              onMouseLeave={() => setHoveredCard(null)}
              className={`group relative rounded-xl p-5 transition-all duration-200 cursor-pointer flex flex-col justify-between select-none ${
                isSelected
                  ? 'bg-[#1e222d] border-2 border-[#434651] shadow-lg shadow-black/40'
                  : 'bg-[#171b26]/70 hover:bg-[#1e222d] border border-[#2a2e39] hover:border-[#434651]'
              }`}
            >
              {/* Top row: Badge + Title + Watchlist Star */}
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3.5">
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm shrink-0 shadow-md transition-transform group-hover:scale-105"
                    style={{ backgroundColor: item.badgeColor }}
                  >
                    {item.badgeNumber}
                  </div>
                  <div>
                    <h3 className="text-[#d1d4dc] group-hover:text-white font-semibold text-lg leading-tight transition-colors">
                      {item.name}
                    </h3>
                    <div className="text-xs text-[#787b86] font-mono mt-0.5 flex items-center gap-1.5">
                      <span>{item.symbol}</span>
                      <span>•</span>
                      <span>{item.exchange || item.currency}</span>
                    </div>
                  </div>
                </div>

                {/* Right controls: Watchlist star & Chart inspect icon */}
                <div className="flex items-center gap-1">
                  <button
                    id={`bookmark-btn-${item.id}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleWatchlist(item.id);
                    }}
                    className={`p-1.5 rounded-lg transition-colors ${
                      isBookmarked
                        ? 'text-[#f59e0b] hover:bg-[#2a2e39]'
                        : 'text-[#787b86] hover:text-[#d1d4dc] hover:bg-[#2a2e39]'
                    }`}
                    title={isBookmarked ? 'Remove from Watchlist' : 'Add to Watchlist'}
                  >
                    <Star className={`w-4 h-4 ${isBookmarked ? 'fill-[#f59e0b]' : ''}`} />
                  </button>
                  <div className="text-[#787b86] group-hover:text-[#2962ff] p-1.5 transition-colors">
                    <BarChart2 className="w-4 h-4" />
                  </div>
                </div>
              </div>

              {/* Middle row: Live Price + Change + Sparkline */}
              <div className="flex items-end justify-between my-2">
                <div>
                  <div className="text-2xl font-bold font-mono text-white tracking-tight">
                    {formatPrice(item)}
                  </div>
                  <div
                    className={`flex items-center gap-1.5 text-xs font-semibold mt-1 font-mono ${
                      isPositive ? 'text-[#089981]' : 'text-[#f23645]'
                    }`}
                  >
                    {isPositive ? (
                      <TrendingUp className="w-3.5 h-3.5 inline" />
                    ) : (
                      <TrendingDown className="w-3.5 h-3.5 inline" />
                    )}
                    <span>{formatChange(item)}</span>
                    <span>({isPositive ? '+' : ''}{item.changePercent.toFixed(2)}%)</span>
                  </div>
                </div>

                {/* Mini Sparkline */}
                <div className="opacity-90 group-hover:opacity-100 transition-opacity">
                  <Sparkline
                    data={item.history['1D']}
                    isPositive={isPositive}
                    width={110}
                    height={36}
                  />
                </div>
              </div>

              {/* Bottom row: Day High/Low mini meter */}
              <div className="mt-3 pt-3 border-t border-[#2a2e39]/60 flex items-center justify-between text-[11px] text-[#787b86] font-mono">
                <span title="Day Low">L: {item.dayLow?.toFixed(item.decimals ?? 2)}</span>
                <div className="w-24 h-1 bg-[#2a2e39] rounded-full mx-2 overflow-hidden relative">
                  {item.dayHigh > item.dayLow && (
                    <div
                      className="h-full bg-[#2962ff] rounded-full"
                      style={{
                        width: `${Math.min(
                          Math.max(
                            ((item.price - item.dayLow) / (item.dayHigh - item.dayLow)) * 100,
                            5
                          ),
                          100
                        )}%`,
                      }}
                    />
                  )}
                </div>
                <span title="Day High">H: {item.dayHigh?.toFixed(item.decimals ?? 2)}</span>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
