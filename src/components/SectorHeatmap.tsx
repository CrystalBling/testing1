import { SECTOR_PERFORMANCE } from '../data/marketsData';
import { Layers, TrendingUp, TrendingDown } from 'lucide-react';

export function SectorHeatmap() {
  return (
    <section id="sector-performance-section" className="mb-14">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-2xl font-bold text-[#d1d4dc] flex items-center gap-2">
          <Layers className="w-6 h-6 text-[#2962ff]" />
          <span>S&P 500 Sector Performance</span>
        </h3>
        <span className="text-xs text-[#787b86] font-mono">Real-time S&P Weighting</span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {SECTOR_PERFORMANCE.map((sector) => {
          const isPositive = sector.change >= 0;
          return (
            <div
              key={sector.symbol}
              className={`p-4 rounded-xl border transition-all ${
                isPositive
                  ? 'bg-[#089981]/10 border-[#089981]/30 hover:border-[#089981]/60'
                  : 'bg-[#f23645]/10 border-[#f23645]/30 hover:border-[#f23645]/60'
              }`}
            >
              <div className="flex items-center justify-between text-xs text-[#b2b5be] mb-1">
                <span className="font-semibold">{sector.name}</span>
                <span className="font-mono text-[11px] text-[#787b86]">{sector.symbol}</span>
              </div>
              <div className="flex items-baseline justify-between mt-2">
                <div
                  className={`text-xl font-bold font-mono flex items-center gap-1 ${
                    isPositive ? 'text-[#089981]' : 'text-[#f23645]'
                  }`}
                >
                  {isPositive ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                  {isPositive ? '+' : ''}{sector.change.toFixed(2)}%
                </div>
                <div className="text-[11px] text-[#787b86] font-mono">
                  wt: {sector.weight}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
