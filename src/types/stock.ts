export type PricePoint = {
  date: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
};

export type FinancialMetric = {
  year: string;
  revenue: number;
  ebitda: number;
  netIncome: number;
  freeCashFlow: number;
  eps: number;
};

export type TechnicalPoint = {
  date: string;
  sma20: number;
  sma50: number;
  rsi: number;
};

export type FuturePoint = {
  date: string;
  projectedPrice: number;
  confidence: number;
};

export type EarningsEvent = {
  date: string;
  estimate: number;
  surprisePct?: number;
};

export type Stock = {
  ticker: string;
  name: string;
  sector: string;
  marketCapB: number;
  pe: number;
  beta: number;
  dividendYield: number;
  description: string;
  prices: PricePoint[];
  financials: FinancialMetric[];
  technicals: TechnicalPoint[];
  future: FuturePoint[];
  earnings: EarningsEvent[];
};

export type Alert = {
  id: string;
  ticker: string;
  targetPrice: number;
  condition: 'above' | 'below';
};
