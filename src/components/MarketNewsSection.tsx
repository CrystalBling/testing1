import { LATEST_MARKET_NEWS } from '../data/marketsData';
import { Newspaper, ArrowUpRight, Flame } from 'lucide-react';

export function MarketNewsSection() {
  return (
    <section id="market-news-section" className="mb-14">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <Newspaper className="w-6 h-6 text-[#2962ff]" />
          <h3 className="text-2xl font-bold text-[#d1d4dc]">Market Stories & News</h3>
        </div>
        <span className="text-xs text-[#787b86] flex items-center gap-1">
          <Flame className="w-3.5 h-3.5 text-[#f59e0b]" /> Live Editorial Stream
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {LATEST_MARKET_NEWS.map((news) => (
          <div
            key={news.id}
            className="bg-[#171b26] border border-[#2a2e39] hover:border-[#434651] p-4 rounded-xl flex flex-col justify-between transition-all group cursor-pointer"
          >
            <div>
              <div className="flex items-center justify-between text-xs text-[#787b86] mb-2 font-mono">
                <span className="px-2 py-0.5 rounded bg-[#1e222d] text-[#b2b5be] font-semibold">
                  {news.category}
                </span>
                <span>{news.timeAgo} • {news.source}</span>
              </div>
              <h4 className="text-[#d1d4dc] group-hover:text-white font-semibold text-base leading-snug transition-colors">
                {news.title}
              </h4>
            </div>

            <div className="flex items-center justify-between mt-4 pt-3 border-t border-[#2a2e39]/60 text-xs text-[#787b86]">
              <span className={`capitalize font-semibold ${
                news.sentiment === 'positive' ? 'text-[#089981]' : news.sentiment === 'negative' ? 'text-[#f23645]' : 'text-[#787b86]'
              }`}>
                ● {news.sentiment} sentiment
              </span>
              <span className="flex items-center gap-0.5 text-[#2962ff] group-hover:underline">
                Read analysis <ArrowUpRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
