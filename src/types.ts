export type MarketCategory =
  | 'US stocks'
  | 'World stocks'
  | 'Crypto'
  | 'Futures'
  | 'Forex'
  | 'Government bonds'
  | 'Corporate bonds'
  | 'ETFs'
  | 'Economy';

export interface PricePoint {
  time: string;
  price: number;
  open?: number;
  high?: number;
  low?: number;
  close?: number;
  volume?: number;
}

export interface MarketIndex {
  id: string;
  name: string;
  symbol: string;
  badgeNumber: string;
  badgeColor: string; // e.g. '#f23645', '#089981', '#00bcd4', '#8b5cf6', '#eab308'
  category: MarketCategory;
  price: number;
  change: number;
  changePercent: number;
  currency: string;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  dayHigh: number;
  dayLow: number;
  yearHigh: number;
  yearLow: number;
  volume: string;
  marketCap?: string;
  description: string;
  history: {
    '1D': PricePoint[];
    '5D': PricePoint[];
    '1M': PricePoint[];
    '1Y': PricePoint[];
    '5Y': PricePoint[];
  };
  componentsCount?: number;
  exchange?: string;
}

export interface SectorPerformance {
  name: string;
  symbol: string;
  change: number;
  weight: string;
  color: string;
}

export interface MarketNews {
  id: string;
  title: string;
  source: string;
  timeAgo: string;
  category: string;
  sentiment: 'positive' | 'negative' | 'neutral';
  impact: 'high' | 'medium' | 'low';
}
