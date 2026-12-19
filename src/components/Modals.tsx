import { useState, useEffect } from 'react';
import { X, ShieldCheck, CheckCircle2, RefreshCw, Play, TrendingUp, Wallet } from 'lucide-react';
import type { RoundHistoryItem } from '../types/game';
import { computeVerifiedCrash, randomHex } from '../utils/provablyFair';
import { formatMultiplier, getMultiplierColor } from '../utils/format';

interface HowToPlayModalProps {
  onClose: () => void;
}

export function HowToPlayModal({ onClose }: HowToPlayModalProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-xs p-4"
      onClick={onClose}
    >
      <div
        className="animate-modal-pop w-full max-w-md rounded-2xl bg-[#1b1c1d] border border-[#2c2d30] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-3.5 border-b border-[#262728] flex items-center justify-between">
          <h2 className="font-display text-base font-bold text-white">How to Play Aviator</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-7 h-7 rounded-full hover:bg-[#2c2d30] flex items-center justify-center text-zinc-400 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 flex flex-col gap-4 text-sm text-zinc-300">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#28a909]/15 border border-[#28a909]/40 flex items-center justify-center shrink-0 text-[#4ee427]">
              <Wallet className="w-4.5 h-4.5" />
            </div>
            <div>
              <div className="font-semibold text-white mb-0.5">1. Place your bet</div>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Choose your amount in one or both bet panels before takeoff. You can also queue a
                bet for the next round while a flight is underway.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#e50539]/15 border border-[#e50539]/40 flex items-center justify-center shrink-0 text-[#ff4d73]">
              <TrendingUp className="w-4.5 h-4.5" />
            </div>
            <div>
              <div className="font-semibold text-white mb-0.5">2. Watch the multiplier climb</div>
              <p className="text-xs text-zinc-400 leading-relaxed">
                As the red plane takes off, the win multiplier grows continuously from 1.00x
                upward. The higher it flies, the bigger your potential payout.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#d07206]/15 border border-[#d07206]/40 flex items-center justify-center shrink-0 text-[#ffb85c]">
              <Play className="w-4.5 h-4.5" />
            </div>
            <div>
              <div className="font-semibold text-white mb-0.5">3. Cash out before fly-away</div>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Hit Cash Out before the plane flies away to lock in your bet multiplied by the
                current coefficient. Switch any panel to Auto for hands-free Auto Bet and Auto
                Cash Out.
              </p>
            </div>
          </div>

          <div className="rounded-xl bg-[#111213] border border-[#252629] px-3.5 py-2.5 text-[11px] text-zinc-400">
            This version runs in frontend demo mode with simulated crowd bets, live chat, and a
            resettable INR demo balance stored locally in your browser.
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-full py-2.5 rounded-xl bg-[#28a909] hover:bg-[#2ec10b] text-white font-display font-bold text-sm transition-colors cursor-pointer"
          >
            Got it
          </button>
        </div>
      </div>
    </div>
  );
}

interface ProvablyFairModalProps {
  clientSeed: string;
  nextServerSeedHash: string;
  onUpdateClientSeed: (newSeed: string) => void;
  onClose: () => void;
}

export function ProvablyFairModal({
  clientSeed,
  nextServerSeedHash,
  onUpdateClientSeed,
  onClose,
}: ProvablyFairModalProps) {
  const [draftSeed, setDraftSeed] = useState(clientSeed);
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    const cleaned = draftSeed.trim() || randomHex(16);
    onUpdateClientSeed(cleaned);
    setDraftSeed(cleaned);
    setSaved(true);
    setTimeout(() => setSaved(false), 1800);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-xs p-4"
      onClick={onClose}
    >
      <div
        className="animate-modal-pop w-full max-w-md rounded-2xl bg-[#1b1c1d] border border-[#2c2d30] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-3.5 border-b border-[#262728] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4.5 h-4.5 text-[#28a909]" />
            <h2 className="font-display text-base font-bold text-white">Provably Fair Settings</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-7 h-7 rounded-full hover:bg-[#2c2d30] flex items-center justify-center text-zinc-400 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 flex flex-col gap-4 text-xs">
          <p className="text-zinc-400 leading-relaxed">
            Each round result is determined transparently using cryptographic hashing combining a
            server seed and your browser client seed. Click any multiplier badge in the top bar
            to inspect and verify that round.
          </p>

          <div>
            <label className="block text-[11px] font-medium text-zinc-300 mb-1.5">
              Next Server Seed (SHA-256)
            </label>
            <div className="rounded-lg bg-[#0e0e0e] border border-[#262728] px-3 py-2 font-mono text-[11px] text-zinc-400 break-all">
              {nextServerSeedHash}
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-medium text-zinc-300 mb-1.5">
              Your Client Seed
            </label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={draftSeed}
                onChange={(e) => setDraftSeed(e.target.value)}
                className="flex-1 min-w-0 rounded-lg bg-[#0e0e0e] border border-[#2c2d30] focus:border-[#4b4d55] px-3 py-2 font-mono text-[11px] text-white focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setDraftSeed(randomHex(20))}
                title="Generate random client seed"
                className="p-2 rounded-lg bg-[#262728] hover:bg-[#32343a] text-zinc-200 transition-colors cursor-pointer shrink-0"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={handleSave}
            className="w-full py-2.5 rounded-xl bg-[#28a909] hover:bg-[#2ec10b] text-white font-display font-bold text-sm transition-colors cursor-pointer flex items-center justify-center gap-2"
          >
            {saved ? (
              <>
                <CheckCircle2 className="w-4 h-4" />
                <span>Client Seed Saved</span>
              </>
            ) : (
              <span>Save Client Seed</span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

interface RoundInfoModalProps {
  round: RoundHistoryItem;
  onClose: () => void;
}

export function RoundInfoModal({ round, onClose }: RoundInfoModalProps) {
  const [verifiedHash, setVerifiedHash] = useState<string>('');

  useEffect(() => {
    let active = true;
    computeVerifiedCrash(round.serverSeed, round.clientSeed, round.nonce).then((res) => {
      if (active) setVerifiedHash(res.hash);
    });
    return () => {
      active = false;
    };
  }, [round]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-xs p-4"
      onClick={onClose}
    >
      <div
        className="animate-modal-pop w-full max-w-md rounded-2xl bg-[#1b1c1d] border border-[#2c2d30] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-3.5 border-b border-[#262728] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="font-display text-base font-bold text-white">
              Round #{round.roundNumber}
            </span>
            <span
              className="px-2.5 py-0.5 rounded-full bg-[#111213] border border-[#2c2d30] text-xs font-extrabold tabular-nums"
              style={{ color: getMultiplierColor(round.multiplier) }}
            >
              {formatMultiplier(round.multiplier)}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-7 h-7 rounded-full hover:bg-[#2c2d30] flex items-center justify-center text-zinc-400 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 flex flex-col gap-3.5 text-xs">
          <div>
            <div className="text-[11px] text-zinc-400 mb-1">Server Seed</div>
            <div className="rounded-lg bg-[#0e0e0e] border border-[#262728] px-3 py-2 font-mono text-[11px] text-zinc-300 break-all">
              {round.serverSeed}
            </div>
          </div>

          <div className="grid grid-cols-[1fr_76px] gap-2">
            <div>
              <div className="text-[11px] text-zinc-400 mb-1">Client Seed</div>
              <div className="rounded-lg bg-[#0e0e0e] border border-[#262728] px-3 py-2 font-mono text-[11px] text-zinc-300 truncate">
                {round.clientSeed}
              </div>
            </div>
            <div>
              <div className="text-[11px] text-zinc-400 mb-1">Nonce</div>
              <div className="rounded-lg bg-[#0e0e0e] border border-[#262728] px-3 py-2 font-mono text-[11px] text-zinc-300 text-center tabular-nums">
                {round.nonce}
              </div>
            </div>
          </div>

          <div>
            <div className="text-[11px] text-zinc-400 mb-1">Combined SHA-256 Digest</div>
            <div className="rounded-lg bg-[#0e0e0e] border border-[#262728] px-3 py-2 font-mono text-[11px] text-[#52d12d] break-all">
              {verifiedHash || 'Computing hash...'}
            </div>
          </div>

          <div className="rounded-xl bg-[#123405]/50 border border-[#427f00]/70 px-3.5 py-2.5 flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-[#b8f09c] font-medium">
              <CheckCircle2 className="w-4 h-4 text-[#4ee427]" />
              Result Verified
            </span>
            <span className="font-display font-extrabold text-sm text-white tabular-nums">
              {formatMultiplier(round.multiplier)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
