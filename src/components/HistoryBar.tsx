import { useState, useRef, useEffect } from 'react';
import { MoreHorizontal, X } from 'lucide-react';
import type { RoundHistoryItem } from '../types/game';
import { formatMultiplier, getMultiplierColor } from '../utils/format';

interface HistoryBarProps {
  history: RoundHistoryItem[];
  onSelectRound: (round: RoundHistoryItem) => void;
}

export function HistoryBar({ history, onSelectRound }: HistoryBarProps) {
  const [expanded, setExpanded] = useState(false);
  const popoverRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!expanded) return;
    const handleClick = (e: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setExpanded(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [expanded]);

  return (
    <div ref={popoverRef} className="relative h-7 shrink-0 flex items-center gap-2 px-0.5">
      {/* Unboxed inline colored multipliers matching reference screenshot */}
      <div className="flex-1 min-w-0 flex items-center gap-2.5 overflow-x-auto no-scrollbar py-0.5 pr-1">
        {history.slice(0, 28).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => onSelectRound(item)}
            title={`Round #${item.roundNumber} — verify fairness`}
            className="shrink-0 font-display text-[11.5px] font-semibold tabular-nums transition-opacity hover:opacity-100 opacity-95 cursor-pointer"
            style={{ color: getMultiplierColor(item.multiplier) }}
          >
            {formatMultiplier(item.multiplier)}
          </button>
        ))}
      </div>

      {/* Round pill ellipsis button matching reference */}
      <button
        type="button"
        onClick={() => setExpanded((e) => !e)}
        aria-label="Toggle full round history"
        title="Round history"
        className={`shrink-0 h-5 px-2 rounded-full border flex items-center justify-center transition-colors cursor-pointer ${
          expanded
            ? 'bg-[#2c2d30] border-[#42444a] text-white'
            : 'bg-[#1f2023] border-[#323439] text-zinc-300 hover:text-white'
        }`}
      >
        <MoreHorizontal className="w-3.5 h-3.5" />
      </button>

      {/* Dropdown Round History Grid */}
      {expanded && (
        <div className="animate-modal-pop absolute top-8 left-0 right-0 z-40 rounded-xl bg-[#1b1c1d] border border-[#2c2d30] shadow-2xl shadow-black/80 overflow-hidden">
          <div className="flex items-center justify-between px-3.5 py-2 border-b border-[#262728]">
            <span className="text-xs font-semibold text-zinc-200">Round History</span>
            <button
              type="button"
              onClick={() => setExpanded(false)}
              className="p-1 rounded-full hover:bg-[#2c2d30] text-zinc-400 hover:text-white transition-colors cursor-pointer"
              aria-label="Close round history"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="p-3 flex flex-wrap gap-2.5 max-h-52 overflow-y-auto aviator-scroll">
            {history.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectRound(item);
                  setExpanded(false);
                }}
                className="font-display text-xs font-semibold tabular-nums hover:underline cursor-pointer"
                style={{ color: getMultiplierColor(item.multiplier) }}
              >
                {formatMultiplier(item.multiplier)}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
