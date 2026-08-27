import { useState, useEffect } from 'react';
import { TICKER_TAPE_ITEMS } from '../data/marketsData';
import { TrendingUp, TrendingDown } from 'lucide-react';

interface TickerTapeProps {
  onSelectSymbol?: (symbol: string) => void;
}

export function TickerTape({ onSelectSymbol }: TickerTapeProps) {
  const [items, setItems] = useState(TICKER_TAPE_ITEMS);

  // Subtle simulated tick fluctuations for the ticker tape
  useEffect(() => {
    const interval = setInterval(() => {
      setItems((prev) =>
        prev.map((item) => {
          if (Math.random() > 0.6) {
            const rawNum = parseFloat(item.price.replace(/[$,%]/g, '').replace(/,/g, ''));
            const jitter = (Math.random() - 0.49) * 0.002 * rawNum;
            const newNum = rawNum + jitter;
            let formatted = item.price;
            if (item.price.includes('$')) {
              formatted = `$${newNum.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
            } else if (item.price.includes('%')) {
              formatted = `${newNum.toFixed(3)}%`;
            } else {
              formatted = newNum.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
            }
            return {
              ...item,
              price: formatted,
            };
          }
          return item;
        })
      );
    }, 2800);

    return () => clearInterval(interval);
  }, []);

  return (
    <div id="ticker-tape-container" className="w-full bg-[#0a0e19] border-b border-[#2a2e39] py-1.5 px-4 overflow-hidden text-xs select-none">
      <div className="flex items-center space-x-6 overflow-x-auto no-scrollbar whitespace-nowrap">
        <div className="flex items-center gap-1.5 text-[#787b86] font-medium uppercase tracking-wider text-[11px] shrink-0 border-r border-[#2a2e39] pr-3">
          <span className="w-2 h-2 rounded-full bg-[#089981] animate-pulse"></span>
          Live Stream
        </div>
        {items.map((item, idx) => (
          <button
            key={idx}
            id={`ticker-item-${item.symbol.toLowerCase()}`}
            onClick={() => onSelectSymbol?.(item.symbol)}
            className="flex items-center space-x-2 shrink-0 px-2 py-0.5 rounded hover:bg-[#1e222d] transition-colors text-left"
          >
            <span className="font-semibold text-[#d1d4dc]">{item.symbol}</span>
            <span className="text-[#b2b5be] font-mono">{item.price}</span>
            <span
              className={`flex items-center text-[11px] font-semibold ${
                item.isUp ? 'text-[#089981]' : 'text-[#f23645]'
              }`}
            >
              {item.isUp ? <TrendingUp className="w-3 h-3 mr-0.5 inline" /> : <TrendingDown className="w-3 h-3 mr-0.5 inline" />}
              {item.change}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
