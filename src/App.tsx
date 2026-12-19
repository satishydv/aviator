import { useState, useEffect, useRef, useCallback } from 'react';
import type {
  BetSlotState,
  ChatMessage,
  GamePhase,
  GameSettings,
  PlayerBetRow,
  RoundHistoryItem,
  WinToast,
} from './types/game';
import {
  formatTimeShort,
  multiplierAtTime,
  randomAvatarColor,
  randomMaskedUsername,
} from './utils/format';
import {
  createInitialHistory,
  generateCrashMultiplier,
  randomHex,
} from './utils/provablyFair';
import { soundEngine } from './utils/soundEngine';
import {
  CHAT_PHRASES_BIG_WIN,
  CHAT_PHRASES_IDLE,
  CHAT_PHRASES_LOW_CRASH,
  createInitialChatMessages,
  createInitialTopWins,
  generateCrowdBets,
} from './data/seedData';
import { Header } from './components/Header';
import { HistoryBar } from './components/HistoryBar';
import { AviatorStage, type FlightVisualRef } from './components/AviatorStage';
import { BetPanel } from './components/BetPanel';
import { BetsSidebar } from './components/BetsSidebar';
import { LiveChat } from './components/LiveChat';
import {
  HowToPlayModal,
  ProvablyFairModal,
  RoundInfoModal,
} from './components/Modals';

const STORAGE_BALANCE_KEY = 'aviator_demo_balance_v1';
const STORAGE_SETTINGS_KEY = 'aviator_demo_settings_v1';
const DEFAULT_BALANCE = 10000;
const WAITING_DURATION_MS = 5200;
const CRASH_PAUSE_MS = 3200;

function createInitialSlot(id: 1 | 2): BetSlotState {
  return {
    id,
    mode: 'bet',
    amount: 10,
    status: 'idle',
    placedAmount: 0,
    cashoutMultiplier: null,
    winAmount: null,
    autoPlay: false,
    autoCashoutEnabled: false,
    autoCashoutValue: 2.0,
  };
}

function loadStoredBalance(): number {
  try {
    const raw = localStorage.getItem(STORAGE_BALANCE_KEY);
    if (raw) {
      const val = parseFloat(raw);
      if (Number.isFinite(val) && val >= 0) return val;
    }
  } catch {
    // Ignore storage issues
  }
  return DEFAULT_BALANCE;
}

function loadStoredSettings(): GameSettings {
  const defaults: GameSettings = {
    soundEnabled: true,
    engineHumEnabled: true,
    animationsEnabled: true,
    playerName: 'You',
  };
  try {
    const raw = localStorage.getItem(STORAGE_SETTINGS_KEY);
    if (raw) {
      return { ...defaults, ...JSON.parse(raw) };
    }
  } catch {
    // Ignore storage issues
  }
  return defaults;
}

