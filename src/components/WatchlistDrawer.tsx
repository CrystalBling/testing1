import { MarketIndex } from '../types';
import { X, Star, TrendingUp, TrendingDown, ArrowRight } from 'lucide-react';

interface WatchlistDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  watchlistIds: string[];
  allIndices: MarketIndex[];
  onSelectIndex: (index: MarketIndex) => void;
  onRemoveFromWatchlist: (id: string) => void;
}

export function WatchlistDrawer({
  isOpen,
  onClose,
  watchlistIds,
  allIndices,
  onSelectIndex,
  onRemoveFromWatchlist,
}: WatchlistDrawerProps) {
  if (!isOpen) return null;

  const bookmarkedItems = allIndices.filter((idx) => watchlistIds.includes(idx.id));

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex justify-end animate-in fade-in duration-100">
      <div className="bg-[#1e222d] border-l border-[#2a2e39] w-full max-w-md h-full shadow-2xl flex flex-col animate-in slide-in-from-right duration-200">
        {/* Header */}
        <div className="p-5 border-b border-[#2a2e39] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Star className="w-5 h-5 text-[#f59e0b] fill-[#f59e0b]" />
            <h3 className="text-lg font-bold text-white">Your Watchlist</h3>
            <span className="text-xs px-2 py-0.5 rounded-full bg-[#2a2e39] text-[#787b86] font-mono font-semibold">
              {bookmarkedItems.length}
            </span>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#787b86] hover:text-white hover:bg-[#2a2e39] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* List */}
        <div className="flex-1 p-4 overflow-y-auto custom-scrollbar space-y-2">
          {bookmarkedItems.length === 0 ? (
            <div className="h-64 flex flex-col items-center justify-center text-center text-[#787b86] p-6">
              <Star className="w-10 h-10 stroke-1 text-[#434651] mb-3" />
              <p className="font-semibold text-sm text-[#d1d4dc]">Your watchlist is empty</p>
              <p className="text-xs mt-1 text-[#787b86]">
                Click the star icon on any market index card or search result to pin it here.
              </p>
            </div>
          ) : (
            bookmarkedItems.map((item) => {
              const isPositive = item.change >= 0;
              return (
                <div
                  key={item.id}
                  onClick={() => {
                    onSelectIndex(item);
                    onClose();
                  }}
                  className="p-3.5 bg-[#171b26] hover:bg-[#2a2e39] border border-[#2a2e39] rounded-xl flex items-center justify-between group transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="w-8 h-8 rounded-full flex items-center justify-center text-white font-bold text-xs shrink-0"
                      style={{ backgroundColor: item.badgeColor }}
                    >
                      {item.badgeNumber}
                    </div>
                    <div>
                      <h4 className="text-sm font-semibold text-[#d1d4dc] group-hover:text-[#2962ff] transition-colors">
                        {item.name}
                      </h4>
                      <div className="text-xs text-[#787b86] font-mono">{item.symbol}</div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 text-right">
                    <div>
                      <div className="font-mono font-semibold text-sm text-white">
                        {item.prefix || ''}{item.price.toFixed(item.decimals ?? 2)}{item.suffix || ''}
                      </div>
                      <div
                        className={`text-xs font-mono font-semibold flex items-center justify-end gap-1 ${
                          isPositive ? 'text-[#089981]' : 'text-[#f23645]'
                        }`}
                      >
                        {isPositive ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                        {isPositive ? '+' : ''}{item.changePercent.toFixed(2)}%
                      </div>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onRemoveFromWatchlist(item.id);
                      }}
                      className="text-[#787b86] hover:text-[#f23645] p-1 transition-colors"
                      title="Remove"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        {bookmarkedItems.length > 0 && (
          <div className="p-4 border-t border-[#2a2e39] bg-[#171b26] text-xs text-[#787b86] flex items-center justify-between">
            <span>Synchronized across active session</span>
            <span className="text-[#2962ff] font-semibold flex items-center gap-1">
              Live Updates Active
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
