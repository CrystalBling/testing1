import { useState, useRef, useEffect } from 'react';
import { ChevronDown, Globe2, Landmark, Coins, Layers, Zap } from 'lucide-react';

interface MarketsHeaderProps {
  currentRegion: string;
  onSelectRegion: (region: string) => void;
}

export function MarketsHeader({ currentRegion, onSelectRegion }: MarketsHeaderProps) {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const marketViews = [
    { id: 'everywhere', label: 'Markets, everywhere', subtitle: 'Global multi-asset overview across all exchanges', icon: Globe2 },
    { id: 'us', label: 'US Markets Hub', subtitle: 'NYSE, Nasdaq, Cboe & CME futures coverage', icon: Landmark },
    { id: 'europe', label: 'European & UK Markets', subtitle: 'LSE, Xetra DAX, CAC 40, Euronext indices', icon: Layers },
    { id: 'asia', label: 'Asia-Pacific Markets', subtitle: 'Nikkei, Hang Seng, Shanghai & ASX', icon: Zap },
    { id: 'crypto', label: 'Digital Assets & Crypto', subtitle: '24/7 Bitcoin, Ethereum, Solana & Altcoins', icon: Coins },
  ];

  const activeView = marketViews.find((v) => v.id === currentRegion) || marketViews[0];

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <section id="markets-hero-header" className="text-center mb-10 pt-4 relative" ref={dropdownRef}>
      <div className="inline-block relative">
        <button
          id="markets-dropdown-trigger"
          onClick={() => setDropdownOpen(!dropdownOpen)}
          className="group flex items-center justify-center gap-3 text-4xl sm:text-5xl md:text-[64px] font-bold text-[#d1d4dc] hover:text-white tracking-tight transition-colors cursor-pointer select-none mx-auto"
        >
          <span>{activeView.label}</span>
          <ChevronDown
            className={`w-8 h-8 sm:w-10 sm:h-10 text-[#d1d4dc] group-hover:text-[#2962ff] transition-transform duration-200 mt-2 ${
              dropdownOpen ? 'rotate-180 text-[#2962ff]' : ''
            }`}
            strokeWidth={3}
          />
        </button>

        {dropdownOpen && (
          <div className="absolute left-1/2 -translate-x-1/2 mt-4 w-[90vw] max-w-[460px] bg-[#1e222d] border border-[#2a2e39] rounded-2xl shadow-2xl p-2 z-30 text-left animate-in fade-in zoom-in-95 duration-150">
            <div className="px-3 py-2 text-xs font-semibold uppercase text-[#787b86] tracking-wider border-b border-[#2a2e39]">
              Select Market Focus
            </div>
            <div className="py-1 space-y-1">
              {marketViews.map((view) => {
                const Icon = view.icon;
                const isSelected = activeView.id === view.id;
                return (
                  <button
                    key={view.id}
                    onClick={() => {
                      onSelectRegion(view.id);
                      setDropdownOpen(false);
                    }}
                    className={`w-full flex items-start gap-3.5 p-3 rounded-xl transition-colors text-left ${
                      isSelected
                        ? 'bg-[#2962ff]/15 border border-[#2962ff]/40 text-white'
                        : 'hover:bg-[#2a2e39] text-[#d1d4dc]'
                    }`}
                  >
                    <div
                      className={`p-2 rounded-lg mt-0.5 ${
                        isSelected ? 'bg-[#2962ff] text-white' : 'bg-[#2a2e39] text-[#787b86]'
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="flex-1">
                      <div className="font-semibold text-sm flex items-center justify-between">
                        <span>{view.label}</span>
                        {isSelected && <span className="text-[11px] font-mono text-[#2962ff] bg-[#2962ff]/10 px-2 py-0.5 rounded-full">Active</span>}
                      </div>
                      <div className="text-xs text-[#787b86] mt-0.5">{view.subtitle}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