export default function App() {
  const [balance, setBalance] = useState<number>(loadStoredBalance);
  const [settings, setSettings] = useState<GameSettings>(loadStoredSettings);
  const [clientSeed, setClientSeed] = useState<string>(() => randomHex(20));
  const [nextServerSeed, setNextServerSeed] = useState<string>(() => randomHex(64));
  const [nextServerSeedHash, setNextServerSeedHash] = useState<string>(() => randomHex(64));

  const [history, setHistory] = useState<RoundHistoryItem[]>(() =>
    createInitialHistory(randomHex(20), 28)
  );
  const [phase, setPhase] = useState<GamePhase>('WAITING');
  const [crashMultiplier, setCrashMultiplier] = useState<number>(1.0);
  const [waitingRemainingSec, setWaitingRemainingSec] = useState<number>(
    WAITING_DURATION_MS / 1000
  );

  const [slot1, setSlot1] = useState<BetSlotState>(() => createInitialSlot(1));
  const [slot2, setSlot2] = useState<BetSlotState>(() => createInitialSlot(2));

  const [bets, setBets] = useState<PlayerBetRow[]>(() => generateCrowdBets(32, 'init'));
  const [totalSimulatedBets, setTotalSimulatedBets] = useState<number>(1428);
  const [previousBets, setPreviousBets] = useState<PlayerBetRow[]>(() => {
    const rows = generateCrowdBets(28, 'prev');
    return rows.map((r) =>
      r.targetMultiplier <= 2.28
        ? {
            ...r,
            cashedOut: true,
            cashoutMultiplier: r.targetMultiplier,
            winAmount: Number((r.amount * r.targetMultiplier).toFixed(2)),
          }
        : r
    );
  });
  const [previousMultiplier, setPreviousMultiplier] = useState<number>(2.28);
  const [topWins] = useState(() => createInitialTopWins());

  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(createInitialChatMessages);
  const [onlineCount, setOnlineCount] = useState<number>(347);
  const [secondPanelOpen, setSecondPanelOpen] = useState(true);
  const [chatOpen, setChatOpen] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1100 : true
  );

  const [winToasts, setWinToasts] = useState<WinToast[]>([]);
  const [showHowToPlay, setShowHowToPlay] = useState(false);
  const [showProvablyFair, setShowProvablyFair] = useState(false);
  const [selectedRound, setSelectedRound] = useState<RoundHistoryItem | null>(null);

  // High-frequency refs shared with PixiJS canvas & BetPanel cashout readouts
  const liveMultiplierRef = useRef<number>(1.0);
  const visualRef = useRef<FlightVisualRef>({
    phase: 'WAITING',
    multiplier: 1.0,
    elapsedSeconds: 0,
    waitingProgress: 1,
    crashTime: 0,
    crashMultiplier: 1.0,
    animationsEnabled: settings.animationsEnabled,
  });

  // Mutable refs for game loop reads without restarting animation frame
  const balanceRef = useRef(balance);
  const slot1Ref = useRef(slot1);
  const slot2Ref = useRef(slot2);
  const betsRef = useRef(bets);
  const clientSeedRef = useRef(clientSeed);
  const nextServerSeedRef = useRef(nextServerSeed);
  const nextServerSeedHashRef = useRef(nextServerSeedHash);
  const roundCounterRef = useRef(10028);
  const currentCrashTargetRef = useRef(2.0);
  const totalSimTargetRef = useRef(1850);

  balanceRef.current = balance;
  slot1Ref.current = slot1;
  slot2Ref.current = slot2;
  betsRef.current = bets;
  clientSeedRef.current = clientSeed;
  nextServerSeedRef.current = nextServerSeed;
  nextServerSeedHashRef.current = nextServerSeedHash;
  visualRef.current.animationsEnabled = settings.animationsEnabled;

  // Persist wallet balance & settings
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_BALANCE_KEY, String(balance));
    } catch {
      // Ignore storage errors
    }
  }, [balance]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_SETTINGS_KEY, JSON.stringify(settings));
    } catch {
      // Ignore storage errors
    }
    soundEngine.setPreferences(settings.soundEnabled, settings.engineHumEnabled);
  }, [settings]);

  // Subtle online counter drift
  useEffect(() => {
    const id = window.setInterval(() => {
      setOnlineCount((c) => {
        const delta = Math.floor(Math.random() * 11) - 5;
        return Math.max(210, Math.min(680, c + delta));
      });
    }, 5500);
    return () => window.clearInterval(id);
  }, []);

  const updateSlot = useCallback((id: 1 | 2, patch: Partial<BetSlotState>) => {
    const setter = id === 1 ? setSlot1 : setSlot2;
    setter((prev) => ({ ...prev, ...patch }));
  }, []);

  const pushChatMessage = useCallback((msg: Omit<ChatMessage, 'id' | 'timestamp'>) => {
    const item: ChatMessage = {
      ...msg,
      id: `chat-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      timestamp: formatTimeShort(),
    };
    setChatMessages((prev) => [...prev.slice(-49), item]);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setWinToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addWinToast = useCallback((toast: WinToast) => {
    setWinToasts((prev) => [toast, ...prev].slice(0, 2));
    window.setTimeout(() => {
      setWinToasts((prev) => prev.filter((t) => t.id !== toast.id));
    }, 5200);
  }, []);

  // Place a bet immediately during WAITING, or queue it for next round during FLYING/CRASHED
  const handlePlaceBet = useCallback((id: 1 | 2) => {
    soundEngine.unlock();
    soundEngine.playClick();
    const slot = id === 1 ? slot1Ref.current : slot2Ref.current;
    const setter = id === 1 ? setSlot1 : setSlot2;
    if (slot.status !== 'idle') return;
    if (slot.amount < 10 || slot.amount > balanceRef.current) return;

    const stake = Number(slot.amount.toFixed(2));
    setBalance((b) => Number((b - stake).toFixed(2)));

    if (visualRef.current.phase === 'WAITING') {
      setter((prev) => ({
        ...prev,
        status: 'active',
        placedAmount: stake,
        cashoutMultiplier: null,
        winAmount: null,
      }));
      // Inject user row into live bets table
      setBets((prev) => [
        {
          id: `user-${id}-${Date.now()}`,
          username: 'You',
          avatarColor: '#28a909',
          avatarInitial: 'Y',
          amount: stake,
          targetMultiplier: 9999,
          cashedOut: false,
          cashoutMultiplier: null,
          winAmount: null,
          isUser: true,
          slotId: id,
        },
        ...prev.filter((r) => !(r.isUser && r.slotId === id)),
      ]);
    } else {
      setter((prev) => ({
        ...prev,
        status: 'queued',
        placedAmount: stake,
        cashoutMultiplier: null,
        winAmount: null,
      }));
    }
  }, []);

  const handleCancelBet = useCallback((id: 1 | 2) => {
    soundEngine.unlock();
    soundEngine.playClick();
    const slot = id === 1 ? slot1Ref.current : slot2Ref.current;
    const setter = id === 1 ? setSlot1 : setSlot2;
    if (slot.status !== 'queued' && !(slot.status === 'active' && visualRef.current.phase === 'WAITING')) {
      return;
    }

    const refund = slot.placedAmount;
    setBalance((b) => Number((b + refund).toFixed(2)));
    setter((prev) => ({
      ...prev,
      status: 'idle',
      placedAmount: 0,
    }));
    setBets((prev) => prev.filter((r) => !(r.isUser && r.slotId === id)));
  }, []);

  const handleCashout = useCallback(
    (id: 1 | 2) => {
      if (visualRef.current.phase !== 'FLYING') return;
      const slot = id === 1 ? slot1Ref.current : slot2Ref.current;
      const setter = id === 1 ? setSlot1 : setSlot2;
      if (slot.status !== 'active') return;

      const mult = liveMultiplierRef.current;
      const winAmount = Number((slot.placedAmount * mult).toFixed(2));
      soundEngine.playCashout(mult);

      setBalance((b) => Number((b + winAmount).toFixed(2)));
      setter((prev) => ({
        ...prev,
        status: 'cashed_out',
        cashoutMultiplier: mult,
        winAmount,
      }));

      setBets((prev) =>
        prev.map((row) =>
          row.isUser && row.slotId === id
            ? {
                ...row,
                cashedOut: true,
                cashoutMultiplier: mult,
                winAmount,
              }
            : row
        )
      );

      addWinToast({
        id: `win-${id}-${Date.now()}`,
        multiplier: mult,
        winAmount,
        betAmount: slot.placedAmount,
        roundMultiplier: mult,
      });
    },
    [addWinToast]
  );

  // Main real-time game loop state machine (WAITING -> FLYING -> CRASHED)
  useEffect(() => {
    let rafId = 0;
    let phaseStart = performance.now();
    let currentPhase: GamePhase = 'WAITING';
    let lastWaitBroadcast = 0;
    let lastCrowdUpdate = 0;
    let lastBetCountTick = 0;

    // Seed initial waiting state
    currentCrashTargetRef.current = generateCrashMultiplier();
    totalSimTargetRef.current = 1100 + Math.floor(Math.random() * 1450);

    const activateWaitingRound = (now: number) => {
      currentPhase = 'WAITING';
      phaseStart = now;
      liveMultiplierRef.current = 1.0;
      visualRef.current.phase = 'WAITING';
      visualRef.current.multiplier = 1.0;
      visualRef.current.elapsedSeconds = 0;
      visualRef.current.waitingProgress = 1;
      visualRef.current.crashTime = 0;
      setPhase('WAITING');
      setWaitingRemainingSec(WAITING_DURATION_MS / 1000);

      currentCrashTargetRef.current = generateCrashMultiplier();
      totalSimTargetRef.current = 1100 + Math.floor(Math.random() * 1600);

      // Prepare new crowd bets for upcoming flight
      const freshCrowd = generateCrowdBets(34, `r${roundCounterRef.current}`);
      setTotalSimulatedBets(Math.floor(totalSimTargetRef.current * 0.12));

      // Promote queued bets OR trigger Auto Bet on idle slots
      const promoteSlot = (
        slot: BetSlotState,
        setter: React.Dispatch<React.SetStateAction<BetSlotState>>
      ): PlayerBetRow | null => {
        if (slot.status === 'queued') {
          setter((prev) => ({ ...prev, status: 'active' }));
          return {
            id: `user-${slot.id}-${Date.now()}`,
            username: 'You',
            avatarColor: '#28a909',
            avatarInitial: 'Y',
            amount: slot.placedAmount,
            targetMultiplier: 9999,
            cashedOut: false,
            cashoutMultiplier: null,
            winAmount: null,
            isUser: true,
            slotId: slot.id,
          };
        }
        if (slot.status === 'cashed_out') {
          if (slot.mode === 'auto' && slot.autoPlay && slot.amount <= balanceRef.current && slot.amount >= 10) {
            const stake = Number(slot.amount.toFixed(2));
            setBalance((b) => Number((b - stake).toFixed(2)));
            setter((prev) => ({
              ...prev,
              status: 'active',
              placedAmount: stake,
              cashoutMultiplier: null,
              winAmount: null,
            }));
            return {
              id: `user-${slot.id}-${Date.now()}`,
              username: 'You',
              avatarColor: '#28a909',
              avatarInitial: 'Y',
              amount: stake,
              targetMultiplier: 9999,
              cashedOut: false,
              cashoutMultiplier: null,
              winAmount: null,
              isUser: true,
              slotId: slot.id,
            };
          } else {
            setter((prev) => ({
              ...prev,
              status: 'idle',
              placedAmount: 0,
              cashoutMultiplier: null,
              winAmount: null,
            }));
          }
        } else if (slot.status === 'idle' && slot.mode === 'auto' && slot.autoPlay && slot.amount <= balanceRef.current && slot.amount >= 10) {
          const stake = Number(slot.amount.toFixed(2));
          setBalance((b) => Number((b - stake).toFixed(2)));
          setter((prev) => ({
            ...prev,
            status: 'active',
            placedAmount: stake,
            cashoutMultiplier: null,
            winAmount: null,
          }));
          return {
            id: `user-${slot.id}-${Date.now()}`,
            username: 'You',
            avatarColor: '#28a909',
            avatarInitial: 'Y',
            amount: stake,
            targetMultiplier: 9999,
            cashedOut: false,
            cashoutMultiplier: null,
            winAmount: null,
            isUser: true,
            slotId: slot.id,
          };
        }
        return null;
      };

      const userRows: PlayerBetRow[] = [];
      const u1 = promoteSlot(slot1Ref.current, setSlot1);
      const u2 = promoteSlot(slot2Ref.current, setSlot2);
      if (u1) userRows.push(u1);
      if (u2) userRows.push(u2);

      setBets([...userRows, ...freshCrowd]);

      // Occasional idle chat message during betting phase
      if (Math.random() < 0.45) {
        const text =
          CHAT_PHRASES_IDLE[Math.floor(Math.random() * CHAT_PHRASES_IDLE.length)];
        const name = randomMaskedUsername();
        pushChatMessage({
          username: name,
          avatarColor: randomAvatarColor(),
          avatarInitial: name[0].toUpperCase(),
          text,
          likes: 0,
        });
      }
    };

    const startFlying = (now: number) => {
      currentPhase = 'FLYING';
      phaseStart = now;
      liveMultiplierRef.current = 1.0;
      visualRef.current.phase = 'FLYING';
      visualRef.current.multiplier = 1.0;
      visualRef.current.elapsedSeconds = 0;
      visualRef.current.crashMultiplier = currentCrashTargetRef.current;
      setPhase('FLYING');
      setTotalSimulatedBets(totalSimTargetRef.current);
      soundEngine.playTakeoff();
      soundEngine.startEngineHum();
    };

    const triggerCrash = (now: number, finalMult: number) => {
      currentPhase = 'CRASHED';
      phaseStart = now;
      liveMultiplierRef.current = finalMult;
      visualRef.current.phase = 'CRASHED';
      visualRef.current.multiplier = finalMult;
      visualRef.current.crashTime = 0;
      visualRef.current.crashMultiplier = finalMult;
      setPhase('CRASHED');
      setCrashMultiplier(finalMult);
      soundEngine.playFlyAway();

      // Snapshot previous round bets & result
      setPreviousBets(betsRef.current);
      setPreviousMultiplier(finalMult);

      // Push round into history bar
      const roundNum = roundCounterRef.current++;
      const completedRound: RoundHistoryItem = {
        id: `round-${roundNum}-${Date.now()}`,
        roundNumber: roundNum,
        multiplier: finalMult,
        timestamp: Date.now(),
        serverSeed: nextServerSeedRef.current,
        serverSeedHash: nextServerSeedHashRef.current,
        clientSeed: clientSeedRef.current,
        nonce: roundNum,
      };
      setHistory((prev) => [completedRound, ...prev].slice(0, 60));
      setNextServerSeed(randomHex(64));
      setNextServerSeedHash(randomHex(64));

      // Clear lost active user bets (leave queued & cashed_out alone)
      const clearLost = (
        slot: BetSlotState,
        setter: React.Dispatch<React.SetStateAction<BetSlotState>>
      ) => {
        if (slot.status === 'active') {
          setter((prev) => ({
            ...prev,
            status: 'idle',
            placedAmount: 0,
            cashoutMultiplier: null,
            winAmount: null,
          }));
        }
      };
      clearLost(slot1Ref.current, setSlot1);
      clearLost(slot2Ref.current, setSlot2);

      // Reactive simulated chat after interesting rounds
      if (finalMult >= 4.0) {
        const text =
          CHAT_PHRASES_BIG_WIN[Math.floor(Math.random() * CHAT_PHRASES_BIG_WIN.length)];
        const name = randomMaskedUsername();
        window.setTimeout(() => {
          pushChatMessage({
            username: name,
            avatarColor: randomAvatarColor(),
            avatarInitial: name[0].toUpperCase(),
            text,
            likes: 0,
          });
        }, 700);

        // Occasionally share a big win card just like the reference screenshot
        if (finalMult >= 6.5 && Math.random() < 0.72) {
          const winnerName = randomMaskedUsername();
          const betAmt = [10, 20, 50, 100, 200][Math.floor(Math.random() * 5)];
          const cashX = Number((finalMult * (0.65 + Math.random() * 0.3)).toFixed(2));
          const reactions = ['Wow! 😲', 'Cool! 😎', 'Good job! 🔥', 'Nice hit! 🚀'];
          const caption = reactions[Math.floor(Math.random() * reactions.length)];
          window.setTimeout(() => {
            pushChatMessage({
              username: winnerName,
              avatarColor: randomAvatarColor(),
              avatarInitial: winnerName[0].toUpperCase(),
              text: caption,
              likes: Math.random() < 0.55 ? 0 : Math.floor(1 + Math.random() * 5),
              winShare: {
                cashedOut: cashX,
                winAmount: Number((betAmt * cashX).toFixed(2)),
                roundMultiplier: finalMult,
                betAmount: betAmt,
              },
            });
          }, 1450);
        }
      } else if (finalMult <= 1.2 && Math.random() < 0.55) {
        const text =
          CHAT_PHRASES_LOW_CRASH[Math.floor(Math.random() * CHAT_PHRASES_LOW_CRASH.length)];
        const name = randomMaskedUsername();
        window.setTimeout(() => {
          pushChatMessage({
            username: name,
            avatarColor: randomAvatarColor(),
            avatarInitial: name[0].toUpperCase(),
            text,
            likes: 0,
          });
        }, 800);
      }
    };

    const tick = (now: number) => {
      const elapsedMs = now - phaseStart;

      if (currentPhase === 'WAITING') {
        const remaining = Math.max(0, WAITING_DURATION_MS - elapsedMs);
        visualRef.current.waitingProgress = remaining / WAITING_DURATION_MS;

        if (now - lastWaitBroadcast > 90) {
          lastWaitBroadcast = now;
          setWaitingRemainingSec(remaining / 1000);
        }

        if (now - lastBetCountTick > 160) {
          lastBetCountTick = now;
          const pct = 1 - remaining / WAITING_DURATION_MS;
          const simulated = Math.round(totalSimTargetRef.current * (0.12 + 0.88 * Math.pow(pct, 0.75)));
          setTotalSimulatedBets(simulated);
        }

        if (elapsedMs >= WAITING_DURATION_MS) {
          startFlying(now);
        }
      } else if (currentPhase === 'FLYING') {
        const elapsedSec = elapsedMs / 1000;
        const mult = multiplierAtTime(elapsedSec);
        liveMultiplierRef.current = mult;
        visualRef.current.elapsedSeconds = elapsedSec;
        visualRef.current.multiplier = mult;
        soundEngine.updateEngineHum(mult);

        // Check Auto Cashout for Slot 1 & Slot 2
        const checkAuto = (slot: BetSlotState) => {
          if (
            slot.status === 'active' &&
            slot.mode === 'auto' &&
            slot.autoCashoutEnabled &&
            mult >= slot.autoCashoutValue &&
            mult <= currentCrashTargetRef.current
          ) {
            handleCashout(slot.id);
          }
        };
        checkAuto(slot1Ref.current);
        checkAuto(slot2Ref.current);

        // Check crash condition
        if (mult >= currentCrashTargetRef.current) {
          triggerCrash(now, currentCrashTargetRef.current);
        } else if (now - lastCrowdUpdate > 180) {
          lastCrowdUpdate = now;
          // Cash out simulated players whose target multiplier has been reached
          setBets((prev) => {
            let changed = false;
            const next = prev.map((row) => {
              if (!row.isUser && !row.cashedOut && mult >= row.targetMultiplier) {
                changed = true;
                return {
                  ...row,
                  cashedOut: true,
                  cashoutMultiplier: row.targetMultiplier,
                  winAmount: Number((row.amount * row.targetMultiplier).toFixed(2)),
                };
              }
              return row;
            });
            return changed ? next : prev;
          });
        }
      } else if (currentPhase === 'CRASHED') {
        visualRef.current.crashTime = elapsedMs / 1000;
        if (elapsedMs >= CRASH_PAUSE_MS) {
          activateWaitingRound(now);
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    activateWaitingRound(performance.now());
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      soundEngine.stopEngineHum();
    };
  }, [handleCashout, pushChatMessage]);

  const handleSendMessage = useCallback(
    (text: string) => {
      soundEngine.playChatPop();
      pushChatMessage({
        username: settings.playerName || 'You',
        avatarColor: '#28a909',
        avatarInitial: (settings.playerName || 'Y')[0].toUpperCase(),
        text,
        likes: 0,
        isUser: true,
      });
    },
    [pushChatMessage, settings.playerName]
  );

  const handleToggleLike = useCallback((id: string) => {
    soundEngine.playClick();
    setChatMessages((prev) =>
      prev.map((m) =>
        m.id === id
          ? {
              ...m,
              likedByMe: !m.likedByMe,
              likes: m.likedByMe ? Math.max(0, m.likes - 1) : m.likes + 1,
            }
          : m
      )
    );
  }, []);

  const handleShareWin = useCallback(
    (toast: WinToast) => {
      soundEngine.playChatPop();
      setWinToasts((prev) =>
        prev.map((t) => (t.id === toast.id ? { ...t, shared: true } : t))
      );
      pushChatMessage({
        username: settings.playerName || 'You',
        avatarColor: '#28a909',
        avatarInitial: (settings.playerName || 'Y')[0].toUpperCase(),
        text: '',
        likes: 1,
        isUser: true,
        winShare: {
          cashedOut: toast.multiplier,
          winAmount: toast.winAmount,
          roundMultiplier:
            visualRef.current.phase === 'FLYING'
              ? liveMultiplierRef.current
              : history[0]?.multiplier ?? toast.multiplier,
          betAmount: toast.betAmount,
        },
      });
      if (!chatOpen) {
        setChatOpen(true);
      }
    },
    [chatOpen, history, pushChatMessage, settings.playerName]
  );

  const handleUpdateSettings = useCallback((patch: Partial<GameSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleResetBalance = useCallback(() => {
    soundEngine.playClick();
    setBalance(DEFAULT_BALANCE);
  }, []);

  const handleTopUpBalance = useCallback(() => {
    soundEngine.playCashout(2);
    setBalance((b) => Number((b + 5000).toFixed(2)));
  }, []);

  return (
    <div className="min-h-screen lg:h-screen w-full flex flex-col bg-[#0e0e0e] text-white lg:overflow-hidden">
      {/* Top Bar */}
      <Header
        balance={balance}
        chatOpen={chatOpen}
        onToggleChat={() => setChatOpen((o) => !o)}
        settings={settings}
        onUpdateSettings={handleUpdateSettings}
        onOpenHowToPlay={() => setShowHowToPlay(true)}
        onOpenProvablyFair={() => setShowProvablyFair(true)}
        onResetBalance={handleResetBalance}
        onTopUpBalance={handleTopUpBalance}
      />

      {/* Main 3-Column Aviator Layout (matches video!) */}
      <div className="flex-1 min-h-0 flex">
        {/* Left Sidebar: All Bets / Previous / Top (desktop pinned) */}
        <div className="hidden lg:flex w-[325px] xl:w-[360px] shrink-0 p-2 pr-0 flex-col min-h-0">
          <BetsSidebar
            bets={bets}
            totalSimulatedBets={totalSimulatedBets}
            previousBets={previousBets}
            previousMultiplier={previousMultiplier}
            topWins={topWins}
            onOpenProvablyFair={() => setShowProvablyFair(true)}
          />
        </div>

        {/* Center Main Stage Column */}
        <main className="flex-1 min-w-0 min-h-0 flex flex-col gap-2 p-2">
          {/* Multiplier History Strip */}
          <HistoryBar history={history} onSelectRound={setSelectedRound} />

          {/* PixiJS Real-Time Multiplier Canvas */}
          <div className="flex-1 min-h-[280px] sm:min-h-[340px] lg:min-h-0">
            <AviatorStage
              visualRef={visualRef}
              phase={phase}
              crashMultiplier={crashMultiplier}
              waitingRemainingSec={waitingRemainingSec}
              onlineCount={onlineCount}
              totalBettersCount={totalSimulatedBets}
              winToasts={winToasts}
              onDismissToast={dismissToast}
              onShareWin={handleShareWin}
            />
          </div>

          {/* Dual Betting Panels */}
          <div
            className={`shrink-0 grid grid-cols-1 gap-2 ${
              secondPanelOpen ? 'md:grid-cols-2' : 'md:grid-cols-1'
            }`}
          >
            <div className="relative">
              <BetPanel
                slot={slot1}
                phase={phase}
                balance={balance}
                liveMultiplierRef={liveMultiplierRef}
                onUpdateSlot={updateSlot}
                onPlaceBet={handlePlaceBet}
                onCancelBet={handleCancelBet}
                onCashout={handleCashout}
              />
              {!secondPanelOpen && (
                <button
                  type="button"
                  onClick={() => setSecondPanelOpen(true)}
                  aria-label="Show second bet panel"
                  title="Add second bet panel"
                  className="absolute top-2.5 right-2.5 w-5 h-5 rounded-full bg-[#28a909] hover:bg-[#30c20d] text-white flex items-center justify-center text-xs font-bold leading-none transition-colors cursor-pointer"
                >
                  +
                </button>
              )}
            </div>
            {secondPanelOpen && (
              <BetPanel
                slot={slot2}
                phase={phase}
                balance={balance}
                liveMultiplierRef={liveMultiplierRef}
                onUpdateSlot={updateSlot}
                onPlaceBet={handlePlaceBet}
                onCancelBet={handleCancelBet}
                onCashout={handleCashout}
                showCollapseIcon
                onCollapse={() => setSecondPanelOpen(false)}
              />
            )}
          </div>

          {/* Mobile / Tablet Bets Sidebar stacked cleanly below betting panels */}
          <div className="lg:hidden h-[360px] shrink-0">
            <BetsSidebar
              bets={bets}
              totalSimulatedBets={totalSimulatedBets}
              previousBets={previousBets}
              previousMultiplier={previousMultiplier}
              topWins={topWins}
              onOpenProvablyFair={() => setShowProvablyFair(true)}
            />
          </div>
        </main>

        {/* Right Live Chat Sidebar (desktop docked, mobile drawer) */}
        {chatOpen && (
          <>
            {/* Desktop side rail */}
            <div className="hidden lg:flex w-[290px] xl:w-[315px] shrink-0 flex-col min-h-0">
              <LiveChat
                messages={chatMessages}
                onlineCount={onlineCount}
                onSendMessage={handleSendMessage}
                onToggleLike={handleToggleLike}
                onClose={() => setChatOpen(false)}
              />
            </div>

            {/* Mobile/tablet overlay drawer */}
            <div
              className="lg:hidden fixed inset-0 z-40 bg-black/60 backdrop-blur-xs flex justify-end"
              onClick={() => setChatOpen(false)}
            >
              <div
                className="w-full max-w-[330px] h-full shadow-2xl"
                onClick={(e) => e.stopPropagation()}
              >
                <LiveChat
                  messages={chatMessages}
                  onlineCount={onlineCount}
                  onSendMessage={handleSendMessage}
                  onToggleLike={handleToggleLike}
                  onClose={() => setChatOpen(false)}
                />
              </div>
            </div>
          </>
        )}
      </div>

      {/* Modals */}
      {showHowToPlay && <HowToPlayModal onClose={() => setShowHowToPlay(false)} />}
      {showProvablyFair && (
        <ProvablyFairModal
          clientSeed={clientSeed}
          nextServerSeedHash={nextServerSeedHash}
          onUpdateClientSeed={setClientSeed}
          onClose={() => setShowProvablyFair(false)}
        />
      )}
      {selectedRound && (
        <RoundInfoModal round={selectedRound} onClose={() => setSelectedRound(null)} />
      )}
    </div>
  );
}
