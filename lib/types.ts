// Type definitions for the Sperm Race Game

export interface Participant {
  id: string;
  wallet_address: string;
  token_balance: number;
  total_races_entered: number;
  total_wins: number;
  created_at: string;
  updated_at: string;
}

export interface Race {
  id: string;
  race_number: number;
  scheduled_time: string;
  start_time?: string;
  end_time?: string;
  status: 'scheduled' | 'in_progress' | 'completed' | 'cancelled';
  winner_wallet_address?: string;
  total_participants: number;
  race_duration_seconds?: number;
  created_at: string;
}

export interface RaceParticipant {
  id: string;
  race_id: string;
  participant_id: string;
  wallet_address: string;
  position?: number;
  finish_time?: number;
  sperm_color: string;
  lane_number: number;
  created_at: string;
}

export interface RaceEvent {
  id: string;
  race_id: string;
  participant_id: string;
  event_time: number;
  position_x: number;
  position_y: number;
  speed: number;
  created_at: string;
}

export interface LeaderboardEntry {
  wallet_address: string;
  total_races_entered: number;
  total_wins: number;
  win_percentage: number;
  created_at: string;
}

export interface SpermRacer {
  id: string;
  walletAddress: string;
  x: number;
  y: number;
  speed: number;
  color: string;
  lane: number;
  progress: number; // 0 to 100
  finished: boolean;
  finishTime?: number;
}

export interface RaceState {
  raceId: string;
  status: 'waiting' | 'countdown' | 'racing' | 'finished';
  racers: SpermRacer[];
  startTime?: number;
  currentTime: number;
  winner?: string;
  countdown?: number;
}

