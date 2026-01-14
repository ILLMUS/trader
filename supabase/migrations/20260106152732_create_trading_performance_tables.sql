/*
  # Create Trading Performance Tables

  1. New Tables
    - `trades`
      - `id` (uuid, primary key)
      - `user_id` (uuid, references auth.users)
      - `instrument` (text) - US100, US500, BTC/USD, or GOLD
      - `entry_price` (numeric) - Entry price of the trade
      - `exit_price` (numeric) - Exit price of the trade
      - `lot_size` (numeric) - Position size (e.g., 0.10)
      - `profit_loss` (numeric) - Calculated profit or loss in USD
      - `entry_date` (timestamptz) - When the trade was entered
      - `exit_date` (timestamptz) - When the trade was closed
      - `notes` (text) - Optional trade notes
      - `created_at` (timestamptz)
      
  2. Security
    - Enable RLS on `trades` table
    - Add policies for authenticated users to manage their own trades
    
  3. Calculation Logic
    - US100: $10 per point per 1.0 lot
    - US500: $50 per point per 1.0 lot
    - BTC/USD: $1 per point per 1.0 lot
    - GOLD: $100 per point per 1.0 lot
*/

CREATE TABLE IF NOT EXISTS trades (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  instrument text NOT NULL CHECK (instrument IN ('US100', 'US500', 'BTC/USD', 'GOLD')),
  entry_price numeric NOT NULL,
  exit_price numeric NOT NULL,
  lot_size numeric NOT NULL,
  profit_loss numeric NOT NULL,
  entry_date timestamptz NOT NULL,
  exit_date timestamptz NOT NULL,
  notes text DEFAULT '',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE trades ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own trades"
  ON trades FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own trades"
  ON trades FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own trades"
  ON trades FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own trades"
  ON trades FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_trades_user_id ON trades(user_id);
CREATE INDEX IF NOT EXISTS idx_trades_exit_date ON trades(exit_date);
CREATE INDEX IF NOT EXISTS idx_trades_instrument ON trades(instrument);