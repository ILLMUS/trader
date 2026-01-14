export type Instrument = 'US100' | 'US500' | 'BTC/USD' | 'GOLD';
export type TradeDirection = 'BUY' | 'SELL';

const INSTRUMENT_MULTIPLIERS: Record<Instrument, number> = {
  'US100': 10,
  'US500': 50,
  'BTC/USD': 1,
  'GOLD': 100,
};

export function calculateProfitLoss(
  instrument: Instrument,
  entryPrice: number,
  exitPrice: number,
  lotSize: number,
  tradeDirection: TradeDirection = 'BUY'
): number {
  let pointsGained = exitPrice - entryPrice;

  if (tradeDirection === 'SELL') {
    pointsGained = entryPrice - exitPrice;
  }

  const multiplier = INSTRUMENT_MULTIPLIERS[instrument];
  const profitLoss = pointsGained * lotSize * multiplier;
  return Math.round(profitLoss * 100) / 100;
}

export function getInstrumentColor(instrument: Instrument): string {
  const colors: Record<Instrument, string> = {
    'US100': '#3b82f6',
    'US500': '#8b5cf6',
    'BTC/USD': '#f59e0b',
    'GOLD': '#eab308',
  };
  return colors[instrument];
}

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

export function formatPrice(value: number, instrument: Instrument): string {
  const decimals = instrument === 'BTC/USD' ? 2 : 2;
  return value.toFixed(decimals);
}
