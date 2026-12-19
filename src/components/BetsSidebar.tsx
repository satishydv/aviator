import { useState, useMemo } from 'react';
import { ShieldCheck } from 'lucide-react';
import type { PlayerBetRow, TopWinRecord } from '../types/game';
import { formatMoney, formatMultiplier, getMultiplierColor } from '../utils/format';
import { PlayerAvatar, hashUsernameToAvatarIndex } from './PlayerAvatar';

interface BetsSidebarProps {
  bets: PlayerBetRow[];
  totalSimulatedBets: number;
  previousBets: PlayerBetRow[];
  previousMultiplier: number;
  topWins: TopWinRecord[];
  onOpenProvablyFair: () => void;
}

type SidebarTab = 'all' | 'previous' | 'top';
type TopPeriod = 'day' | 'month' | 'year';

export function BetsSidebar({
  bets,
  totalSimulatedBets,
  previousBets,
  previousMultiplier,
  topWins,
  onOpenProvablyFair,
}: BetsSidebarProps) {
  const [tab, setTab] = useState<SidebarTab>('all');
  const [topPeriod, setTopPeriod] = useState<TopPeriod>('day');

  const { cashedCount, totalWin, sortedBets } = useMemo(() => {
    let won = 0;
    let cCount = 0;
    for (const b of bets) {
      if (b.cashedOut && b.winAmount) {
        cCount++;
        won += b.winAmount;
      }
    }
    const sorted = [...bets].sort((a, b) => {
      if (a.isUser && !b.isUser) return -1;
      if (!a.isUser && b.isUser) return 1;
      if (a.cashedOut && !b.cashedOut) return -1;
      if (!a.cashedOut && b.cashedOut) return 1;
      return b.amount - a.amount;
    });
    return { cashedCount: cCount, totalWin: won, sortedBets: sorted };
  }, [bets]);

  const scaleFactor = Math.max(1, totalSimulatedBets / Math.max(1, bets.length));
  const displayCashed = Math.min(totalSimulatedBets, Math.round(cashedCount * scaleFactor));
  const displayTotalWin = totalWin * (scaleFactor * 0.48);
  const progressPct =
    totalSimulatedBets > 0 ? Math.min(100, (displayCashed / totalSimulatedBets) * 100) : 0;

  const filteredTop = useMemo(
    () => topWins.filter((w) => w.period === topPeriod),
    [topWins, topPeriod]
  );

  return (
    <aside className="flex flex-col h-full min-h-0 rounded-2xl bg-[#1b1c1d] border border-[#242529] overflow-hidden">
      {/* Top Tabs: All Bets / Previous / Top */}
      <div className="px-2.5 pt-2.5 pb-1.5 shrink-0">
        <div className="grid grid-cols-3 p-[2px] rounded-full bg-[#121315]">
          {(
            [
              { id: 'all', label: 'All Bets' },
              { id: 'previous', label: 'Previous' },
              { id: 'top', label: 'Top' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`py-[5px] rounded-full text-[12px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                tab === item.id
                  ? 'bg-[#2c2d30] text-white'
                  : 'text-[#8e9199] hover:text-zinc-200'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      {tab === 'all' && (
        <>
          {/* Exact Rounded Summary Card with 3 Green-Ringed Avatars + Total Win + Progress Bar */}
          <div className="mx-2 mt-1 mb-1.5 shrink-0 rounded-[14px] bg-[#141517] px-3 py-2.5">
            <div className="flex items-start justify-between gap-2 mb-2">
              <div className="flex flex-col gap-1.5">
                <div className="flex -space-x-2">
                  <PlayerAvatar
                    index={9}
                    size="md"
                    ringClassName="border-[1.5px] border-[#5f8d28]"
                  />
                  <PlayerAvatar
                    index={11}
                    size="md"
                    ringClassName="border-[1.5px] border-[#5f8d28]"
                  />
                  <PlayerAvatar
                    index={7}
                    size="md"
                    ringClassName="border-[1.5px] border-[#5f8d28]"
                  />
                </div>
                <div className="text-[12.5px] font-medium text-white tabular-nums leading-none">
                  {displayCashed}/{totalSimulatedBets}{' '}
                  <span className="text-[#8e9199] font-normal">Bets</span>
                </div>
              </div>

              <div className="text-right pt-0.5">
                <div className="text-[18px] font-bold text-white tabular-nums leading-tight">
                  {formatMoney(displayTotalWin)}
                </div>
                <div className="text-[11px] text-[#8e9199] leading-tight mt-0.5">
                  Total win INR
                </div>
              </div>
            </div>

            <div className="h-[4px] w-full rounded-full bg-[#24262b] overflow-hidden">
              <div
                className="h-full bg-[#43a00b] rounded-full transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>

          {/* Column Headers */}
          <div className="px-3.5 py-1.5 grid grid-cols-[minmax(0,1.45fr)_68px_46px_70px] gap-1 text-[11px] font-normal text-[#83868f] shrink-0">
            <span>Player</span>
            <span className="text-right">Bet INR</span>
            <span className="text-center">X</span>
            <span className="text-right">Win INR</span>
          </div>

          {/* Live Stadium-Pill Bet Rows matching reference screenshot */}
          <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar px-2 pb-2 flex flex-col gap-[5px]">
            {sortedBets.length === 0 ? (
              <div className="py-10 text-center text-xs text-zinc-500">
                Waiting for bets...
              </div>
            ) : (
              sortedBets.map((row, idx) => (
                <div
                  key={row.id}
                  className={`h-[38px] shrink-0 px-1.5 pr-3 rounded-full grid grid-cols-[minmax(0,1.45fr)_68px_46px_70px] gap-1 items-center text-[12px] border transition-colors ${
                    row.cashedOut
                      ? 'bg-[#273d14] border-[#4c7921]'
                      : row.isUser
                      ? 'bg-[#1d2430] border-[#3b82f6]/50'
                      : 'bg-[#101112] border-transparent'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <PlayerAvatar
                      index={row.isUser ? 1 : hashUsernameToAvatarIndex(row.username) + idx}
                      size="md"
                    />
                    <span
                      className={`truncate ${
                        row.isUser ? 'text-white font-bold' : 'text-[#e2e4e8]'
                      }`}
                    >
                      {row.username}
                    </span>
                  </div>

                  <span className="text-right tabular-nums font-medium text-[#e2e4e8]">
                    {formatMoney(row.amount)}
                  </span>

                  <div className="flex justify-center">
                    {row.cashedOut && row.cashoutMultiplier !== null ? (
                      <span
                        className="text-[11.5px] font-semibold tabular-nums leading-none"
                        style={{ color: getMultiplierColor(row.cashoutMultiplier) }}
                      >
                        {formatMultiplier(row.cashoutMultiplier)}
                      </span>
                    ) : (
                      <span />
                    )}
                  </div>

                  <span
                    className={`text-right tabular-nums font-medium ${
                      row.cashedOut ? 'text-white' : 'text-transparent'
                    }`}
                  >
                    {row.cashedOut && row.winAmount !== null
                      ? formatMoney(row.winAmount)
                      : ''}
                  </span>
                </div>
              ))
            )}
          </div>
        </>
      )}

      {tab === 'previous' && (
        <>
          <div className="mx-2 mt-1 mb-1.5 shrink-0 rounded-[14px] bg-[#141517] py-2.5 flex flex-col items-center justify-center gap-1">
            <span className="text-[11px] text-[#8e9199]">Round Result</span>
            <span
              className="px-3.5 py-0.5 rounded-full bg-[#1f2024] text-[15px] font-bold tabular-nums"
              style={{ color: getMultiplierColor(previousMultiplier) }}
            >
              {formatMultiplier(previousMultiplier)}
            </span>
          </div>

          <div className="px-3.5 py-1.5 grid grid-cols-[minmax(0,1.45fr)_68px_46px_70px] gap-1 text-[11px] font-normal text-[#83868f] shrink-0">
            <span>Player</span>
            <span className="text-right">Bet INR</span>
            <span className="text-center">X</span>
            <span className="text-right">Win INR</span>
          </div>

          <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar px-2 pb-2 flex flex-col gap-[5px]">
            {previousBets.map((row, idx) => (
              <div
                key={row.id}
                className={`h-[38px] shrink-0 px-1.5 pr-3 rounded-full grid grid-cols-[minmax(0,1.45fr)_68px_46px_70px] gap-1 items-center text-[12px] border ${
                  row.cashedOut
                    ? 'bg-[#273d14] border-[#4c7921]'
                    : 'bg-[#101112] border-transparent'
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <PlayerAvatar
                    index={hashUsernameToAvatarIndex(row.username) + idx}
                    size="md"
                  />
                  <span className="truncate text-[#e2e4e8]">{row.username}</span>
                </div>
                <span className="text-right tabular-nums font-medium text-[#e2e4e8]">
                  {formatMoney(row.amount)}
                </span>
                <div className="flex justify-center">
                  {row.cashedOut && row.cashoutMultiplier !== null ? (
                    <span
                      className="text-[11.5px] font-semibold tabular-nums leading-none"
                      style={{ color: getMultiplierColor(row.cashoutMultiplier) }}
                    >
                      {formatMultiplier(row.cashoutMultiplier)}
                    </span>
                  ) : (
                    <span />
                  )}
                </div>
                <span className="text-right tabular-nums font-medium text-white">
                  {row.cashedOut && row.winAmount !== null
                    ? formatMoney(row.winAmount)
                    : ''}
                </span>
              </div>
            ))}
          </div>
        </>
      )}

      {tab === 'top' && (
        <>
          <div className="px-3 py-2 shrink-0 flex justify-center">
            <div className="inline-flex p-0.5 rounded-full bg-[#121315]">
              {(['day', 'month', 'year'] as const).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setTopPeriod(p)}
                  className={`px-4 py-1 rounded-full text-[11px] font-medium capitalize transition-colors cursor-pointer ${
                    topPeriod === p
                      ? 'bg-[#2c2d30] text-white'
                      : 'text-[#8e9199] hover:text-zinc-200'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar px-2 pb-2 flex flex-col gap-2">
            {filteredTop.map((rec, idx) => (
              <div
                key={rec.id}
                className="rounded-xl bg-[#121315] border border-[#24262a] overflow-hidden"
              >
                <div className="px-3 py-2 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <PlayerAvatar
                      index={hashUsernameToAvatarIndex(rec.username) + idx}
                      size="sm"
                    />
                    <span className="text-xs font-semibold text-zinc-100 truncate">
                      {rec.username}
                    </span>
                  </div>
                  <span className="text-[10px] text-[#83868f] shrink-0">{rec.dateLabel}</span>
                </div>
                <div className="px-3 pb-2 grid grid-cols-3 gap-1 text-[11px] border-t border-[#1e1f23] pt-1.5">
                  <div>
                    <div className="text-[10px] text-[#83868f]">Bet INR</div>
                    <div className="font-semibold text-zinc-200 tabular-nums">
                      {formatMoney(rec.betAmount)}
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="text-[10px] text-[#83868f]">Cashed out</div>
                    <div
                      className="font-bold tabular-nums"
                      style={{ color: getMultiplierColor(rec.cashoutMultiplier) }}
                    >
                      {formatMultiplier(rec.cashoutMultiplier)}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-[10px] text-[#83868f]">Win INR</div>
                    <div className="font-bold text-[#4ae024] tabular-nums">
                      {formatMoney(rec.winAmount)}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* Footer matching screenshot: Provably Fair Game + Powered by Aviator */}
      <div className="px-3 py-2.5 shrink-0 bg-[#141517] border-t border-[#24262a] flex items-center justify-between text-[11px]">
        <button
          type="button"
          onClick={onOpenProvablyFair}
          className="inline-flex items-center gap-1.5 text-zinc-300 hover:text-white transition-colors cursor-pointer"
        >
          <ShieldCheck className="w-3.5 h-3.5 text-[#8c9099]" />
          <span className="font-medium">Provably Fair Game</span>
        </button>
        <span className="text-[11px] text-[#6e7178]">
          Powered by <span className="font-bold tracking-wide text-[#9ca0a8]">AVIATOR</span>
        </span>
      </div>
    </aside>
  );
}
