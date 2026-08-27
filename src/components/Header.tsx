import { useState, useRef, useEffect } from 'react';
import { Search, Globe, User, Check, Sparkles, ChevronDown, Bell, Bookmark } from 'lucide-react';

interface HeaderProps {
  onOpenSearch: () => void;
  activeNavTab: string;
  onSelectNavTab: (tab: string) => void;
  watchlistCount?: number;
  onOpenWatchlist?: () => void;
}

export function Header({
  onOpenSearch,
  activeNavTab,
  onSelectNavTab,
  watchlistCount = 0,
  onOpenWatchlist
}: HeaderProps) {
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const [currentLang, setCurrentLang] = useState('EN');
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [getStartedModal, setGetStartedModal] = useState(false);

  const langRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  const languages = [
    { code: 'EN', name: 'English (US)' },
    { code: 'ES', name: 'Español' },
    { code: 'DE', name: 'Deutsch' },
    { code: 'FR', name: 'Français' },
    { code: 'JA', name: '日本語' },
    { code: 'ZH', name: '简体中文' },
  ];

  // Close menus on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (langRef.current && !langRef.current.contains(event.target as Node)) {
        setLangMenuOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setProfileMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <>
      <header id="main-header" className="h-[72px] border-b border-[#2a2e39] flex items-center px-6 sticky top-0 bg-[#0f131e]/95 backdrop-blur-md z-40">
        <div className="flex items-center w-full max-w-[1920px] mx-auto justify-between">
          {/* Left section: Logo + Search + Nav */}
          <div className="flex items-center space-x-6 flex-1">
            {/* Logo placeholder matching screenshot exactly */}
            <button
              id="tradingview-logo-btn"
              onClick={() => onSelectNavTab('Markets')}
              className="flex items-center justify-center w-10 h-10 hover:opacity-85 transition-opacity"
              title="Markets Everywhere"
            >
              <svg fill="none" height="36" viewBox="0 0 36 36" width="36" xmlns="http://www.w3.org/2000/svg">
                <path
                  clipRule="evenodd"
                  d="M16.5 12H19.5V24H16.5V12ZM22.5 12H25.5V18.5294L29 12H32L26.5 22.3529V24H23.5V21.1765L28 12.5882H25.75L22.5 18.5294V12ZM10.5 12H13.5V18L17 12H20L14.5 21.6V24H11.5V20.4L16 12.6H13.75L10.5 18V12ZM4.5 12H7.5V18L11 12H14L8.5 21.6V24H5.5V20.4L10 12.6H7.75L4.5 18V12Z"
                  fill="#d1d4dc"
                  fillRule="evenodd"
                />
              </svg>
            </button>

            {/* Search Bar */}
            <div className="relative flex-1 max-w-[340px]">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#787b86]">
                <Search className="h-4 w-4" />
              </div>
              <input
                id="search-markets-input"
                type="text"
                readOnly
                onClick={onOpenSearch}
                placeholder="Search (Ctrl+K)"
                className="block w-full pl-10 pr-4 py-2 border border-[#2a2e39] rounded-full text-sm leading-5 bg-[#1e222d] text-[#d1d4dc] placeholder-[#787b86] hover:border-[#434651] focus:outline-none focus:ring-1 focus:ring-[#2962ff] focus:border-[#2962ff] cursor-pointer transition-colors"
              />
              <span className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-[11px] text-[#787b86] font-mono">
                ⌘K
              </span>
            </div>

            {/* Main Navigation Links */}
            <nav id="main-navigation-links" className="hidden md:flex items-center space-x-6">
              {['Products', 'Community', 'Markets', 'Brokers', 'More'].map((tab) => {
                const isActive = activeNavTab === tab;
                return (
                  <button
                    key={tab}
                    id={`nav-link-${tab.toLowerCase()}`}
                    onClick={() => onSelectNavTab(tab)}
                    className={`font-semibold text-[15px] transition-colors relative py-1 ${
                      isActive ? 'text-[#2962ff]' : 'text-[#d1d4dc] hover:text-[#2962ff]'
                    }`}
                  >
                    {tab}
                    {isActive && (
                      <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#2962ff] rounded-full" />
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Right Actions */}
          <div className="flex items-center space-x-3 sm:space-x-4 shrink-0">
            {/* Watchlist Quick Access Button */}
            {onOpenWatchlist && (
              <button
                id="watchlist-toggle-btn"
                onClick={onOpenWatchlist}
                className="text-[#b2b5be] hover:text-[#d1d4dc] p-2 rounded-full hover:bg-[#1e222d] transition-colors relative"
                title="Your Watchlist"
              >
                <Bookmark className="w-5 h-5" />
                {watchlistCount > 0 && (
                  <span className="absolute top-1 right-1 w-4 h-4 bg-[#2962ff] text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                    {watchlistCount}
                  </span>
                )}
              </button>
            )}

            {/* Language Selector */}
            <div className="relative" ref={langRef}>
              <button
                id="language-selector-btn"
                onClick={() => setLangMenuOpen(!langMenuOpen)}
                className="text-[#b2b5be] hover:text-[#d1d4dc] flex items-center space-x-1.5 px-2.5 py-1.5 rounded-lg hover:bg-[#1e222d] transition-colors text-sm"
              >
                <Globe className="w-4 h-4 text-[#787b86]" />
                <span className="font-semibold uppercase tracking-wide text-xs">{currentLang}</span>
                <ChevronDown className="w-3.5 h-3.5 text-[#787b86]" />
              </button>

              {langMenuOpen && (
                <div className="absolute right-0 mt-2 w-44 bg-[#1e222d] border border-[#2a2e39] rounded-xl shadow-xl py-2 z-50 animate-in fade-in zoom-in-95 duration-100">
                  <div className="px-3 py-1 text-[11px] font-semibold uppercase text-[#787b86] tracking-wider">
                    Select Language
                  </div>
                  {languages.map((l) => (
                    <button
                      key={l.code}
                      onClick={() => {
                        setCurrentLang(l.code);
                        setLangMenuOpen(false);
                      }}
                      className="w-full flex items-center justify-between px-3 py-2 text-sm text-[#d1d4dc] hover:bg-[#2a2e39] text-left transition-colors"
                    >
                      <span>{l.name}</span>
                      {currentLang === l.code && <Check className="w-4 h-4 text-[#2962ff]" />}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* User Profile */}
            <div className="relative" ref={profileRef}>
              <button
                id="user-profile-btn"
                onClick={() => setProfileMenuOpen(!profileMenuOpen)}
                className="text-[#b2b5be] hover:text-[#d1d4dc] p-2 rounded-full hover:bg-[#1e222d] transition-colors"
                title="Account Menu"
              >
                <User className="w-5 h-5" />
              </button>

              {profileMenuOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-[#1e222d] border border-[#2a2e39] rounded-xl shadow-xl py-2 z-50 text-sm animate-in fade-in duration-100">
                  <div className="px-4 py-2 border-b border-[#2a2e39]">
                    <p className="font-semibold text-[#d1d4dc]">Market Explorer</p>
                    <p className="text-xs text-[#787b86] font-mono">user@tradinghub.io</p>
                  </div>
                  <div className="py-1">
                    <button
                      onClick={() => {
                        setProfileMenuOpen(false);
                        onOpenWatchlist?.();
                      }}
                      className="w-full text-left px-4 py-2 text-[#d1d4dc] hover:bg-[#2a2e39] flex items-center gap-2"
                    >
                      <Bookmark className="w-4 h-4 text-[#787b86]" /> My Watchlist ({watchlistCount})
                    </button>
                    <button
                      onClick={() => {
                        setProfileMenuOpen(false);
                        setGetStartedModal(true);
                      }}
                      className="w-full text-left px-4 py-2 text-[#d1d4dc] hover:bg-[#2a2e39] flex items-center gap-2"
                    >
                      <Sparkles className="w-4 h-4 text-[#2962ff]" /> Upgrade to Pro
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Get Started Button */}
            <button
              id="get-started-btn"
              onClick={() => setGetStartedModal(true)}
              className="bg-[#2962ff] hover:bg-[#1e53e5] text-white px-4 py-2 rounded-full font-semibold text-sm transition-all shadow-[0_0_15px_rgba(41,98,255,0.4)] hover:shadow-[0_0_20px_rgba(41,98,255,0.6)] cursor-pointer active:scale-95"
            >
              Get started
            </button>
          </div>
        </div>
      </header>

      {/* Get Started / Pro Plan Modal */}
      {getStartedModal && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#1e222d] border border-[#2a2e39] rounded-2xl max-w-md w-full p-6 shadow-2xl relative animate-in fade-in zoom-in-95">
            <div className="w-12 h-12 rounded-xl bg-[#2962ff]/10 text-[#2962ff] flex items-center justify-center mb-4">
              <Sparkles className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">Join Markets Everywhere</h3>
            <p className="text-sm text-[#b2b5be] mb-6">
              Unlock real-time streaming quotes, custom technical screeners, multi-layout charting, and institutional sentiment alerts.
            </p>
            <div className="space-y-3 mb-6 text-sm text-[#d1d4dc]">
              <div className="flex items-center gap-2">
                <Check className="w-4 h-4 text-[#089981]" /> Real-time Level 2 Market Depth
              </div>
              <div className="flex items-center gap-2">
                <Check className="w-4 h-4 text-[#089981]" /> Unlimited Watchlists & Price Alerts
              </div>
              <div className="flex items-center gap-2">
                <Check className="w-4 h-4 text-[#089981]" /> 100+ Built-in Technical Indicators
              </div>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setGetStartedModal(false)}
                className="flex-1 py-2.5 bg-[#2962ff] hover:bg-[#1e53e5] text-white font-semibold rounded-xl transition-colors shadow-lg shadow-[#2962ff]/30 text-sm"
              >
                Start 30-Day Free Trial
              </button>
              <button
                onClick={() => setGetStartedModal(false)}
                className="px-4 py-2.5 bg-[#2a2e39] hover:bg-[#363a45] text-[#d1d4dc] font-semibold rounded-xl transition-colors text-sm"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
