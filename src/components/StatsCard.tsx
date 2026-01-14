import type { Trade } from '../types/database';
import { formatCurrency } from '../utils/tradeCalculations';

interface StatsCardProps {
  trades: Trade[];
}

export function StatsCard({ trades }: StatsCardProps) {
  const totalPL = trades.reduce((sum, trade) => sum + trade.profit_loss, 0);
  const winningTrades = trades.filter(t => t.profit_loss > 0).length;
  const losingTrades = trades.filter(t => t.profit_loss < 0).length;
  const winRate = trades.length > 0 ? (winningTrades / trades.length) * 100 : 0;
  const avgWin = winningTrades > 0
    ? trades.filter(t => t.profit_loss > 0).reduce((sum, t) => sum + t.profit_loss, 0) / winningTrades
    : 0;
  const avgLoss = losingTrades > 0
    ? trades.filter(t => t.profit_loss < 0).reduce((sum, t) => sum + t.profit_loss, 0) / losingTrades
    : 0;

  const stats = [
    { label: 'Total P/L', value: formatCurrency(totalPL), color: totalPL >= 0 ? 'text-green-600' : 'text-red-600' },
    { label: 'Total Trades', value: trades.length.toString(), color: 'text-gray-800' },
    { label: 'Win Rate', value: `${winRate.toFixed(1)}%`, color: 'text-gray-800' },
    { label: 'Winning Trades', value: winningTrades.toString(), color: 'text-green-600' },
    { label: 'Losing Trades', value: losingTrades.toString(), color: 'text-red-600' },
    { label: 'Avg Win', value: formatCurrency(avgWin), color: 'text-green-600' },
    { label: 'Avg Loss', value: formatCurrency(avgLoss), color: 'text-red-600' },
    { label: 'Profit Factor', value: avgLoss !== 0 ? (avgWin / Math.abs(avgLoss)).toFixed(2) : 'N/A', color: 'text-gray-800' },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {stats.map(stat => (
        <div key={stat.label} className="bg-white rounded-lg shadow-md p-4">
          <div className="text-sm text-gray-600 mb-1">{stat.label}</div>
          <div className={`text-2xl font-bold ${stat.color}`}>{stat.value}</div>
        </div>
      ))}
    </div>
  );
}
