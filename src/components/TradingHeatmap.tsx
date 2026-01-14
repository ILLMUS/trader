import { useMemo } from 'react';
import type { Trade } from '../types/database';
import { formatCurrency } from '../utils/tradeCalculations';

interface TradingHeatmapProps {
  trades: Trade[];
}

export function TradingHeatmap({ trades }: TradingHeatmapProps) {
  const heatmapData = useMemo(() => {
    const dayMap: Record<string, { profitLoss: number; count: number }> = {};

    trades.forEach(trade => {
      const date = new Date(trade.exit_date);
      const dayKey = date.toISOString().split('T')[0];

      if (!dayMap[dayKey]) {
        dayMap[dayKey] = { profitLoss: 0, count: 0 };
      }
      dayMap[dayKey].profitLoss += trade.profit_loss;
      dayMap[dayKey].count += 1;
    });

    const now = new Date();
    const startDate = new Date();
    startDate.setMonth(now.getMonth() - 3);

    const days: Array<{
      date: string;
      profitLoss: number;
      count: number;
      dayOfWeek: number;
      weekOfPeriod: number;
    }> = [];

    for (let d = new Date(startDate); d <= now; d.setDate(d.getDate() + 1)) {
      const dateKey = d.toISOString().split('T')[0];
      const dayOfWeek = d.getDay();
      const weeksSinceStart = Math.floor(
        (d.getTime() - startDate.getTime()) / (7 * 24 * 60 * 60 * 1000)
      );

      days.push({
        date: dateKey,
        profitLoss: dayMap[dateKey]?.profitLoss || 0,
        count: dayMap[dateKey]?.count || 0,
        dayOfWeek,
        weekOfPeriod: weeksSinceStart,
      });
    }

    return days;
  }, [trades]);

  const maxAbsPL = Math.max(...heatmapData.map(d => Math.abs(d.profitLoss)), 1);

  const getColor = (profitLoss: number, count: number) => {
    if (count === 0) return '#f3f4f6';

    const intensity = Math.min(Math.abs(profitLoss) / maxAbsPL, 1);

    if (profitLoss > 0) {
      const green = Math.floor(220 - intensity * 120);
      return `rgb(${green}, 255, ${green})`;
    } else {
      const red = Math.floor(220 - intensity * 120);
      return `rgb(255, ${red}, ${red})`;
    }
  };

  const weeks = Array.from(new Set(heatmapData.map(d => d.weekOfPeriod))).sort((a, b) => a - b);
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h3 className="text-lg font-semibold mb-4 text-gray-800">Trading Heatmap (Last 3 Months)</h3>

      <div className="overflow-x-auto">
        <div className="inline-block min-w-full">
          <div className="flex gap-1">
            <div className="flex flex-col gap-1 justify-start pt-6">
              {dayNames.map(day => (
                <div key={day} className="h-6 text-xs text-gray-600 flex items-center">
                  {day}
                </div>
              ))}
            </div>

            <div className="flex gap-1">
              {weeks.map(week => (
                <div key={week} className="flex flex-col gap-1">
                  <div className="h-4 text-xs text-gray-400 flex items-center justify-center">
                    {week % 4 === 0 ? `W${week}` : ''}
                  </div>
                  {[0, 1, 2, 3, 4, 5, 6].map(dayOfWeek => {
                    const dayData = heatmapData.find(
                      d => d.weekOfPeriod === week && d.dayOfWeek === dayOfWeek
                    );

                    return (
                      <div
                        key={`${week}-${dayOfWeek}`}
                        className="w-6 h-6 rounded-sm cursor-pointer hover:ring-2 hover:ring-gray-400 transition-all relative group"
                        style={{
                          backgroundColor: dayData
                            ? getColor(dayData.profitLoss, dayData.count)
                            : '#f3f4f6',
                        }}
                        title={
                          dayData
                            ? `${dayData.date}: ${formatCurrency(dayData.profitLoss)} (${dayData.count} trades)`
                            : ''
                        }
                      >
                        {dayData && dayData.count > 0 && (
                          <div className="absolute hidden group-hover:block bg-gray-800 text-white text-xs p-2 rounded shadow-lg z-10 bottom-full mb-1 left-1/2 transform -translate-x-1/2 whitespace-nowrap">
                            <div>{dayData.date}</div>
                            <div className={dayData.profitLoss >= 0 ? 'text-green-400' : 'text-red-400'}>
                              {formatCurrency(dayData.profitLoss)}
                            </div>
                            <div className="text-gray-300">{dayData.count} trades</div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4 flex items-center gap-2 text-xs text-gray-600">
            <span>Less</span>
            <div className="flex gap-1">
              {[0, 0.25, 0.5, 0.75, 1].map((intensity, i) => (
                <div
                  key={i}
                  className="w-4 h-4 rounded-sm"
                  style={{
                    backgroundColor: getColor(maxAbsPL * intensity, 1),
                  }}
                />
              ))}
            </div>
            <span>More</span>
          </div>
        </div>
      </div>
    </div>
  );
}
