import { useState } from 'react';
import { Plus } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { calculateProfitLoss, type Instrument, type TradeDirection } from '../utils/tradeCalculations';

interface TradeFormProps {
  onTradeAdded: () => void;
}

export function TradeForm({ onTradeAdded }: TradeFormProps) {
  const [instrument, setInstrument] = useState<Instrument>('US100');
  const [tradeDirection, setTradeDirection] = useState<TradeDirection>('BUY');
  const [entryPrice, setEntryPrice] = useState('');
  const [exitPrice, setExitPrice] = useState('');
  const [lotSize, setLotSize] = useState('');
  const [entryDate, setEntryDate] = useState('');
  const [exitDate, setExitDate] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const calculatedPL = entryPrice && exitPrice && lotSize
    ? calculateProfitLoss(
        instrument,
        parseFloat(entryPrice),
        parseFloat(exitPrice),
        parseFloat(lotSize),
        tradeDirection
      )
    : 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        setError('You must be logged in to add trades');
        setLoading(false);
        return;
      }

      const profitLoss = calculateProfitLoss(
        instrument,
        parseFloat(entryPrice),
        parseFloat(exitPrice),
        parseFloat(lotSize),
        tradeDirection
      );

      const { error: insertError } = await supabase
        .from('trades')
        .insert({
          user_id: user.id,
          instrument,
          trade_direction: tradeDirection,
          entry_price: parseFloat(entryPrice),
          exit_price: parseFloat(exitPrice),
          lot_size: parseFloat(lotSize),
          profit_loss: profitLoss,
          entry_date: new Date(entryDate).toISOString(),
          exit_date: new Date(exitDate).toISOString(),
          notes,
        });

      if (insertError) throw insertError;

      setEntryPrice('');
      setExitPrice('');
      setLotSize('');
      setEntryDate('');
      setExitDate('');
      setNotes('');
      onTradeAdded();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add trade');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-md p-6">
      <h2 className="text-xl font-semibold mb-4 text-gray-800">Add New Trade</h2>

      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded text-red-700 text-sm">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Instrument
          </label>
          <select
            value={instrument}
            onChange={(e) => setInstrument(e.target.value as Instrument)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="US100">US100</option>
            <option value="US500">US500</option>
            <option value="BTC/USD">BTC/USD</option>
            <option value="GOLD">GOLD</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Trade Direction
          </label>
          <select
            value={tradeDirection}
            onChange={(e) => setTradeDirection(e.target.value as TradeDirection)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="BUY">Buy (Long)</option>
            <option value="SELL">Sell (Short)</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Lot Size
          </label>
          <input
            type="number"
            step="0.01"
            value={lotSize}
            onChange={(e) => setLotSize(e.target.value)}
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="0.10"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Entry Price
          </label>
          <input
            type="number"
            step="0.01"
            value={entryPrice}
            onChange={(e) => setEntryPrice(e.target.value)}
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="25562.20"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Exit Price
          </label>
          <input
            type="number"
            step="0.01"
            value={exitPrice}
            onChange={(e) => setExitPrice(e.target.value)}
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="25581.45"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Entry Date
          </label>
          <input
            type="datetime-local"
            value={entryDate}
            onChange={(e) => setEntryDate(e.target.value)}
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Exit Date
          </label>
          <input
            type="datetime-local"
            value={exitDate}
            onChange={(e) => setExitDate(e.target.value)}
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Notes (Optional)
          </label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={2}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Trade notes..."
          />
        </div>
      </div>

      {calculatedPL !== 0 && (
        <div className="mt-4 p-3 bg-gray-50 rounded-md">
          <span className="text-sm text-gray-600">Calculated P/L: </span>
          <span className={`font-semibold ${calculatedPL >= 0 ? 'text-green-600' : 'text-red-600'}`}>
            ${calculatedPL.toFixed(2)}
          </span>
        </div>
      )}

      <button
        type="submit"
        disabled={loading}
        className="mt-4 w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center justify-center gap-2 transition-colors"
      >
        <Plus size={20} />
        {loading ? 'Adding Trade...' : 'Add Trade'}
      </button>
    </form>
  );
}
