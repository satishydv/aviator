export type GamePhase = 'WAITING' | 'FLYING' | 'CRASHED';

export interface BetSlotState {
  id: 1 | 2;
  mode: 'bet' | 'auto';
  amount: number;
  status: 'idle' | 'queued' | 'active' | 'cashed_out';
  placedAmount: number;
  cashoutMultiplier: number | null;
  winAmount: number | null;
  autoPlay: boolean;
  autoCashoutEnabled: boolean;
  autoCashoutValue: number;
}

export interface PlayerBetRow {
  id: string;
  username: string;
  avatarColor: string;
  avatarInitial: string;
  amount: number;
  targetMultiplier: number; // simulated cashout target (null/huge if riding to crash)
  cashedOut: boolean;
  cashoutMultiplier: number | null;
  winAmount: number | null;
  isUser?: boolean;
  slotId?: 1 | 2;
}

export interface RoundHistoryItem {
  id: string;
  roundNumber: number;
  multiplier: number;
  timestamp: number;
  serverSeed: string;
  serverSeedHash: string;
  clientSeed: string;
  nonce: number;
}

export interface TopWinRecord {
  id: string;
  username: string;
  avatarColor: string;
  avatarInitial: string;
  betAmount: number;
  cashoutMultiplier: number;
  winAmount: number;
  roundMultiplier: number;
  dateLabel: string;
  period: 'day' | 'month' | 'year';
}

export interface ChatWinShare {
  cashedOut: number;
  winAmount: number;
  roundMultiplier: number;
  betAmount: number;
}

export interface ChatMessage {
  id: string;
  username: string;
  avatarColor: string;
  avatarInitial: string;
  text: string;
  timestamp: string;
  likes: number;
  likedByMe?: boolean;
  isUser?: boolean;
  winShare?: ChatWinShare;
}

export interface WinToast {
  id: string;
  multiplier: number;
  winAmount: number;
  betAmount: number;
  roundMultiplier: number;
  shared?: boolean;
}

export interface GameSettings {
  soundEnabled: boolean;
  engineHumEnabled: boolean;
  animationsEnabled: boolean;
  playerName: string;
}

export interface LiveFlightSnapshot {
  phase: GamePhase;
  multiplier: number;
  elapsedMs: number;
  waitingProgress: number; // 1 -> 0
  crashMultiplier: number;
  totalBetsCount: number;
  cashedOutCount: number;
  totalWinAmount: number;
}
