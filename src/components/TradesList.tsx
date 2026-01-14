import { Trash2 } from 'lucide-react';
import type { Trade } from '../types/database';
import { formatCurrency, formatPrice, getInstrumentColor } from '../utils/tradeCalculations';
import { supabase } from '../lib/supabase';

interface TradesListProps {
  trades: Trade[];
  onTradeDeleted: () => void;
}

export function TradesList({ trades, onTradeDeleted }: TradesListProps) {
  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this trade?')) return;

    const { error } = await supabase.from('trades').delete().eq('id', id);

    if (error) {
      alert('Failed to delete trade: ' + error.message);
    } else {
      onTradeDeleted();
    }
  };

  const sortedTrades = [...trades].sort(
    (a, b) => new Date(b.exit_date).getTime() - new Date(a.exit_date).getTime()
  );

  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden">
      <div className="p-4 border-b border-gray-200">
        <h3 className="text-lg font-semibold text-gray-800">Recent Trades</h3>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50 text-xs text-gray-600 uppercase">
            <tr>
              <th className="px-4 py-3 text-left">Instrument</th>
              <th className="px-4 py-3 text-left">Direction</th>
              <th className="px-4 py-3 text-left">Entry</th>
              <th className="px-4 py-3 text-left">Exit</th>
              <th className="px-4 py-3 text-left">Lot Size</th>
              <th className="px-4 py-3 text-left">P/L</th>
              <th className="px-4 py-3 text-left">Exit Date</th>
              <th className="px-4 py-3 text-left">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {sortedTrades.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-4 py-8 text-center text-gray-400">
                  No trades yet. Add your first trade above.
                </td>
              </tr>
            ) : (
              sortedTrades.map(trade => (
                <tr key={trade.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <span
                      className="inline-block px-2 py-1 rounded text-xs font-semibold text-white"
                      style={{ backgroundColor: getInstrumentColor(trade.instrument as any) }}
                    >
                      {trade.instrument}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-block px-2 py-1 rounded text-xs font-semibold ${
                      (trade.trade_direction as any) === 'BUY'
                        ? 'bg-blue-100 text-blue-800'
                        : 'bg-orange-100 text-orange-800'
                    }`}>
                      {(trade.trade_direction as any) === 'BUY' ? 'BUY' : 'SELL'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-800">
                    {formatPrice(trade.entry_price, trade.instrument as any)}
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-800">
                    {formatPrice(trade.exit_price, trade.instrument as any)}
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-800">{trade.lot_size}</td>
                  <td className="px-4 py-3">
                    <span className={`text-sm font-semibold ${trade.profit_loss >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {formatCurrency(trade.profit_loss)}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-600">
                    {new Date(trade.exit_date).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => handleDelete(trade.id)}
                      className="text-red-600 hover:text-red-800 transition-colors"
                      title="Delete trade"
                    >
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
