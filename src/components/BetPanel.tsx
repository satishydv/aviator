import { useEffect, useRef, useState } from 'react';
import { Minus, Plus } from 'lucide-react';
import type { BetSlotState, GamePhase } from '../types/game';
import { formatMoney } from '../utils/format';

interface BetPanelProps {
  slot: BetSlotState;
  phase: GamePhase;
  balance: number;
  liveMultiplierRef: React.MutableRefObject<number>;
  onUpdateSlot: (id: 1 | 2, patch: Partial<BetSlotState>) => void;
  onPlaceBet: (id: 1 | 2) => void;
  onCancelBet: (id: 1 | 2) => void;
  onCashout: (id: 1 | 2) => void;
  showCollapseIcon?: boolean;
  onCollapse?: () => void;
}

const PRESETS = [100, 200, 500, 1000];
const MIN_BET = 10;
const MAX_BET = 10000;

export function BetPanel({
  slot,
  phase,
  balance,
  liveMultiplierRef,
  onUpdateSlot,
  onPlaceBet,
  onCancelBet,
  onCashout,
  showCollapseIcon,
  onCollapse,
}: BetPanelProps) {
  const cashoutValueRef = useRef<HTMLSpanElement>(null);
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    if (slot.status !== 'active' || phase !== 'FLYING') return;
    let rafId = 0;
    const tick = () => {
      if (cashoutValueRef.current) {
        const win = slot.placedAmount * liveMultiplierRef.current;
        cashoutValueRef.current.textContent = `${formatMoney(win)} INR`;
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [slot.status, slot.placedAmount, phase, liveMultiplierRef]);

  const controlsLocked = slot.status === 'active' || slot.status === 'queued';

  const adjustAmount = (delta: number) => {
    if (controlsLocked) return;
    const next = Math.max(MIN_BET, Math.min(MAX_BET, Number((slot.amount + delta).toFixed(2))));
    onUpdateSlot(slot.id, { amount: next });
  };

  const handleInputChange = (raw: string) => {
    if (controlsLocked) return;
    const num = parseFloat(raw);
    if (Number.isNaN(num)) {
      onUpdateSlot(slot.id, { amount: 0 });
      return;
    }
    onUpdateSlot(slot.id, { amount: Math.min(MAX_BET, Math.max(0, num)) });
  };

  const handleInputBlur = () => {
    setEditing(false);
    if (slot.amount < MIN_BET) {
      onUpdateSlot(slot.id, { amount: MIN_BET });
    }
  };

  const handlePreset = (val: number) => {
    if (controlsLocked) return;
    onUpdateSlot(slot.id, { amount: val });
  };

  const handleActionClick = () => {
    if (slot.status === 'active' && phase === 'FLYING') {
      onCashout(slot.id);
    } else if (slot.status === 'queued' || (slot.status === 'active' && phase === 'WAITING')) {
      onCancelBet(slot.id);
    } else {
      onPlaceBet(slot.id);
    }
  };

  const isCashout = slot.status === 'active' && phase === 'FLYING';
  const isCancel = slot.status === 'queued' || (slot.status === 'active' && phase === 'WAITING');
  const waitingForNext = slot.status === 'queued' && phase === 'FLYING';
  const disabledBet = !isCashout && !isCancel && (slot.amount < MIN_BET || slot.amount > balance);

  return (
    <div
      className={`relative rounded-[18px] bg-[#1b1c1d] p-2.5 sm:px-3.5 sm:py-2.5 flex flex-col gap-2.5 border transition-colors ${
        isCashout
          ? 'border-[#d07206]/70'
          : isCancel
          ? 'border-[#cb011a]/70'
          : 'border-transparent'
      }`}
    >
      {/* Top-right subtle minus/collapse button on panel 2 matching reference */}
      {showCollapseIcon && onCollapse && (
        <button
          type="button"
          onClick={onCollapse}
          aria-label="Hide second bet panel"
          title="Hide panel"
          className="absolute top-2.5 right-2.5 w-5 h-5 rounded-full border border-[#3a3c42] text-zinc-400 hover:text-white hover:border-zinc-300 flex items-center justify-center transition-colors cursor-pointer"
        >
          <Minus className="w-3 h-3" />
        </button>
      )}

      {/* Centered Bet / Auto segmented toggle */}
      <div className="flex justify-center">
        <div className="inline-flex items-center p-[2px] rounded-full bg-[#121315]">
          <button
            type="button"
            onClick={() => onUpdateSlot(slot.id, { mode: 'bet' })}
            className={`px-7 py-[3px] rounded-full text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
              slot.mode === 'bet'
                ? 'bg-[#2c2d30] text-white'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            Bet
          </button>
          <button
            type="button"
            onClick={() => onUpdateSlot(slot.id, { mode: 'auto' })}
            className={`px-7 py-[3px] rounded-full text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
              slot.mode === 'auto'
                ? 'bg-[#2c2d30] text-white'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            Auto
          </button>
        </div>
      </div>

      {/* Main row matching exact reference proportions */}
      <div className="grid grid-cols-[minmax(0,0.88fr)_minmax(142px,1.22fr)] gap-2.5 sm:gap-3 items-stretch">
        {/* Left: Amount controls */}
        <div className="flex flex-col gap-1.5 justify-center">
          <div className="flex items-center justify-between gap-1 rounded-full bg-[#0e0e0e] border border-[#2a2b2f] px-1.5 py-[3px]">
            <button
              type="button"
              disabled={controlsLocked || slot.amount <= MIN_BET}
              onClick={() => adjustAmount(-10)}
              aria-label="Decrease bet amount"
              className="w-5.5 h-5.5 rounded-full bg-[#2f3134] hover:bg-[#3f4146] disabled:opacity-35 flex items-center justify-center text-zinc-200 transition-colors cursor-pointer shrink-0"
            >
              <Minus className="w-3 h-3 stroke-[2.5]" />
            </button>

            <input
              type="text"
              inputMode="decimal"
              disabled={controlsLocked}
              value={editing ? (slot.amount === 0 ? '' : String(slot.amount)) : slot.amount.toFixed(2)}
              onFocus={() => setEditing(true)}
              onChange={(e) => handleInputChange(e.target.value)}
              onBlur={handleInputBlur}
              aria-label={`Bet amount slot ${slot.id}`}
              className="w-full bg-transparent text-center font-sans text-sm sm:text-[15px] font-bold text-white tabular-nums focus:outline-none disabled:opacity-60"
            />

            <button
              type="button"
              disabled={controlsLocked || slot.amount >= MAX_BET}
              onClick={() => adjustAmount(10)}
              aria-label="Increase bet amount"
              className="w-5.5 h-5.5 rounded-full bg-[#2f3134] hover:bg-[#3f4146] disabled:opacity-35 flex items-center justify-center text-zinc-200 transition-colors cursor-pointer shrink-0"
            >
              <Plus className="w-3 h-3 stroke-[2.5]" />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-1">
            {PRESETS.map((val) => (
              <button
                key={val}
                type="button"
                disabled={controlsLocked}
                onClick={() => handlePreset(val)}
                className={`h-[22px] rounded-full text-[11px] font-medium tabular-nums transition-colors cursor-pointer disabled:opacity-45 ${
                  slot.amount === val
                    ? 'bg-[#2a2b30] text-white'
                    : 'bg-[#141517] text-[#8d9096] hover:bg-[#222327] hover:text-zinc-200'
                }`}
              >
                {val.toLocaleString('en-US')}
              </button>
            ))}
          </div>
        </div>

        {/* Right: Exact vibrant Aviator action button */}
        <div className="flex flex-col justify-center">
          {waitingForNext && (
            <div className="text-[10px] font-medium text-zinc-400 text-center mb-1 leading-none">
              Waiting for next round
            </div>
          )}
          <button
            type="button"
            disabled={disabledBet}
            onClick={handleActionClick}
            className={`w-full flex-1 min-h-[78px] rounded-[18px] flex flex-col items-center justify-center px-3 py-1.5 text-white transition-all duration-150 active:scale-[0.985] cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed border ${
              isCashout
                ? 'bg-[#d07206] hover:bg-[#de7c0a] border-[#ffd399] shadow-[inset_0_1px_0_rgba(255,255,255,0.3)]'
                : isCancel
                ? 'bg-[#cb011a] hover:bg-[#de0d27] border-[#ff8e99] shadow-[inset_0_1px_0_rgba(255,255,255,0.28)]'
                : 'bg-[#28a909] hover:bg-[#2fc20b] border-[#b2f2a3] shadow-[inset_0_1px_0_rgba(255,255,255,0.3)]'
            }`}
          >
            {isCashout ? (
              <>
                <span className="font-sans text-base sm:text-[17px] font-normal leading-tight text-white/95">
                  Cash Out
                </span>
                <span
                  ref={cashoutValueRef}
                  className="font-sans text-lg sm:text-[21px] font-medium tabular-nums leading-tight mt-0.5"
                >
                  {formatMoney(slot.placedAmount * liveMultiplierRef.current)} INR
                </span>
              </>
            ) : isCancel ? (
              <span className="font-sans text-lg sm:text-[20px] font-normal tracking-wide">
                Cancel
              </span>
            ) : (
              <>
                <span className="font-sans text-[17px] sm:text-[19px] font-normal leading-tight text-white/95">
                  Bet
                </span>
                <span className="font-sans text-[18px] sm:text-[21px] font-normal tabular-nums leading-tight mt-0.5">
                  {slot.amount.toFixed(2)}{' '}
                  <span className="text-[13px] sm:text-[14px] font-normal text-white/90">
                    INR
                  </span>
                </span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Auto mode compact bar */}
      {slot.mode === 'auto' && (
        <div className="pt-2 border-t border-[#262728] flex flex-wrap items-center justify-between gap-2 text-xs">
          <button
            type="button"
            onClick={() => onUpdateSlot(slot.id, { autoPlay: !slot.autoPlay })}
            className="inline-flex items-center gap-2 text-zinc-300 hover:text-white cursor-pointer"
          >
            <span
              className={`w-8 h-4 rounded-full relative transition-colors ${
                slot.autoPlay ? 'bg-[#28a909]' : 'bg-[#36383d]'
              }`}
            >
              <span
                className={`absolute top-0.5 w-3 h-3 rounded-full bg-white transition-transform ${
                  slot.autoPlay ? 'left-4.5' : 'left-0.5'
                }`}
              />
            </span>
            <span className="font-medium">Auto Bet</span>
          </button>

          <div className="inline-flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                onUpdateSlot(slot.id, { autoCashoutEnabled: !slot.autoCashoutEnabled })
              }
              className="inline-flex items-center gap-1.5 text-zinc-300 hover:text-white cursor-pointer"
            >
              <span className="font-medium whitespace-nowrap">Auto Cash Out</span>
              <span
                className={`w-8 h-4 rounded-full relative transition-colors ${
                  slot.autoCashoutEnabled ? 'bg-[#28a909]' : 'bg-[#36383d]'
                }`}
              >
                <span
                  className={`absolute top-0.5 w-3 h-3 rounded-full bg-white transition-transform ${
                    slot.autoCashoutEnabled ? 'left-4.5' : 'left-0.5'
                  }`}
                />
              </span>
            </button>

            <div className="inline-flex items-center rounded-full bg-[#0e0e0e] border border-[#2c2d30] px-2 py-0.5 w-16">
              <input
                type="number"
                step="0.1"
                min="1.05"
                max="100"
                disabled={!slot.autoCashoutEnabled}
                value={slot.autoCashoutValue}
                onChange={(e) => {
                  const val = parseFloat(e.target.value);
                  if (!Number.isNaN(val)) {
                    onUpdateSlot(slot.id, {
                      autoCashoutValue: Math.max(1.01, Math.min(200, val)),
                    });
                  }
                }}
                aria-label={`Auto cashout multiplier slot ${slot.id}`}
                className="w-full bg-transparent text-right text-xs font-bold text-white tabular-nums focus:outline-none disabled:opacity-40"
              />
              <span className="text-[11px] font-semibold text-zinc-400 ml-0.5">x</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
