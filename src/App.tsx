import { useEffect, useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts';
import { CandlestickChart } from './components/CandlestickChart';
import { stockRepository } from './services/stockRepository';
import type { Alert, Stock } from './types/stock';

type TabKey = 'overview' | 'financials' | 'valuation' | 'technicals';

const tabs: TabKey[] = ['overview', 'financials', 'valuation', 'technicals'];

function App() {
  const [stocks, setStocks] = useState<Stock[]>([]);
  const [selected, setSelected] = useState('AAPL');
  const [activeTab, setActiveTab] = useState<TabKey>('overview');
  const [compareTickers, setCompareTickers] = useState<string[]>(['AAPL', 'MSFT']);
  const [watchlist, setWatchlist] = useState<string[]>(['AAPL', 'NVDA']);
  const [alerts, setAlerts] = useState<Alert[]>([
    { id: '1', ticker: 'AAPL', condition: 'above', targetPrice: 205 },
    { id: '2', ticker: 'NVDA', condition: 'below', targetPrice: 560 }
  ]);
  const [simIndex, setSimIndex] = useState(8);
  const [simRunning, setSimRunning] = useState(true);
  const [portfolio, setPortfolio] = useState<Record<string, number>>({ AAPL: 22, MSFT: 8, NVDA: 6 });

  useEffect(() => {
    stockRepository.listStocks().then(setStocks);
  }, []);

  useEffect(() => {
    if (!simRunning || stocks.length === 0) return;
    const maxPoints = stocks[0].prices.length;
    const timer = window.setInterval(() => {
      setSimIndex((prev) => (prev >= maxPoints ? 5 : prev + 1));
    }, 1200);
    return () => window.clearInterval(timer);
  }, [simRunning, stocks]);

  const visibleStocks = useMemo(
    () =>
      stocks.map((stock) => ({
        ...stock,
        prices: stock.prices.slice(0, simIndex),
        technicals: stock.technicals,
        future: stock.future
      })),
    [stocks, simIndex]
  );

  const currentStock = visibleStocks.find((s) => s.ticker === selected) ?? visibleStocks[0];

  const compareSeries = visibleStocks
    .filter((s) => compareTickers.includes(s.ticker))
    .map((s) => ({ ticker: s.ticker, last: s.prices[s.prices.length - 1]?.close ?? 0, data: s.prices }));

  const allEarnings = visibleStocks
    .flatMap((s) => s.earnings.map((e) => ({ ...e, ticker: s.ticker })))
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 8);

  const portfolioRows = Object.entries(portfolio).map(([ticker, shares]) => {
    const stock = visibleStocks.find((s) => s.ticker === ticker);
    const last = stock?.prices.at(-1)?.close ?? 0;
    return { ticker, shares, value: shares * last };
  });

  const totalPortfolio = portfolioRows.reduce((sum, p) => sum + p.value, 0);

  if (!currentStock) {
    return <div className="loading">Loading terminal...</div>;
  }

  const priceNow = currentStock.prices.at(-1)?.close ?? 0;
  const pricePrev = currentStock.prices.at(-2)?.close ?? priceNow;
  const delta = priceNow - pricePrev;

  const valuationData = [
    { metric: 'P/E', value: currentStock.pe },
    { metric: 'Beta', value: currentStock.beta },
    { metric: 'Div %', value: currentStock.dividendYield }
  ];

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="logo">ALPHA DESK</div>
        <div className="section-title">Markets</div>
        <div className="ticker-list">
          {visibleStocks.map((stock) => {
            const latest = stock.prices.at(-1)?.close ?? 0;
            const prev = stock.prices.at(-2)?.close ?? latest;
            const up = latest >= prev;
            return (
              <button
                key={stock.ticker}
                className={`ticker-item ${selected === stock.ticker ? 'active' : ''}`}
                onClick={() => setSelected(stock.ticker)}
              >
                <div>
                  <strong>{stock.ticker}</strong>
                  <span>{stock.name}</span>
                </div>
                <div className={up ? 'up' : 'down'}>{latest.toFixed(2)}</div>
              </button>
            );
          })}
        </div>

        <div className="section-title">Watchlist</div>
        <div className="watchlist-wrap">
          {watchlist.map((w) => (
            <span key={w} className="pill" onClick={() => setSelected(w)}>
              {w}
            </span>
          ))}
        </div>
        <select
          value=""
          onChange={(e) => {
            if (e.target.value && !watchlist.includes(e.target.value)) {
              setWatchlist((curr) => [...curr, e.target.value]);
            }
          }}
        >
          <option value="">+ Add to watchlist</option>
          {visibleStocks.map((s) => (
            <option key={s.ticker} value={s.ticker}>
              {s.ticker}
            </option>
          ))}
        </select>
      </aside>

      <main className="dashboard">
        <header className="topbar glass">
          <div>
            <h1>
              {currentStock.name} <span>{currentStock.ticker}</span>
            </h1>
            <p>{currentStock.description}</p>
          </div>
          <div className="price-box">
            <strong>{priceNow.toFixed(2)} USD</strong>
            <span className={delta >= 0 ? 'up' : 'down'}>{delta >= 0 ? '+' : ''}{delta.toFixed(2)} today</span>
            <button onClick={() => setSimRunning((s) => !s)}>{simRunning ? 'Pause' : 'Resume'} simulation</button>
          </div>
        </header>

        <div className="tab-row">
          {tabs.map((tab) => (
            <button key={tab} onClick={() => setActiveTab(tab)} className={activeTab === tab ? 'active' : ''}>
              {tab}
            </button>
          ))}
        </div>

        <section className="grid-layout">
          <CandlestickChart data={currentStock.prices} />

          <div className="panel chart-panel">
            <div className="panel-header">
              <h3>Compare Mode</h3>
            </div>
            <div className="compare-controls">
              {visibleStocks.map((s) => (
                <label key={s.ticker}>
                  <input
                    type="checkbox"
                    checked={compareTickers.includes(s.ticker)}
                    onChange={(e) =>
                      setCompareTickers((curr) =>
                        e.target.checked ? [...curr, s.ticker] : curr.filter((x) => x !== s.ticker)
                      )
                    }
                  />
                  {s.ticker}
                </label>
              ))}
            </div>
            <ResponsiveContainer width="100%" height={240}>
              <LineChart>
                <CartesianGrid strokeDasharray="3 3" stroke="#233247" />
                <XAxis dataKey="date" stroke="#9eb4cc" hide />
                <YAxis stroke="#9eb4cc" domain={['auto', 'auto']} />
                <Tooltip />
                {compareSeries.map((series, i) => (
                  <Line
                    key={series.ticker}
                    data={series.data}
                    dataKey="close"
                    name={series.ticker}
                    type="monotone"
                    stroke={[ '#36c2ff', '#9c7dff', '#00c08b', '#ffc857'][i % 4]}
                    strokeWidth={2}
                    dot={false}
                  />
                ))}
              </LineChart>
            </ResponsiveContainer>
          </div>

          {activeTab === 'overview' && (
            <>
              <div className="panel">
                <div className="panel-header">
                  <h3>Forward Curve</h3>
                </div>
                <ResponsiveContainer width="100%" height={220}>
                  <AreaChart data={currentStock.future}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#233247" />
                    <XAxis dataKey="date" stroke="#9eb4cc" />
                    <YAxis stroke="#9eb4cc" />
                    <Tooltip />
                    <Area type="monotone" dataKey="projectedPrice" stroke="#36c2ff" fill="#36c2ff44" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              <div className="panel">
                <div className="panel-header">
                  <h3>Earnings Calendar</h3>
                </div>
                <ul className="events">
                  {allEarnings.map((event) => (
                    <li key={`${event.ticker}-${event.date}`}>
                      <strong>{event.ticker}</strong>
                      <span>{event.date}</span>
                      <span>EPS Est. {event.estimate}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </>
          )}

          {activeTab === 'financials' && (
            <div className="panel">
              <div className="panel-header">
                <h3>Income and Cash Flow (B USD)</h3>
              </div>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={currentStock.financials}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#233247" />
                  <XAxis dataKey="year" stroke="#9eb4cc" />
                  <YAxis stroke="#9eb4cc" />
                  <Tooltip />
                  <Bar dataKey="revenue" fill="#36c2ff" />
                  <Bar dataKey="freeCashFlow" fill="#00c08b" />
                  <Bar dataKey="netIncome" fill="#9c7dff" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}

          {activeTab === 'valuation' && (
            <div className="panel mini-grid">
              {valuationData.map((metric) => (
                <div key={metric.metric} className="stat-tile">
                  <span>{metric.metric}</span>
                  <strong>{metric.value}</strong>
                </div>
              ))}
              <div className="stat-tile">
                <span>Market Cap</span>
                <strong>{currentStock.marketCapB}B</strong>
              </div>
              <div className="stat-tile">
                <span>Sector</span>
                <strong>{currentStock.sector}</strong>
              </div>
            </div>
          )}

          {activeTab === 'technicals' && (
            <div className="panel">
              <div className="panel-header">
                <h3>Indicators (SMA / RSI)</h3>
              </div>
              <ResponsiveContainer width="100%" height={250}>
                <LineChart data={currentStock.technicals}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#233247" />
                  <XAxis dataKey="date" stroke="#9eb4cc" />
                  <YAxis yAxisId="left" stroke="#9eb4cc" />
                  <YAxis yAxisId="right" orientation="right" stroke="#ffc857" domain={[0, 100]} />
                  <Tooltip />
                  <Line yAxisId="left" dataKey="sma20" stroke="#00c08b" strokeWidth={2} />
                  <Line yAxisId="left" dataKey="sma50" stroke="#9c7dff" strokeWidth={2} />
                  <Line yAxisId="right" dataKey="rsi" stroke="#ffc857" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}

          <div className="panel">
            <div className="panel-header">
              <h3>Price Alerts</h3>
            </div>
            <ul className="events">
              {alerts.map((alert) => (
                <li key={alert.id}>
                  <strong>{alert.ticker}</strong>
                  <span>{alert.condition} {alert.targetPrice}</span>
                  <button onClick={() => setAlerts((a) => a.filter((x) => x.id !== alert.id))}>dismiss</button>
                </li>
              ))}
            </ul>
          </div>

          <div className="panel">
            <div className="panel-header">
              <h3>Portfolio Sandbox</h3>
            </div>
            <ul className="events">
              {portfolioRows.map((row) => (
                <li key={row.ticker}>
                  <strong>{row.ticker}</strong>
                  <span>{row.shares} shares</span>
                  <span>${row.value.toFixed(0)}</span>
                </li>
              ))}
            </ul>
            <div className="total">Total: ${totalPortfolio.toFixed(0)}</div>
            <button onClick={() => setPortfolio((p) => ({ ...p, [selected]: (p[selected] ?? 0) + 1 }))}>Buy +1 {selected}</button>
          </div>
        </section>
      </main>
    </div>
  );
}

export default App;
