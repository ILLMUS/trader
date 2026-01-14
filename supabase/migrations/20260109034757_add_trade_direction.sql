/*
  # Add Trade Direction Column

  1. Changes
    - Add `trade_direction` column to trades table
    - Values: 'BUY' or 'SELL'
    - Default: 'BUY'
    - This field indicates whether the position was long (BUY) or short (SELL)

  2. Logic
    - BUY: profit if exit_price > entry_price
    - SELL: profit if exit_price < entry_price
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'trades' AND column_name = 'trade_direction'
  ) THEN
    ALTER TABLE trades ADD COLUMN trade_direction text NOT NULL DEFAULT 'BUY' CHECK (trade_direction IN ('BUY', 'SELL'));
  END IF;
END $$;
