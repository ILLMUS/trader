export type Database = {
  public: {
    Tables: {
      trades: {
        Row: {
          id: string;
          user_id: string | null;
          instrument: string;
          trade_direction: string;
          entry_price: number;
          exit_price: number;
          lot_size: number;
          profit_loss: number;
          entry_date: string;
          exit_date: string;
          notes: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id?: string | null;
          instrument: string;
          trade_direction: string;
          entry_price: number;
          exit_price: number;
          lot_size: number;
          profit_loss: number;
          entry_date: string;
          exit_date: string;
          notes?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string | null;
          instrument?: string;
          trade_direction?: string;
          entry_price?: number;
          exit_price?: number;
          lot_size?: number;
          profit_loss?: number;
          entry_date?: string;
          exit_date?: string;
          notes?: string | null;
          created_at?: string;
        };
      };
    };
  };
};

export type Trade = Database['public']['Tables']['trades']['Row'];
