import stockData from '../data/stocks.json';
import type { Stock } from '../types/stock';

export interface StockRepository {
  listStocks(): Promise<Stock[]>;
}

export class LocalStockRepository implements StockRepository {
  async listStocks(): Promise<Stock[]> {
    await new Promise((resolve) => setTimeout(resolve, 150));
    return stockData as Stock[];
  }
}

export const stockRepository: StockRepository = new LocalStockRepository();
