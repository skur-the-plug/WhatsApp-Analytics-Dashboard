export interface Message {
  timestamp: string;
  group_name: string;
  sender_jid: string;
  message: string;
}

export interface DailyStats {
  date: string;
  count: number;
}

export interface SenderStats {
  sender: string;
  count: number;
}

export interface Stats {
  total: number;
  daily: DailyStats[];
  topSenders: SenderStats[];
}

export interface Operations {
  [key: string]: number;
}