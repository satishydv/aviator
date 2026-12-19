import { useState, useRef, useEffect } from 'react';
import {
  HelpCircle,
  Volume2,
  VolumeX,
  MessageSquare,
  Menu,
  ShieldCheck,
  RotateCcw,
  Sparkles,
  Music,
  Wallet,
} from 'lucide-react';
import { formatMoney } from '../utils/format';
import type { GameSettings } from '../types/game';

interface HeaderProps {
  balance: number;
  chatOpen: boolean;
  onToggleChat: () => void;
  settings: GameSettings;
  onUpdateSettings: (patch: Partial<GameSettings>) => void;
  onOpenHowToPlay: () => void;
  onOpenProvablyFair: () => void;
  onResetBalance: () => void;
  onTopUpBalance: () => void;
}

export function Header({
  balance,
  chatOpen,
  onToggleChat,
  settings,
  onUpdateSettings,
  onOpenHowToPlay,
  onOpenProvablyFair,
  onResetBalance,
  onTopUpBalance,
}: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const handleClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [menuOpen]);

  return (
    <header className="h-11 shrink-0 bg-[#1b1c1d] border-b border-[#0e0e0e] px-3 sm:px-4 flex items-center justify-between gap-4 z-30">
      {/* Left: Iconic bold italic crimson Aviator wordmark */}
      <div className="flex items-center gap-3 shrink-0">
        <a
          href="#top"
          onClick={(e) => e.preventDefault()}
          className="flex items-center shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e50539] rounded"
          aria-label="Aviator"
        >
          <svg
            viewBox="0 0 116 30"
            className="h-6 sm:h-[26px] w-auto"
            fill="none"
            aria-hidden="true"
          >
            <text
              x="2"
              y="23"
              fill="#e50539"
              fontFamily="'Gothic A1', Georgia, serif"
              fontWeight="800"
              fontStyle="italic"
              fontSize="26"
              letterSpacing="-1.2"
            >
              Aviator
            </text>
          </svg>
        </a>

        <button
          type="button"
          onClick={onOpenHowToPlay}
          title="How to play?"
          aria-label="How to play?"
          className="hidden md:inline-flex items-center justify-center w-6 h-6 rounded-full bg-[#242528] hover:bg-[#323439] text-[#e69308] transition-colors cursor-pointer shrink-0"
        >
          <HelpCircle className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Right: Green balance + compact controls matching reference screenshot */}
      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
        <div className="flex items-center gap-1 pr-1.5 sm:pr-2">
          <span className="font-display text-sm sm:text-[15px] font-bold text-[#28a909] tabular-nums whitespace-nowrap">
            {formatMoney(balance)}
          </span>
          <span className="text-[11px] font-medium text-zinc-400 uppercase">INR</span>
        </div>

        <button
          type="button"
          onClick={() => onUpdateSettings({ soundEnabled: !settings.soundEnabled })}
          title={settings.soundEnabled ? 'Mute sound' : 'Enable sound'}
          aria-label={settings.soundEnabled ? 'Mute sound' : 'Enable sound'}
          className="w-7 h-7 rounded-full hover:bg-[#2a2b2f] flex items-center justify-center text-zinc-400 hover:text-white transition-colors cursor-pointer"
        >
          {settings.soundEnabled ? (
            <Volume2 className="w-3.5 h-3.5" />
          ) : (
            <VolumeX className="w-3.5 h-3.5 text-zinc-500" />
          )}
        </button>

        {/* Menu Dropdown */}
        <div ref={menuRef} className="relative">
          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            title="Game menu"
            aria-label="Game menu"
            className={`w-7 h-7 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
              menuOpen
                ? 'bg-[#2c2d30] text-white'
                : 'hover:bg-[#2a2b2f] text-zinc-400 hover:text-white'
            }`}
          >
            <Menu className="w-4 h-4" />
          </button>

          {menuOpen && (
            <div className="animate-modal-pop absolute right-0 top-10 w-64 rounded-xl bg-[#1b1c1d] border border-[#2c2d30] shadow-2xl shadow-black/70 overflow-hidden z-50">
              <div className="px-3.5 py-2.5 border-b border-[#262728] flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-[#e50539] flex items-center justify-center text-xs font-bold text-white shrink-0">
                  {settings.playerName.slice(0, 1).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-white truncate">
                    {settings.playerName}
                  </div>
                  <div className="text-[11px] text-zinc-400">Demo Wallet Mode</div>
                </div>
              </div>

              <div className="p-1.5 flex flex-col gap-0.5 text-sm">
                <button
                  type="button"
                  onClick={() => onUpdateSettings({ soundEnabled: !settings.soundEnabled })}
                  className="w-full px-3 py-2 rounded-lg hover:bg-[#262728] flex items-center justify-between text-zinc-200 cursor-pointer transition-colors"
                >
                  <span className="flex items-center gap-2.5">
                    {settings.soundEnabled ? (
                      <Volume2 className="w-4 h-4 text-zinc-400" />
                    ) : (
                      <VolumeX className="w-4 h-4 text-zinc-500" />
                    )}
                    <span>Sound Effects</span>
                  </span>
                  <span
                    className={`w-8 h-4.5 rounded-full relative transition-colors ${
                      settings.soundEnabled ? 'bg-[#28a909]' : 'bg-[#36383d]'
                    }`}
                  >
                    <span
                      className={`absolute top-0.5 w-3.5 h-3.5 rounded-full bg-white transition-transform ${
                        settings.soundEnabled ? 'left-4' : 'left-0.5'
                      }`}
                    />
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    onUpdateSettings({ engineHumEnabled: !settings.engineHumEnabled })
                  }
                  className="w-full px-3 py-2 rounded-lg hover:bg-[#262728] flex items-center justify-between text-zinc-200 cursor-pointer transition-colors"
                >
                  <span className="flex items-center gap-2.5">
                    <Music className="w-4 h-4 text-zinc-400" />
                    <span>Engine Sound</span>
                  </span>
                  <span
                    className={`w-8 h-4.5 rounded-full relative transition-colors ${
                      settings.engineHumEnabled ? 'bg-[#28a909]' : 'bg-[#36383d]'
                    }`}
                  >
                    <span
                      className={`absolute top-0.5 w-3.5 h-3.5 rounded-full bg-white transition-transform ${
                        settings.engineHumEnabled ? 'left-4' : 'left-0.5'
                      }`}
                    />
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    onUpdateSettings({ animationsEnabled: !settings.animationsEnabled })
                  }
                  className="w-full px-3 py-2 rounded-lg hover:bg-[#262728] flex items-center justify-between text-zinc-200 cursor-pointer transition-colors"
                >
                  <span className="flex items-center gap-2.5">
                    <Sparkles className="w-4 h-4 text-zinc-400" />
                    <span>Full Animations</span>
                  </span>
                  <span
                    className={`w-8 h-4.5 rounded-full relative transition-colors ${
                      settings.animationsEnabled ? 'bg-[#28a909]' : 'bg-[#36383d]'
                    }`}
                  >
                    <span
                      className={`absolute top-0.5 w-3.5 h-3.5 rounded-full bg-white transition-transform ${
                        settings.animationsEnabled ? 'left-4' : 'left-0.5'
                      }`}
                    />
                  </span>
                </button>

                <div className="my-1 border-t border-[#262728]" />

                <button
                  type="button"
                  onClick={() => {
                    onTopUpBalance();
                    setMenuOpen(false);
                  }}
                  className="w-full px-3 py-2 rounded-lg hover:bg-[#262728] flex items-center gap-2.5 text-[#52d12d] cursor-pointer transition-colors"
                >
                  <Wallet className="w-4 h-4" />
                  <span>Add +5,000 INR</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onResetBalance();
                    setMenuOpen(false);
                  }}
                  className="w-full px-3 py-2 rounded-lg hover:bg-[#262728] flex items-center gap-2.5 text-zinc-300 cursor-pointer transition-colors"
                >
                  <RotateCcw className="w-4 h-4 text-zinc-400" />
                  <span>Reset Demo Balance</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onOpenProvablyFair();
                    setMenuOpen(false);
                  }}
                  className="w-full px-3 py-2 rounded-lg hover:bg-[#262728] flex items-center gap-2.5 text-zinc-300 cursor-pointer transition-colors"
                >
                  <ShieldCheck className="w-4 h-4 text-[#28a909]" />
                  <span>Provably Fair Settings</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onOpenHowToPlay();
                    setMenuOpen(false);
                  }}
                  className="sm:hidden w-full px-3 py-2 rounded-lg hover:bg-[#262728] flex items-center gap-2.5 text-amber-400 cursor-pointer transition-colors"
                >
                  <HelpCircle className="w-4 h-4" />
                  <span>How to play?</span>
                </button>
              </div>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={onToggleChat}
          title={chatOpen ? 'Close live chat' : 'Open live chat'}
          aria-label={chatOpen ? 'Close live chat' : 'Open live chat'}
          className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
            chatOpen
              ? 'bg-[#2c2d30] text-white'
              : 'hover:bg-[#2a2b2f] text-zinc-300 hover:text-white'
          }`}
        >
          <MessageSquare className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
}
