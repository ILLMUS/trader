import { useEffect, useState } from 'react';
import { supabase } from './lib/supabase';
import type { Trade } from './types/database';
import { Auth } from './components/Auth';
import { TradeForm } from './components/TradeForm';
import { StatsCard } from './components/StatsCard';
import { PerformanceChart } from './components/PerformanceChart';
import { TradingHeatmap } from './components/TradingHeatmap';
import { TradesList } from './components/TradesList';
import { TrendingUp, LogOut } from 'lucide-react';

type TimeFilter = 'week' | 'month' | 'quarter' | 'half' | 'year';

function App() {
  const [user, setUser] = useState<any>(null);
  const [trades, setTrades] = useState<Trade[]>([]);
  const [loading, setLoading] = useState(true);
  const [timeFilter, setTimeFilter] = useState<TimeFilter>('month');

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      (async () => {
        setUser(session?.user ?? null);
      })();
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (user) {
      fetchTrades();
    }
  }, [user]);

  const fetchTrades = async () => {
    const { data, error } = await supabase
      .from('trades')
      .select('*')
      .order('exit_date', { ascending: false });

    if (error) {
      console.error('Error fetching trades:', error);
    } else {
      setTrades(data || []);
    }
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-gray-600">Loading...</div>
      </div>
    );
  }

  if (!user) {
    return <Auth />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-gray-100">
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <TrendingUp size={32} className="text-blue-600" />
              <h1 className="text-2xl font-bold text-gray-800">Trading Performance Tracker</h1>
            </div>
            <button
              onClick={handleSignOut}
              className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-md transition-colors"
            >
              <LogOut size={18} />
              Sign Out
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="space-y-8">
          <StatsCard trades={trades} />

          <TradeForm onTradeAdded={fetchTrades} />

          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold text-gray-800">Performance Analysis</h2>
              <div className="flex gap-2">
                {(['week', 'month', 'quarter', 'half', 'year'] as TimeFilter[]).map((filter) => (
                  <button
                    key={filter}
                    onClick={() => setTimeFilter(filter)}
                    className={`px-3 py-1 text-sm rounded-md transition-colors ${
                      timeFilter === filter
                        ? 'bg-blue-600 text-white'
                        : 'bg-white text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    {filter === 'week' ? '1W' : filter === 'month' ? '1M' : filter === 'quarter' ? '3M' : filter === 'half' ? '6M' : '1Y'}
                  </button>
                ))}
              </div>
            </div>
            <PerformanceChart trades={trades} timeFilter={timeFilter} />
          </div>

          <TradingHeatmap trades={trades} />

          <TradesList trades={trades} onTradeDeleted={fetchTrades} />
        </div>
      </main>
    </div>
  );
}

export default App;
