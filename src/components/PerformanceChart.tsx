import { useMemo } from 'react';
import type { Trade } from '../types/database';
import { formatCurrency } from '../utils/tradeCalculations';

interface PerformanceChartProps {
  trades: Trade[];
  timeFilter: 'week' | 'month' | 'quarter' | 'half' | 'year';
}

export function PerformanceChart({ trades, timeFilter }: PerformanceChartProps) {
  const chartData = useMemo(() => {
    const now = new Date();
    const filterDate = new Date();

    switch (timeFilter) {
      case 'week':
        filterDate.setDate(now.getDate() - 7);
        break;
      case 'month':
        filterDate.setMonth(now.getMonth() - 1);
        break;
      case 'quarter':
        filterDate.setMonth(now.getMonth() - 3);
        break;
      case 'half':
        filterDate.setMonth(now.getMonth() - 6);
        break;
      case 'year':
        filterDate.setFullYear(now.getFullYear() - 1);
        break;
    }

    const filteredTrades = trades
      .filter(trade => new Date(trade.exit_date) >= filterDate)
      .sort((a, b) => new Date(a.exit_date).getTime() - new Date(b.exit_date).getTime());

    let cumulativePL = 0;
    return filteredTrades.map(trade => {
      cumulativePL += trade.profit_loss;
      return {
        date: new Date(trade.exit_date).toLocaleDateString(),
        cumulativePL,
        profitLoss: trade.profit_loss,
        instrument: trade.instrument,
      };
    });
  }, [trades, timeFilter]);

  const maxPL = Math.max(...chartData.map(d => d.cumulativePL), 0);
  const minPL = Math.min(...chartData.map(d => d.cumulativePL), 0);
  const range = maxPL - minPL || 100;

  const getY = (value: number) => {
    return ((maxPL - value) / range) * 100;
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h3 className="text-lg font-semibold mb-4 text-gray-800">Cumulative Performance</h3>

      {chartData.length === 0 ? (
        <div className="h-64 flex items-center justify-center text-gray-400">
          No trades in this period
        </div>
      ) : (
        <div className="relative h-64">
          <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
            <line
              x1="0"
              y1={getY(0)}
              x2="100"
              y2={getY(0)}
              stroke="#e5e7eb"
              strokeWidth="0.5"
              vectorEffect="non-scaling-stroke"
            />

            <polyline
              fill="none"
              stroke="#3b82f6"
              strokeWidth="0.5"
              vectorEffect="non-scaling-stroke"
              points={chartData
                .map((point, i) => {
                  const x = (i / (chartData.length - 1)) * 100;
                  const y = getY(point.cumulativePL);
                  return `${x},${y}`;
                })
                .join(' ')}
            />

            {chartData.map((point, i) => {
              const x = (i / (chartData.length - 1)) * 100;
              const y = getY(point.cumulativePL);
              return (
                <circle
                  key={i}
                  cx={x}
                  cy={y}
                  r="1"
                  fill={point.profitLoss >= 0 ? '#10b981' : '#ef4444'}
                  vectorEffect="non-scaling-stroke"
                />
              );
            })}
          </svg>

          <div className="absolute top-0 right-0 text-sm text-gray-600">
            {formatCurrency(maxPL)}
          </div>
          <div className="absolute bottom-0 right-0 text-sm text-gray-600">
            {formatCurrency(minPL)}
          </div>
        </div>
      )}

      {chartData.length > 0 && (
        <div className="mt-4 grid grid-cols-2 gap-4 text-sm">
          <div>
            <div className="text-gray-600">Total P/L</div>
            <div className={`text-lg font-semibold ${chartData[chartData.length - 1].cumulativePL >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {formatCurrency(chartData[chartData.length - 1].cumulativePL)}
            </div>
          </div>
          <div>
            <div className="text-gray-600">Trades</div>
            <div className="text-lg font-semibold text-gray-800">{chartData.length}</div>
          </div>
        </div>
      )}
    </div>
  );
}
