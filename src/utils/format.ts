export function getMultiplierTier(multiplier: number): 'low' | 'mid' | 'high' {
  if (multiplier < 2) return 'low';
  if (multiplier < 10) return 'mid';
  return 'high';
}

export function getMultiplierColor(multiplier: number): string {
  const tier = getMultiplierTier(multiplier);
  if (tier === 'low') return '#34b4ff';
  if (tier === 'mid') return '#913ef8';
  return '#c017b4';
}

export function getMultiplierBgStyle(multiplier: number): {
  color: string;
  backgroundColor: string;
  borderColor: string;
} {
  const tier = getMultiplierTier(multiplier);
  if (tier === 'low') {
    return {
      color: '#34b4ff',
      backgroundColor: 'rgba(52, 180, 255, 0.1)',
      borderColor: 'rgba(52, 180, 255, 0.25)',
    };
  }
  if (tier === 'mid') {
    return {
      color: '#a865ff',
      backgroundColor: 'rgba(145, 62, 248, 0.12)',
      borderColor: 'rgba(145, 62, 248, 0.3)',
    };
  }
  return {
    color: '#e04fd4',
    backgroundColor: 'rgba(192, 23, 180, 0.14)',
    borderColor: 'rgba(192, 23, 180, 0.35)',
  };
}

export function formatMoney(value: number, decimals = 2): string {
  return value.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

export function formatMultiplier(value: number): string {
  return `${value.toFixed(2)}x`;
}

export function formatTimeShort(date = new Date()): string {
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

export const AVATAR_COLORS = [
  '#e50539',
  '#3b82f6',
  '#10b981',
  '#f59e0b',
  '#8b5cf6',
  '#ec4899',
  '#06b6d4',
  '#84cc16',
  '#f97316',
  '#6366f1',
  '#14b8a6',
  '#d946ef',
];

const FIRST_CHARS = 'abcdefghjklmnprstuvwxyz';
const LAST_CHARS = '0123456789abcdefghkmnpqrst';

export function randomMaskedUsername(): string {
  const first = FIRST_CHARS[Math.floor(Math.random() * FIRST_CHARS.length)];
  const last = LAST_CHARS[Math.floor(Math.random() * LAST_CHARS.length)];
  return `${first}***${last}`;
}

export function randomAvatarColor(): string {
  return AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)];
}

export function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

/**
 * Computes realistic Aviator exponential multiplier curve from elapsed flight time in seconds.
 * Starts at 1.00x at t=0, climbs smoothly and accelerates exponentially.
 */
export function multiplierAtTime(elapsedSeconds: number): number {
  if (elapsedSeconds <= 0) return 1.0;
  // Matches classic Aviator pacing: ~6s to reach 2.00x, ~13s for 5.00x, ~19s for 10.00x
  const value = Math.exp(0.115 * elapsedSeconds + 0.006 * Math.pow(elapsedSeconds, 1.45));
  return Math.max(1.0, Math.floor(value * 100) / 100);
}
