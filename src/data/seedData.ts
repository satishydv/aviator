import type { ChatMessage, PlayerBetRow, TopWinRecord } from '../types/game';
import { AVATAR_COLORS, randomMaskedUsername } from '../utils/format';

export const CHAT_PHRASES_IDLE = [
  'Good luck everyone!',
  'Let’s fly past 10x this round',
  'Waiting for a big pink one',
  'Auto cashout 2.00x gang',
  'Anyone doubling up?',
  'Nice streak today!',
  'Hold strong boys',
  'Easy 1.50x scalp',
];

export const CHAT_PHRASES_LOW_CRASH = [
  'Ouch 1x again!',
  'Good thing I cashed early',
  'That was fast lol',
  'Watch next round pump',
  'Brutal fly away',
  'Close call!',
];

export const CHAT_PHRASES_BIG_WIN = [
  'Wow!!',
  'What a flight!',
  'Good job!!',
  'Missed that moonshot',
  'Huge green round!',
  'To the moon!',
  'Incredible run!',
  'Nice cashout everyone!',
];

export function createInitialChatMessages(): ChatMessage[] {
  return [
    {
      id: 'c-init-1',
      username: 'b***2',
      avatarColor: '#0284c7',
      avatarInitial: 'B',
      text: 'Cool! 😎',
      timestamp: '08:52:23',
      likes: 0,
      winShare: {
        cashedOut: 62.38,
        winAmount: 623.8,
        roundMultiplier: 75.97,
        betAmount: 10.0,
      },
    },
    {
      id: 'c-init-2',
      username: 'c***7',
      avatarColor: '#f59e0b',
      avatarInitial: 'C',
      text: 'Wow! 😲',
      timestamp: '09:12:30',
      likes: 1,
      winShare: {
        cashedOut: 58.86,
        winAmount: 588.6,
        roundMultiplier: 85.53,
        betAmount: 10.0,
      },
    },
    {
      id: 'c-init-3',
      username: '9***a',
      avatarColor: '#b91c1c',
      avatarInitial: '9',
      text: 'Hello',
      timestamp: '09:15:29',
      likes: 0,
    },
  ];
}

export function createInitialTopWins(): TopWinRecord[] {
  return [
    {
      id: 'top-d1',
      username: 'r***4',
      avatarColor: '#e50539',
      avatarInitial: 'R',
      betAmount: 2500,
      cashoutMultiplier: 18.42,
      winAmount: 46050,
      roundMultiplier: 24.1,
      dateLabel: 'Today',
      period: 'day',
    },
    {
      id: 'top-d2',
      username: 'a***9',
      avatarColor: '#8b5cf6',
      avatarInitial: 'A',
      betAmount: 1000,
      cashoutMultiplier: 32.5,
      winAmount: 32500,
      roundMultiplier: 41.2,
      dateLabel: 'Today',
      period: 'day',
    },
    {
      id: 'top-d3',
      username: 'v***2',
      avatarColor: '#3b82f6',
      avatarInitial: 'V',
      betAmount: 4000,
      cashoutMultiplier: 5.8,
      winAmount: 23200,
      roundMultiplier: 7.45,
      dateLabel: 'Today',
      period: 'day',
    },
    {
      id: 'top-d4',
      username: 's***7',
      avatarColor: '#10b981',
      avatarInitial: 'S',
      betAmount: 500,
      cashoutMultiplier: 42.18,
      winAmount: 21090,
      roundMultiplier: 63.0,
      dateLabel: 'Today',
      period: 'day',
    },
    {
      id: 'top-m1',
      username: 'd***1',
      avatarColor: '#f59e0b',
      avatarInitial: 'D',
      betAmount: 5000,
      cashoutMultiplier: 48.2,
      winAmount: 241000,
      roundMultiplier: 61.5,
      dateLabel: 'This month',
      period: 'month',
    },
    {
      id: 'top-m2',
      username: 'm***8',
      avatarColor: '#ec4899',
      avatarInitial: 'M',
      betAmount: 2000,
      cashoutMultiplier: 89.4,
      winAmount: 178800,
      roundMultiplier: 112.4,
      dateLabel: 'This month',
      period: 'month',
    },
    {
      id: 'top-m3',
      username: 'k***3',
      avatarColor: '#06b6d4',
      avatarInitial: 'K',
      betAmount: 1500,
      cashoutMultiplier: 72.1,
      winAmount: 108150,
      roundMultiplier: 95.3,
      dateLabel: 'This month',
      period: 'month',
    },
    {
      id: 'top-y1',
      username: 'p***6',
      avatarColor: '#6366f1',
      avatarInitial: 'P',
      betAmount: 10000,
      cashoutMultiplier: 115.6,
      winAmount: 1156000,
      roundMultiplier: 148.9,
      dateLabel: '2026',
      period: 'year',
    },
    {
      id: 'top-y2',
      username: 'n***5',
      avatarColor: '#14b8a6',
      avatarInitial: 'N',
      betAmount: 4500,
      cashoutMultiplier: 194.2,
      winAmount: 873900,
      roundMultiplier: 221.0,
      dateLabel: '2026',
      period: 'year',
    },
  ];
}

const STAKE_POOL = [
  10, 20, 50, 100, 100, 200, 250, 500, 500, 750, 1000, 1200, 1500, 2000, 2500, 3200, 4000,
];

export function generateCrowdBets(count = 34, seedTag = 'r'): PlayerBetRow[] {
  const rows: PlayerBetRow[] = [];
  for (let i = 0; i < count; i++) {
    const username = randomMaskedUsername();
    const amount = STAKE_POOL[Math.floor(Math.random() * STAKE_POOL.length)];
    // Realistic distribution of player cashout targets
    const roll = Math.random();
    let targetMultiplier: number;
    if (roll < 0.35) {
      targetMultiplier = 1.1 + Math.random() * 0.7;
    } else if (roll < 0.72) {
      targetMultiplier = 1.8 + Math.random() * 2.2;
    } else if (roll < 0.9) {
      targetMultiplier = 4.0 + Math.random() * 6.0;
    } else {
      targetMultiplier = 10.0 + Math.random() * 28.0;
    }

    rows.push({
      id: `${seedTag}-bot-${i}-${Math.random().toString(36).slice(2, 6)}`,
      username,
      avatarColor: AVATAR_COLORS[i % AVATAR_COLORS.length],
      avatarInitial: username[0].toUpperCase(),
      amount,
      targetMultiplier: Math.floor(targetMultiplier * 100) / 100,
      cashedOut: false,
      cashoutMultiplier: null,
      winAmount: null,
    });
  }
  return rows;
}
