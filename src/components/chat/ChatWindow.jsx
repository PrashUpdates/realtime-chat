import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowDown,
  Hash,
  Menu,
  MessageSquare,
  Radio,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useMessages } from '../../hooks/useMessages';
import MessageItem from './MessageItem';
import MessageInput from './MessageInput';

const QUICK_STARTERS = [
  'Say hello! 👋',
  'Any updates on this?',
  'Ready when you are!',
];

function formatDateBadge(dateInput) {
  if (!dateInput) return 'Today';
  const parsed = new Date(dateInput);
  if (Number.isNaN(parsed.getTime())) return 'Today';

  const now = new Date();
  const isSameDay =
    parsed.getFullYear() === now.getFullYear() &&
    parsed.getMonth() === now.getMonth() &&
    parsed.getDate() === now.getDate();

  if (isSameDay) return 'Today';

  return parsed.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: parsed.getFullYear() !== now.getFullYear() ? 'numeric' : undefined,
  });
}

function getDateKey(msg) {
  const raw = msg?.created_at || msg?.createdAt;
  if (!raw) return 'today';
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return 'today';
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
}

export default function ChatWindow({ room, onOpenSidebar }) {
  const { user } = useAuth();
  const {
    messages,
    loading,
    error,
    sendMessage,
    editMessage,
    deleteMessage,
  } = useMessages(room?.id);

  const listRef = useRef(null);
  const bottomRef = useRef(null);
  const [ showScrollButton, setShowScrollButton ] = useState(false);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    setShowScrollButton(false);
  }, [ messages.length, room?.id ]);

  function handleListScroll() {
    const el = listRef.current;
    if (!el) return;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    setShowScrollButton(distanceFromBottom > 180);
  }

  function scrollToBottom() {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    setShowScrollButton(false);
  }

  const groupedMessages = useMemo(() => {
    const items = [];
    let prevDateKey = null;
    let prevSenderId = null;

    for (const msg of messages || []) {
      const currentDateKey = getDateKey(msg);
      const currentSenderId = msg?.user_id || msg?.sender_id || msg?.user?.id || null;
      const showDateDivider = currentDateKey !== prevDateKey;
      const isGroupedWithPrev =
        !showDateDivider &&
        currentSenderId !== null &&
        currentSenderId === prevSenderId;

      items.push({
        msg,
        showDateDivider,
        dateLabel: formatDateBadge(msg?.created_at || msg?.createdAt),
        isGroupedWithPrev,
      });

      prevDateKey = currentDateKey;
      prevSenderId = currentSenderId;
    }

    return items;
  }, [ messages ]);

  // जब कोई रूम/चैनल सिलेक्ट न हो
  if (!room) {
    return (
      <div className="relative flex h-full w-full flex-1 flex-col bg-[#070B14] text-slate-300">
        {/* मोबाइल पर साइडबार खोलने के लिए टॉप बार */}
        <div className="flex h-14 shrink-0 items-center justify-between border-b border-slate-800/85 bg-[#0C1220]/90 px-4 backdrop-blur-md md:hidden">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onOpenSidebar}
              className="rounded-xl border border-slate-800 bg-slate-900 p-2 text-slate-200 transition hover:border-slate-700 hover:bg-slate-800"
              title="Open rooms"
            >
              <Menu className="h-4 w-4" />
            </button>
            <span className="text-sm font-semibold text-slate-100">
              Conversations
            </span>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-400 ring-1 ring-emerald-500/25">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            Live
          </span>
        </div>

        <div className="flex flex-1 flex-col items-center justify-center p-6 text-center">
          <div className="relative mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500/20 to-violet-500/15 text-indigo-400 ring-1 ring-indigo-500/30 shadow-lg shadow-indigo-950/50">
            <MessageSquare className="h-7 w-7" />
            <Sparkles className="absolute -right-1.5 -top-1.5 h-4 w-4 text-amber-400" />
          </div>
          <h2 className="text-lg font-semibold tracking-tight text-white">
            Select a channel or direct message
          </h2>
          <p className="mt-2 max-w-sm text-xs leading-relaxed text-slate-400 sm:text-sm">
            Pick a room from the sidebar or start a new conversation to begin
            chatting in real time.
          </p>
        </div>
      </div>
    );
  }

  const roomTitle = room.is_direct
    ? `@${String(room.displayName || '').replace(/^@/, '')}`
    : `# ${room.displayName || 'channel'}`;

  return (
    <div className="relative flex h-full min-w-0 flex-1 flex-col overflow-hidden bg-[#070B14] text-slate-100">
      {/* Sticky Top Header */}
      <header className="z-10 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-slate-800/85 bg-[#0C1220]/90 px-4 backdrop-blur-md sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          {onOpenSidebar && (
            <button
              type="button"
              onClick={onOpenSidebar}
              className="rounded-xl border border-slate-800 bg-slate-900/90 p-2 text-slate-200 transition hover:border-slate-700 hover:bg-slate-800 md:hidden"
              title="Open rooms"
            >
              <Menu className="h-4 w-4" />
            </button>
          )}

          <div
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ring-1 ${room.is_direct
                ? 'bg-emerald-500/15 text-emerald-400 ring-emerald-500/30'
                : 'bg-indigo-500/15 text-indigo-400 ring-indigo-500/30'
              }`}
          >
            {room.is_direct ? (
              <MessageSquare className="h-4 w-4" />
            ) : (
              <Hash className="h-4 w-4" />
            )}
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h2 className="truncate text-sm font-semibold text-white sm:text-base">
                {roomTitle}
              </h2>
              <span className="hidden items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-medium text-emerald-400 ring-1 ring-emerald-500/25 sm:inline-flex">
                <Radio className="h-2.5 w-2.5" />
                Realtime
              </span>
            </div>
            <p className="truncate text-[11px] text-slate-400">
              {room.is_direct
                ? 'Direct real-time conversation'
                : 'Team channel • Instant message sync'}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <span className="rounded-full border border-slate-800 bg-slate-900/90 px-3 py-1 text-[11px] font-medium text-slate-300">
            {messages.length} {messages.length === 1 ? 'message' : 'messages'}
          </span>
        </div>
      </header>

      {/* Scrollable Message List */}
      <div
        ref={listRef}
        onScroll={handleListScroll}
        className="flex-1 overflow-y-auto px-3 py-4 sm:px-6"
      >
        {loading ? (
          <div className="flex h-full flex-col items-center justify-center gap-3 text-slate-400">
            <div className="h-7 w-7 animate-spin rounded-full border-2 border-indigo-500 border-t-transparent" />
            <p className="text-xs font-medium tracking-wide text-slate-400">
              Loading messages...
            </p>
          </div>
        ) : error ? (
          <div className="mx-auto my-6 flex max-w-lg items-start gap-3 rounded-2xl border border-rose-500/40 bg-rose-500/10 p-4 text-sm text-rose-200">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
            <div className="min-w-0 flex-1">
              <p className="font-semibold text-rose-200">
                Could not load messages
              </p>
              <p className="mt-0.5 text-xs text-rose-300/90">{error}</p>
            </div>
          </div>
        ) : groupedMessages.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center px-4 py-12 text-center">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-900/90 text-indigo-400 ring-1 ring-slate-800 shadow-md">
              {room.is_direct ? (
                <MessageSquare className="h-6 w-6" />
              ) : (
                <Hash className="h-6 w-6" />
              )}
            </div>
            <p className="text-base font-semibold text-white">
              {room.is_direct
                ? `Start chatting with @${String(room.displayName || '').replace(/^@/, '')}`
                : `Welcome to #${room.displayName || 'channel'}`}
            </p>
            <p className="mt-1.5 max-w-xs text-xs text-slate-400">
              No messages yet. Send the first message or tap a quick starter below.
            </p>

            {typeof sendMessage === 'function' && (
              <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
                {QUICK_STARTERS.map((starter) => (
                  <button
                    key={starter}
                    type="button"
                    onClick={() => sendMessage(starter)}
                    className="rounded-full border border-slate-800 bg-slate-900/80 px-3.5 py-1.5 text-xs font-medium text-slate-300 transition hover:border-indigo-500/50 hover:bg-indigo-500/15 hover:text-white"
                  >
                    {starter}
                  </button>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="mx-auto flex w-full max-w-4xl flex-col space-y-1">
            {groupedMessages.map(({ msg, showDateDivider, dateLabel, isGroupedWithPrev }) => (
              <div key={msg.id}>
                {showDateDivider && (
                  <div className="my-4 flex items-center gap-3">
                    <div className="h-px flex-1 bg-slate-800/80" />
                    <span className="rounded-full border border-slate-800 bg-slate-900/90 px-3 py-0.5 text-[11px] font-medium text-slate-400">
                      {dateLabel}
                    </span>
                    <div className="h-px flex-1 bg-slate-800/80" />
                  </div>
                )}

                <div className={isGroupedWithPrev ? 'mt-0.5' : 'mt-2.5'}>
                  <MessageItem
                    message={msg}
                    currentUserId={user?.id}
                    onEditMessage={editMessage}
                    onDeleteMessage={deleteMessage}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Floating Scroll to Bottom Button */}
      {showScrollButton && (
        <button
          type="button"
          onClick={scrollToBottom}
          title="Scroll to latest message"
          className="absolute bottom-24 right-5 z-20 inline-flex items-center gap-1.5 rounded-full border border-indigo-500/40 bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white shadow-lg shadow-indigo-950/70 transition hover:bg-indigo-500"
        >
          <ArrowDown className="h-3.5 w-3.5" />
          <span>Latest</span>
        </button>
      )}

      {/* Bottom Message Input */}
      <div className="z-10 shrink-0 border-t border-slate-800/85 bg-[#0C1220]/90 px-3 py-3 backdrop-blur-md sm:px-6">
        <div className="mx-auto w-full max-w-4xl">
          <MessageInput
            onSendMessage={sendMessage}
            placeholder={
              room.is_direct
                ? `Message @${String(room.displayName || '').replace(/^@/, '')}...`
                : `Message #${room.displayName || 'channel'}...`
            }
          />
        </div>
      </div>
    </div>
  );
}
