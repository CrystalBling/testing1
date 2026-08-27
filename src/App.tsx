import { useState, useEffect, useMemo } from 'react';
import { MarketCategory, MarketIndex } from './types';
import { INITIAL_MARKETS_DATA } from './data/marketsData';
import { Header } from './components/Header';
import { TickerTape } from './components/TickerTape';
import { MarketsHeader } from './components/MarketsHeader';
import { IndicesSection } from './components/IndicesSection';
import { SectorHeatmap } from './components/SectorHeatmap';
import { MarketNewsSection } from './components/MarketNewsSection';
import { MarketDetailModal } from './components/MarketDetailModal';
import { SearchModal } from './components/SearchModal';
import { WatchlistDrawer } from './components/WatchlistDrawer';

export default function App() {
  const [marketsData, setMarketsData] = useState(INITIAL_MARKETS_DATA);
  const [selectedCategory, setSelectedCategory] = useState<MarketCategory>('US stocks');
  const [selectedRegion, setSelectedRegion] = useState('everywhere');
  const [activeNavTab, setActiveNavTab] = useState('Markets');
  const [selectedModalIndex, setSelectedModalIndex] = useState<MarketIndex | null>(null);
  const [activeSelectedCardId, setActiveSelectedCardId] = useState('sp500');

  // Watchlist state (persisted locally)
  const [watchlist, setWatchlist] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('tv_replicate_watchlist');
      return saved ? JSON.parse(saved) : ['sp500', 'nasdaq100', 'btc'];
    } catch {
      return ['sp500', 'nasdaq100', 'btc'];
    }
  });

  const [searchOpen, setSearchOpen] = useState(false);
  const [watchlistOpen, setWatchlistOpen] = useState(false);

  // Save watchlist changes
  useEffect(() => {
    try {
      localStorage.setItem('tv_replicate_watchlist', JSON.stringify(watchlist));
    } catch {
      // ignore
    }
  }, [watchlist]);

  // Flattened array of all indices for search
  const allIndices = useMemo(() => {
    return Object.values(marketsData).flat();
  }, [marketsData]);

  // Keyboard shortcut for search
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Real-time market tick simulation
  useEffect(() => {
    const interval = setInterval(() => {
      setMarketsData((prev) => {
        const next = { ...prev };
        const categories = Object.keys(next) as MarketCategory[];
        const randomCat = categories[Math.floor(Math.random() * categories.length)];
        const items = next[randomCat];
        if (!items || items.length === 0) return prev;

        const randomIdx = Math.floor(Math.random() * items.length);
        const item = items[randomIdx];

        // Random subtle jitter
        const volatility = item.category === 'Crypto' ? 0.003 : 0.0008;
        const delta = (Math.random() - 0.49) * volatility * item.price;
        const newPrice = Math.max(item.price + delta, 0.01);
        const newChange = item.change + delta;
        const newChangePercent = (newChange / (newPrice - newChange)) * 100;

        const updatedItem: MarketIndex = {
          ...item,
          price: Number(newPrice.toFixed(item.decimals ?? 2)),
          change: Number(newChange.toFixed(item.decimals ?? 2)),
          changePercent: Number(newChangePercent.toFixed(2)),
          dayHigh: Math.max(item.dayHigh, newPrice),
          dayLow: Math.min(item.dayLow, newPrice),
        };

        const updatedList = [...items];
        updatedList[randomIdx] = updatedItem;

        return {
          ...next,
          [randomCat]: updatedList,
        };
      });
    }, 2200);

    return () => clearInterval(interval);
  }, []);

  // Toggle watchlist
  const handleToggleWatchlist = (id: string) => {
    setWatchlist((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSelectIndexCard = (item: MarketIndex) => {
    setActiveSelectedCardId(item.id);
    setSelectedModalIndex(item);
  };

  const handleSelectTickerSymbol = (symbol: string) => {
    const found = allIndices.find((idx) => idx.symbol === symbol || idx.badgeNumber === symbol);
    if (found) {
      setSelectedCategory(found.category);
      setActiveSelectedCardId(found.id);
      setSelectedModalIndex(found);
    } else {
      setSearchOpen(true);
    }
  };

  // Adjust current display if region changes
  const handleSelectRegion = (region: string) => {
    setSelectedRegion(region);
    if (region === 'crypto') setSelectedCategory('Crypto');
    else if (region === 'europe') setSelectedCategory('World stocks');
    else if (region === 'us') setSelectedCategory('US stocks');
    else if (region === 'asia') setSelectedCategory('World stocks');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#0f131e] text-[#d1d4dc] font-sans antialiased">
      {/* Top Ticker Tape */}
      <TickerTape onSelectSymbol={handleSelectTickerSymbol} />

      {/* Top Navigation */}
      <Header
        onOpenSearch={() => setSearchOpen(true)}
        activeNavTab={activeNavTab}
        onSelectNavTab={(tab) => {
          setActiveNavTab(tab);
          if (tab === 'Markets') {
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }
        }}
        watchlistCount={watchlist.length}
        onOpenWatchlist={() => setWatchlistOpen(true)}
      />

      {/* Main Content Area */}
      <main className="flex-1 w-full max-w-[1280px] mx-auto px-4 sm:px-6 py-8 sm:py-12">
        {/* Markets, everywhere ⌵ Hero Section */}
        <MarketsHeader
          currentRegion={selectedRegion}
          onSelectRegion={handleSelectRegion}
        />

        {/* Indices Section (Matching Screenshot) */}
        <IndicesSection
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
          indices={marketsData[selectedCategory] || []}
          onSelectIndex={handleSelectIndexCard}
          watchlist={watchlist}
          onToggleWatchlist={handleToggleWatchlist}
          activeSelectedId={activeSelectedCardId}
        />

        {/* Sector Heatmap Section */}
        <SectorHeatmap />

        {/* Market News Section */}
        <MarketNewsSection />
      </main>

      {/* Footer */}
      <footer className="border-t border-[#2a2e39] bg-[#0a0e19] py-10 px-6 mt-12 text-sm text-[#787b86]">
        <div className="max-w-[1280px] mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <div className="w-6 h-6 flex items-center justify-center">
              <svg fill="none" height="24" viewBox="0 0 36 36" width="24" xmlns="http://www.w3.org/2000/svg">
                <path
                  clipRule="evenodd"
                  d="M16.5 12H19.5V24H16.5V12ZM22.5 12H25.5V18.5294L29 12H32L26.5 22.3529V24H23.5V21.1765L28 12.5882H25.75L22.5 18.5294V12ZM10.5 12H13.5V18L17 12H20L14.5 21.6V24H11.5V20.4L16 12.6H13.75L10.5 18V12ZM4.5 12H7.5V18L11 12H14L8.5 21.6V24H5.5V20.4L10 12.6H7.75L4.5 18V12Z"
                  fill="#787b86"
                  fillRule="evenodd"
                />
              </svg>
            </div>
            <span>Markets Everywhere • Real-time financial indices, digital assets & macroeconomic indicators.</span>
          </div>

          <div className="flex items-center space-x-6 text-xs font-medium">
            <button onClick={() => setSelectedCategory('US stocks')} className="hover:text-[#d1d4dc] transition-colors">
              US Stocks
            </button>
            <button onClick={() => setSelectedCategory('Crypto')} className="hover:text-[#d1d4dc] transition-colors">
              Crypto
            </button>
            <button onClick={() => setSelectedCategory('Forex')} className="hover:text-[#d1d4dc] transition-colors">
              Forex
            </button>
            <button onClick={() => setSelectedCategory('Government bonds')} className="hover:text-[#d1d4dc] transition-colors">
              Bonds
            </button>
            <button onClick={() => setSearchOpen(true)} className="hover:text-[#2962ff] transition-colors">
              Search (⌘K)
            </button>
          </div>
        </div>
      </footer>

      {/* Market Detail Interactive Chart Modal */}
      {selectedModalIndex && (
        <MarketDetailModal
          index={
            allIndices.find((i) => i.id === selectedModalIndex.id) || selectedModalIndex
          }
          onClose={() => setSelectedModalIndex(null)}
          isBookmarked={watchlist.includes(selectedModalIndex.id)}
          onToggleBookmark={handleToggleWatchlist}
        />
      )}

      {/* Global Search Modal */}
      <SearchModal
        isOpen={searchOpen}
        onClose={() => setSearchOpen(false)}
        allIndices={allIndices}
        onSelectIndex={(index) => {
          setSelectedCategory(index.category);
          setActiveSelectedCardId(index.id);
          setSelectedModalIndex(index);
        }}
      />

      {/* Watchlist Drawer */}
      <WatchlistDrawer
        isOpen={watchlistOpen}
        onClose={() => setWatchlistOpen(false)}
        watchlistIds={watchlist}
        allIndices={allIndices}
        onSelectIndex={(index) => {
          setSelectedCategory(index.category);
          setActiveSelectedCardId(index.id);
          setSelectedModalIndex(index);
        }}
        onRemoveFromWatchlist={handleToggleWatchlist}
      />
    </div>
  );
}
