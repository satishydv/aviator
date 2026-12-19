import React from 'react';

interface PlayerAvatarProps {
  index: number;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  ringClassName?: string;
}

const SIZE_CLASSES = {
  xs: 'w-5 h-5',
  sm: 'w-6 h-6',
  md: 'w-7 h-7',
  lg: 'w-9 h-9',
};

/**
 * Rich illustrated circular vector avatars giving the bets feed and summary stack
 * distinct high-contrast portraits with zero external image dependencies.
 */
export function PlayerAvatar({ index, size = 'md', ringClassName = '' }: PlayerAvatarProps) {
  const variant = Math.abs(index) % 12;
  const cls = `${SIZE_CLASSES[size]} rounded-full overflow-hidden shrink-0 inline-flex items-center justify-center ${ringClassName}`;

  const renderArtwork = () => {
    switch (variant) {
      case 0: // Blue sky airplane top view
        return (
          <svg viewBox="0 0 40 40" className="w-full h-full">
            <rect width="40" height="40" fill="#1e5fa8" />
            <circle cx="20" cy="20" r="20" fill="url(#av0)" />
            <defs>
              <linearGradient id="av0" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#38bdf8" />
                <stop offset="100%" stopColor="#1e3a8a" />
              </linearGradient>
            </defs>
            <path d="M18 6h4v12l13 7v4l-13-3v8l4 3v2l-6-1.5L14 39v-2l4-3v-8L5 29v-4l13-7V6z" fill="#f8fafc" />
          </svg>
        );
      case 1: // Gold 'A' balloon emblem on blue
        return (
          <svg viewBox="0 0 40 40" className="w-full h-full">
            <rect width="40" height="40" fill="#0284c7" />
            <circle cx="20" cy="20" r="18" fill="#0ea5e9" />
            <path d="M20 7L9 32h6l2.2-5.5h5.6L25 32h6L20 7zm-1.2 14.5L20 15l1.2 6.5h-2.4z" fill="#facc15" stroke="#b45309" strokeWidth="1.2" />
          </svg>
        );
      case 2: // Neon equalizer vertical bars
        return (
          <svg viewBox="0 0 40 40" className="w-full h-full">
            <rect width="40" height="40" fill="#09090b" />
            <rect x="4" y="14" width="3" height="22" rx="1.5" fill="#dc2626" />
            <rect x="9" y="8" width="3" height="28" rx="1.5" fill="#f97316" />
            <rect x="14" y="16" width="3" height="20" rx="1.5" fill="#facc15" />
            <rect x="19" y="6" width="3" height="30" rx="1.5" fill="#ef4444" />
            <rect x="24" y="12" width="3" height="24" rx="1.5" fill="#fb923c" />
            <rect x="29" y="9" width="3" height="27" rx="1.5" fill="#eab308" />
            <rect x="34" y="17" width="3" height="19" rx="1.5" fill="#dc2626" />
          </svg>
        );
      case 3: // Cartoon sunglasses character
        return (
          <svg viewBox="0 0 40 40" className="w-full h-full">
            <rect width="40" height="40" fill="#0891b2" />
            <circle cx="20" cy="24" r="13" fill="#fed7aa" />
            <path d="M11 16c1-6 17-6 18 0l2 3H9l2-3z" fill="#0f172a" />
            <rect x="11" y="16" width="8" height="5" rx="2" fill="#020617" />
            <rect x="21" y="16" width="8" height="5" rx="2" fill="#020617" />
            <path d="M14 27q6 4 12 0" stroke="#9a3412" strokeWidth="2.2" fill="none" strokeLinecap="round" />
          </svg>
        );
      case 4: // Red casino dice
        return (
          <svg viewBox="0 0 40 40" className="w-full h-full">
            <rect width="40" height="40" fill="#450a0a" />
            <rect x="7" y="7" width="26" height="26" rx="6" transform="rotate(-12 20 20)" fill="#dc2626" stroke="#fca5a5" strokeWidth="1" />
            <circle cx="14" cy="14" r="2.5" fill="#fef2f2" />
            <circle cx="25" cy="12" r="2.5" fill="#fef2f2" />
            <circle cx="20" cy="20" r="2.5" fill="#fef2f2" />
            <circle cx="15" cy="27" r="2.5" fill="#fef2f2" />
            <circle cx="26" cy="25" r="2.5" fill="#fef2f2" />
          </svg>
        );
      case 5: // Diagonal red fighter jet
        return (
          <svg viewBox="0 0 40 40" className="w-full h-full">
            <rect width="40" height="40" fill="#64748b" />
            <circle cx="20" cy="20" r="20" fill="#334155" />
            <path d="M8 30L32 10l-4 10-8 2-5 9-7-1z" fill="#e11d48" />
            <path d="M14 25L32 10l-12 6-6 9z" fill="#fb7185" />
            <path d="M6 34l9-9" stroke="#f8fafc" strokeWidth="2" opacity="0.6" strokeLinecap="round" />
          </svg>
        );
      case 6: // Turquoise retro sneaker
        return (
          <svg viewBox="0 0 40 40" className="w-full h-full">
            <rect width="40" height="40" fill="#18181b" />
            <path d="M6 26l6-12 6 6 14 2c2 0 3 2 3 4v3H6v-3z" fill="#14b8a6" />
            <rect x="6" y="27" width="29" height="4" rx="2" fill="#f8fafc" />
            <path d="M16 18l4 4M19 15l4 4" stroke="#f8fafc" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
        );
      case 7: // Golden pug/dog emblem
        return (
          <svg viewBox="0 0 40 40" className="w-full h-full">
            <rect width="40" height="40" fill="#ca8a04" />
            <circle cx="20" cy="21" r="13" fill="#fde68a" />
            <ellipse cx="10" cy="18" rx="4" ry="7" fill="#27272a" />
            <ellipse cx="30" cy="18" rx="4" ry="7" fill="#27272a" />
            <circle cx="20" cy="23" r="6" fill="#27272a" />
            <circle cx="15" cy="18" r="2" fill="#09090b" />
            <circle cx="25" cy="18" r="2" fill="#09090b" />
          </svg>
        );
      case 8: // Neon yellow & pink abstract mascot
        return (
          <svg viewBox="0 0 40 40" className="w-full h-full">
            <rect width="40" height="40" fill="#be185d" />
            <circle cx="20" cy="20" r="14" fill="#fde047" />
            <ellipse cx="15" cy="17" rx="2.5" ry="3.5" fill="#1e1b4b" />
            <ellipse cx="25" cy="17" rx="2.5" ry="3.5" fill="#1e1b4b" />
            <path d="M14 25c3 4 9 4 12 0" stroke="#e11d48" strokeWidth="2.8" fill="none" strokeLinecap="round" />
          </svg>
        );
      case 9: // Dark armored hood silhouette
        return (
          <svg viewBox="0 0 40 40" className="w-full h-full">
            <rect width="40" height="40" fill="#27272a" />
            <path d="M8 38c2-12 6-26 12-26s10 14 12 26H8z" fill="#09090b" />
            <path d="M20 12c-5 0-8 7-8 14l8 5 8-5c0-7-3-14-8-14z" fill="#3f3f46" />
            <path d="M15 21h4M21 21h4" stroke="#f8fafc" strokeWidth="2" strokeLinecap="round" />
          </svg>
        );
      case 10: // Violet cyber portrait
        return (
          <svg viewBox="0 0 40 40" className="w-full h-full">
            <rect width="40" height="40" fill="#4c1d95" />
            <circle cx="20" cy="18" r="10" fill="#f5d0fe" />
            <path d="M9 17c0-7 22-7 22 0v14H27V18c-4 2-10 2-14 0v13H9V17z" fill="#a21caf" />
            <circle cx="16.5" cy="18" r="1.5" fill="#3b0764" />
            <circle cx="23.5" cy="18" r="1.5" fill="#3b0764" />
          </svg>
        );
      default: // Warm golden amber tiger/warrior
        return (
          <svg viewBox="0 0 40 40" className="w-full h-full">
            <rect width="40" height="40" fill="#78350f" />
            <circle cx="20" cy="20" r="15" fill="#d97706" />
            <path d="M12 10l5 6-6 3M28 10l-5 6 6 3" stroke="#451a03" strokeWidth="2.5" strokeLinecap="round" />
            <circle cx="15" cy="19" r="2.2" fill="#fef3c7" />
            <circle cx="25" cy="19" r="2.2" fill="#fef3c7" />
            <path d="M16 27q4 3 8 0" stroke="#451a03" strokeWidth="2.4" fill="none" strokeLinecap="round" />
          </svg>
        );
    }
  };

  return <span className={cls}>{renderArtwork()}</span>;
}

export function hashUsernameToAvatarIndex(name: string): number {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = (hash * 31 + name.charCodeAt(i)) | 0;
  }
  return Math.abs(hash) % 12;
}
