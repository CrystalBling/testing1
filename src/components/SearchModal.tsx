import { useState, useEffect, useRef } from 'react';
import { Search, X, TrendingUp, TrendingDown, ChevronRight, CornerDownLeft } from 'lucide-react';
import { MarketIndex } from '../types';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  allIndices: MarketIndex[];
  onSelectIndex: (index: MarketIndex) => void;
}

export function SearchModal({
  isOpen,
  onClose,
  allIndices,
  onSelectIndex,
}: SearchModalProps) {
  const [query, setQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState<string>('All');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
    } else {
      setQuery('');
    }
  }, [isOpen]);

  // Global keydown for escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (isOpen) onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const filters = ['All', 'US stocks', 'World stocks', 'Crypto', 'Futures', 'Forex', 'ETFs'];

  const filteredItems = allIndices.filter((item) => {
    const matchesFilter = selectedFilter === 'All' || item.category === selectedFilter;
    const q = query.toLowerCase().trim();
    if (!q) return matchesFilter;
    return (
      matchesFilter &&
      (item.name.toLowerCase().includes(q) ||
        item.symbol.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.exchange?.toLowerCase().includes(q))
    );
  });

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-start justify-center pt-20 px-4 animate-in fade-in duration-100">
      <div
        id="search-modal-box"
        className="bg-[#1e222d] border border-[#2a2e39] rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden flex flex-col max-h-[80vh] animate-in zoom-in-95 duration-100"
      >
        {/* Search Input Bar */}
        <div className="p-4 border-b border-[#2a2e39] flex items-center gap-3">
          <Search className="w-5 h-5 text-[#787b86]" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search instruments, symbols (e.g., S&P 500, BTC, NDX, Gold)..."
            className="flex-1 bg-transparent text-white text-base placeholder-[#787b86] focus:outline-none font-medium"
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="text-[#787b86] hover:text-white p-1"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <button
            onClick={onClose}
            className="text-xs px-2 py-1 bg-[#2a2e39] text-[#787b86] hover:text-white rounded font-mono"
          >
            ESC
          </button>
        </div>

        {/* Filter Pills */}
        <div className="px-4 py-2 bg-[#171b26] border-b border-[#2a2e39] flex items-center gap-1.5 overflow-x-auto no-scrollbar text-xs">
          {filters.map((f) => (
            <button
              key={f}
              onClick={() => setSelectedFilter(f)}
              className={`px-3 py-1 rounded-full whitespace-nowrap transition-colors ${
                selectedFilter === f
                  ? 'bg-[#2962ff] text-white font-semibold'
                  : 'text-[#787b86] hover:text-[#d1d4dc] hover:bg-[#2a2e39]'
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        {/* Results List */}
        <div className="p-2 overflow-y-auto max-h-[420px] custom-scrollbar divide-y divide-[#2a2e39]/40">
          {filteredItems.length === 0 ? (
            <div className="p-8 text-center text-[#787b86]">
              <p className="text-sm">No instruments found matching "{query}"</p>
              <p className="text-xs mt-1">Try searching for S&P 500, Nasdaq, Bitcoin, or Crude Oil</p>
            </div>
          ) : (
            filteredItems.map((item) => {
              const isPositive = item.change >= 0;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    onSelectIndex(item);
                    onClose();
                  }}
                  className="w-full p-3 rounded-xl hover:bg-[#2a2e39] flex items-center justify-between transition-colors text-left group"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="w-8 h-8 rounded-full flex items-center justify-center text-white font-bold text-xs shrink-0"
                      style={{ backgroundColor: item.badgeColor }}
                    >
                      {item.badgeNumber}
                    </div>
                    <div>
                      <div className="font-semibold text-sm text-white group-hover:text-[#2962ff] transition-colors flex items-center gap-2">
                        <span>{item.name}</span>
                        <span className="text-[11px] font-mono text-[#787b86] bg-[#171b26] px-1.5 py-0.5 rounded">
                          {item.symbol}
                        </span>
                      </div>
                      <div className="text-xs text-[#787b86] flex items-center gap-2">
                        <span>{item.category}</span>
                        <span>•</span>
                        <span>{item.exchange}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 text-right">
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
                    <ChevronRight className="w-4 h-4 text-[#787b86] group-hover:text-white group-hover:translate-x-0.5 transition-all" />
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Footer Hint */}
        <div className="p-3 bg-[#171b26] border-t border-[#2a2e39] text-[11px] text-[#787b86] flex items-center justify-between px-4">
          <div className="flex items-center gap-2">
            <CornerDownLeft className="w-3.5 h-3.5" />
            <span>Select an instrument to open live interactive chart</span>
          </div>
          <span>{filteredItems.length} results</span>
        </div>
      </div>
    </div>
  );
}
