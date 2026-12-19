import { useState, useRef, useEffect } from 'react';
import { X, Send, Smile, Heart, ShieldCheck } from 'lucide-react';
import type { ChatMessage } from '../types/game';
import { formatMoney, formatMultiplier } from '../utils/format';
import { PlayerAvatar, hashUsernameToAvatarIndex } from './PlayerAvatar';

interface LiveChatProps {
  messages: ChatMessage[];
  onlineCount: number;
  onSendMessage: (text: string) => void;
  onToggleLike: (id: string) => void;
  onClose: () => void;
}

const EMOJIS = ['🔥', '🚀', '💰', '😎', '👏', '🎯', '✈️', '💎', '😍', '🙏', '💪', '⚡'];

export function LiveChat({
  messages,
  onlineCount,
  onSendMessage,
  onToggleLike,
  onClose,
}: LiveChatProps) {
  const [draft, setDraft] = useState('');
  const [emojiOpen, setEmojiOpen] = useState(false);
  const feedRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const el = feedRef.current;
    if (!el) return;
    const distFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    if (distFromBottom < 180) {
      el.scrollTop = el.scrollHeight;
    }
  }, [messages.length]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed) return;
    onSendMessage(trimmed.slice(0, 160));
    setDraft('');
    setEmojiOpen(false);
    setTimeout(() => {
      if (feedRef.current) {
        feedRef.current.scrollTop = feedRef.current.scrollHeight;
      }
    }, 30);
  };

  return (
    <aside className="flex flex-col h-full min-h-0 bg-[#18191b] border-l border-[#242529]">
      {/* Framed rounded pill header matching screenshot */}
      <div className="p-2 pb-1.5 shrink-0">
        <div className="h-12 rounded-[14px] bg-[#1e1f22] border border-[#34363c] px-2.5 flex items-center justify-between">
          <div
            title="Live Chat"
            className="w-8 h-8 rounded-full bg-[#2e3035] flex items-center justify-center text-[#9ca0a8] font-bold italic text-sm select-none"
          >
            i
          </div>

          <div className="flex items-center gap-1.5 text-[13px]">
            <span className="text-[#9ca0a8]">Online:</span>
            <span className="font-bold text-[#4ae024] tabular-nums">{onlineCount}</span>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close live chat"
            className="w-8 h-8 rounded-full bg-[#2e3035] hover:bg-[#3b3e45] flex items-center justify-center text-[#b0b4bc] hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4 stroke-[2.2]" />
          </button>
        </div>
      </div>

      {/* Scrollable Message Feed */}
      <div
        ref={feedRef}
        className="flex-1 min-h-0 overflow-y-auto no-scrollbar px-2 py-1 flex flex-col gap-2.5"
      >
        {messages.map((msg) =>
          msg.winShare ? (
            /* Exact Plum-Purple Bot Ticket Win Card matching screenshot */
            <div key={msg.id} className="animate-chat-in flex items-end gap-1.5">
              {/* Left Blue B Avatar + overlapping green Bot badge */}
              <div className="flex flex-col items-center shrink-0 mb-0.5 w-8">
                <div
                  className="w-8 h-8 rounded-full flex items-center justify-center text-[15px] font-extrabold select-none"
                  style={{
                    backgroundColor: msg.isUser ? '#28a909' : '#0a88f5',
                    color: msg.isUser ? '#ffffff' : '#082644',
                  }}
                >
                  {msg.isUser ? msg.avatarInitial : 'B'}
                </div>
                {!msg.isUser && (
                  <span className="-mt-1.5 px-1.5 py-[1px] rounded-full bg-[#28a909] text-[9px] font-bold text-white leading-tight shadow-sm">
                    Bot
                  </span>
                )}
              </div>

              {/* Rich Plum Outer Card */}
              <div className="flex-1 min-w-0 rounded-[12px] bg-[#531a58] px-3 pt-2 pb-2.5 flex flex-col">
                <div className="flex items-center gap-2 text-[11px] leading-tight">
                  <span className="font-semibold text-[#5ea2ff] truncate">
                    {msg.isUser ? msg.username : 'captain'}
                  </span>
                  <span className="text-[#a58aa8] tabular-nums shrink-0">
                    {msg.timestamp}
                  </span>
                </div>

                {msg.text && (
                  <div className="text-[13px] font-medium text-white leading-snug mt-0.5 mb-2">
                    {msg.text}
                  </div>
                )}

                {/* Inner Dark Plum Ticket Card with Left/Right Semicircle Notches */}
                <div className="relative rounded-[10px] bg-[#2d0c31] px-3 py-2.5 flex flex-col gap-2">
                  {/* Top: User Avatar + Name + Green Verified Shield */}
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <PlayerAvatar
                        index={hashUsernameToAvatarIndex(msg.username)}
                        size="lg"
                        ringClassName="ring-1 ring-white/10"
                      />
                      <span className="text-[13px] font-bold text-white truncate">
                        {msg.username}
                      </span>
                    </div>
                    <ShieldCheck className="w-4.5 h-4.5 text-[#28a909] fill-[#28a909]/20 shrink-0" />
                  </div>

                  {/* Middle: Cashed out / Win (left-aligned column 2 matching screenshot!) */}
                  <div className="grid grid-cols-2 gap-3 pt-0.5">
                    <div>
                      <div className="text-[11px] text-[#9b84a0] leading-tight">
                        Cashed out:
                      </div>
                      <div className="text-[13px] font-bold text-[#e600c4] tabular-nums leading-tight mt-0.5">
                        {formatMultiplier(msg.winShare.cashedOut)}
                      </div>
                    </div>
                    <div>
                      <div className="text-[11px] text-[#9b84a0] leading-tight">Win:</div>
                      <div className="text-[13px] font-bold text-[#3ce016] tabular-nums leading-tight mt-0.5">
                        {formatMoney(msg.winShare.winAmount)} INR
                      </div>
                    </div>
                  </div>

                  {/* Ticket Divider with Left/Right Punch-Out Notches + Centered Mini Aviator Plane */}
                  <div className="relative flex items-center gap-2 py-0.5">
                    <span
                      aria-hidden="true"
                      className="w-3 h-3 rounded-full bg-[#531a58] absolute -left-[18px] top-1/2 -translate-y-1/2"
                    />
                    <span
                      aria-hidden="true"
                      className="w-3 h-3 rounded-full bg-[#531a58] absolute -right-[18px] top-1/2 -translate-y-1/2"
                    />
                    <div className="h-px flex-1 bg-[#6c4472]/60" />
                    <svg
                      viewBox="0 0 42 18"
                      className="w-7 h-3 text-[#7c5c82] shrink-0"
                      fill="none"
                      aria-hidden="true"
                    >
                      <path
                        d="M3 13 L6 6 L10 6 L13 9 L24 7 L28 3 L33 3 L36 6 L40 5 L39 10 L35 12 L4 14 Z"
                        stroke="currentColor"
                        strokeWidth="1.2"
                        strokeLinejoin="round"
                      />
                      <path d="M13 10 L19 5 L27 6 L24 10 Z" stroke="currentColor" strokeWidth="1" />
                      <path d="M4 15 Q20 14 38 11" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" />
                    </svg>
                    <div className="h-px flex-1 bg-[#6c4472]/60" />
                  </div>

                  {/* Bottom: Round / Bet (left-aligned column 2 matching screenshot!) */}
                  <div className="grid grid-cols-2 gap-3 pb-0.5">
                    <div>
                      <div className="text-[11px] text-[#9b84a0] leading-tight">Round:</div>
                      <div className="text-[13px] font-bold text-white tabular-nums leading-tight mt-0.5">
                        {formatMultiplier(msg.winShare.roundMultiplier)}
                      </div>
                    </div>
                    <div>
                      <div className="text-[11px] text-[#9b84a0] leading-tight">Bet:</div>
                      <div className="text-[13px] font-bold text-white tabular-nums leading-tight mt-0.5">
                        {formatMoney(msg.winShare.betAmount)} INR
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right-Edge Solid Heart Like Toggle (hides count when 0 matching screenshot!) */}
              <button
                type="button"
                onClick={() => onToggleLike(msg.id)}
                className="flex flex-col items-center justify-center gap-0.5 shrink-0 self-center w-5 transition-colors cursor-pointer"
                aria-label="Like message"
              >
                <Heart
                  className={`w-4 h-4 transition-colors ${
                    msg.likedByMe
                      ? 'fill-[#e50539] text-[#e50539]'
                      : 'fill-[#56585e] text-[#56585e] hover:fill-[#83868f] hover:text-[#83868f]'
                  }`}
                />
                {msg.likes > 0 && (
                  <span className="text-[11px] text-[#8d9096] tabular-nums leading-none">
                    {msg.likes}
                  </span>
                )}
              </button>
            </div>
          ) : (
            /* Regular compact dark chat bubble with right heart icon */
            <div key={msg.id} className="animate-chat-in flex items-end gap-1.5">
              <PlayerAvatar
                index={msg.isUser ? 1 : hashUsernameToAvatarIndex(msg.username)}
                size="md"
              />

              <div
                className={`flex-1 min-w-0 rounded-[12px] px-3 py-2 ${
                  msg.isUser ? 'bg-[#202630]' : 'bg-[#25262a]'
                }`}
              >
                <div className="flex items-center gap-2 text-[11px] leading-tight">
                  <span
                    className={`font-semibold truncate ${
                      msg.isUser ? 'text-[#4ae024]' : 'text-[#8c9099]'
                    }`}
                  >
                    {msg.username}
                  </span>
                  <span className="text-[#6e7178] shrink-0 tabular-nums">
                    {msg.timestamp}
                  </span>
                </div>
                <p className="text-[13px] text-white leading-snug break-words mt-0.5">
                  {msg.text}
                </p>
              </div>

              <button
                type="button"
                onClick={() => onToggleLike(msg.id)}
                className="flex flex-col items-center justify-center gap-0.5 shrink-0 self-center w-5 transition-colors cursor-pointer"
                aria-label="Like message"
              >
                <Heart
                  className={`w-4 h-4 transition-colors ${
                    msg.likedByMe
                      ? 'fill-[#e50539] text-[#e50539]'
                      : 'fill-[#56585e] text-[#56585e] hover:fill-[#83868f] hover:text-[#83868f]'
                  }`}
                />
                {msg.likes > 0 && (
                  <span className="text-[11px] text-[#8d9096] tabular-nums leading-none">
                    {msg.likes}
                  </span>
                )}
              </button>
            </div>
          )
        )}
      </div>

      {/* Exact Rounded Bordered Composer Box matching screenshot */}
      <div className="relative p-2 pt-1.5 shrink-0">
        {emojiOpen && (
          <div className="animate-modal-pop absolute bottom-[88px] left-2 p-2 rounded-xl bg-[#25262a] border border-[#3a3c42] shadow-xl grid grid-cols-6 gap-1 z-30">
            {EMOJIS.map((em) => (
              <button
                key={em}
                type="button"
                onClick={() => {
                  setDraft((d) => (d + em).slice(0, 160));
                  inputRef.current?.focus();
                }}
                className="w-8 h-8 rounded-lg hover:bg-[#34363c] flex items-center justify-center text-base cursor-pointer transition-colors"
              >
                {em}
              </button>
            ))}
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="rounded-[14px] bg-[#1e1f22] border border-[#34363c] focus-within:border-[#4b4e57] px-3.5 py-2.5 flex flex-col gap-2.5 transition-colors"
        >
          <input
            ref={inputRef}
            type="text"
            value={draft}
            maxLength={160}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Your message..."
            className="w-full bg-transparent text-[13px] text-white placeholder:text-[#7c7f86] focus:outline-none"
          />

          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => setEmojiOpen((o) => !o)}
              aria-label="Insert emoji"
              className="text-[#9ca0a8] hover:text-white transition-colors cursor-pointer"
            >
              <Smile className="w-5 h-5" />
            </button>

            <span className="text-[12px] text-[#9ca0a8] tabular-nums select-none">
              <span className="text-[10px] mr-0.5 text-[#7c7f86]">AA</span>
              {160 - draft.length}
            </span>

            <button
              type="submit"
              disabled={!draft.trim()}
              aria-label="Send message"
              className={`transition-colors cursor-pointer disabled:cursor-default ${
                draft.trim()
                  ? 'text-[#4ae024] hover:text-[#65f241]'
                  : 'text-[#9ca0a8] hover:text-white'
              }`}
            >
              <Send className="w-4.5 h-4.5" />
            </button>
          </div>
        </form>
      </div>
    </aside>
  );
}
