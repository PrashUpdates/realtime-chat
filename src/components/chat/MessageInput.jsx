import { useEffect, useRef, useState } from 'react';
import { CornerDownLeft, Loader2, Send, Smile } from 'lucide-react';

const QUICK_EMOJIS = [ '👍', '🔥', '🚀', '❤️', '😂', '✅', '👀', '🎉' ];

export default function MessageInput({
  onSendMessage,
  disabled = false,
  placeholder = 'Type a message...',
}) {
  const [ content, setContent ] = useState('');
  const [ sending, setSending ] = useState(false);
  const [ showEmojiPicker, setShowEmojiPicker ] = useState(false);
  const textareaRef = useRef(null);
  const pickerRef = useRef(null);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 128)}px`;
  }, [ content ]);

  useEffect(() => {
    if (!showEmojiPicker) return;
    function handleOutsideClick(e) {
      if (pickerRef.current && !pickerRef.current.contains(e.target)) {
        setShowEmojiPicker(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [ showEmojiPicker ]);

  function handleInsertEmoji(emoji) {
    if (disabled || sending) return;
    const el = textareaRef.current;
    if (!el) {
      setContent((prev) => `${prev}${emoji}`);
      setShowEmojiPicker(false);
      return;
    }

    const start = el.selectionStart ?? content.length;
    const end = el.selectionEnd ?? content.length;
    const nextValue = `${content.slice(0, start)}${emoji}${content.slice(end)}`;
    setContent(nextValue);
    setShowEmojiPicker(false);

    requestAnimationFrame(() => {
      el.focus();
      const nextCursor = start + emoji.length;
      el.setSelectionRange(nextCursor, nextCursor);
    });
  }

  async function submitCurrentMessage() {
    const clean = content.trim();
    if (!clean || sending || disabled) return;

    setSending(true);
    setShowEmojiPicker(false);
    try {
      await onSendMessage(clean);
      setContent('');
      if (textareaRef.current) {
        textareaRef.current.style.height = 'auto';
      }
    } finally {
      setSending(false);
    }
  }

  function handleFormSubmit(e) {
    e.preventDefault();
    submitCurrentMessage();
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      submitCurrentMessage();
    }
  }

  const trimmedLength = content.trim().length;
  const canSend = !disabled && !sending && trimmedLength > 0;

  return (
    <form onSubmit={handleFormSubmit} className="relative w-full">
      {/* Quick Emoji Popover */}
      {showEmojiPicker && (
        <div
          ref={pickerRef}
          className="mx-auto mb-2 flex max-w-4xl items-center justify-between gap-1 rounded-2xl border border-slate-800 bg-[#0D1322]/95 px-3 py-2 shadow-xl backdrop-blur-md"
        >
          <div className="flex flex-wrap items-center gap-1">
            {QUICK_EMOJIS.map((emoji) => (
              <button
                key={emoji}
                type="button"
                onClick={() => handleInsertEmoji(emoji)}
                className="flex h-8 w-8 items-center justify-center rounded-xl text-base transition hover:scale-110 hover:bg-slate-800"
                title={`Insert ${emoji}`}
              >
                {emoji}
              </button>
            ))}
          </div>
          <span className="hidden text-[11px] text-slate-500 sm:inline">
            Quick reactions
          </span>
        </div>
      )}

      {/* Main Composer Card */}
      <div className="mx-auto flex max-w-4xl items-end gap-2 rounded-2xl border border-slate-800/90 bg-[#0D1322]/95 p-1.5 shadow-lg shadow-slate-950/50 transition focus-within:border-indigo-500/60 focus-within:ring-2 focus-within:ring-indigo-500/20">
        <button
          type="button"
          onClick={() => setShowEmojiPicker((prev) => !prev)}
          disabled={disabled || sending}
          title="Insert emoji"
          className={`flex h-[40px] w-[40px] shrink-0 items-center justify-center rounded-xl transition disabled:opacity-45 ${showEmojiPicker
              ? 'bg-indigo-500/20 text-indigo-300 ring-1 ring-indigo-500/40'
              : 'text-slate-400 hover:bg-slate-800/80 hover:text-amber-300'
            }`}
        >
          <Smile className="h-5 w-5" />
        </button>

        <textarea
          ref={textareaRef}
          rows={1}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={disabled || sending}
          placeholder={placeholder}
          className="max-h-32 min-h-[40px] flex-1 resize-none overflow-y-auto bg-transparent px-2 py-2.5 text-sm leading-5 text-slate-100 placeholder-slate-500 focus:outline-none disabled:opacity-50"
        />

        <button
          type="submit"
          disabled={!canSend}
          className="flex h-[40px] shrink-0 items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-3.5 text-xs font-semibold text-white shadow-sm shadow-indigo-600/30 transition hover:from-indigo-500 hover:to-violet-500 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40"
          title="Send message"
        >
          {sending ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Send className="h-4 w-4" />
          )}
          <span className="hidden sm:inline">
            {sending ? 'Sending' : 'Send'}
          </span>
        </button>
      </div>

      {/* Helper Bar Below Composer */}
      <div className="mx-auto mt-1.5 flex max-w-4xl items-center justify-between px-2 text-[11px] text-slate-500">
        <span className="inline-flex items-center gap-1">
          <CornerDownLeft className="h-3 w-3 text-slate-600" />
          <span>Enter to send · Shift + Enter for new line</span>
        </span>
        {content.length > 0 && (
          <span
            className={`font-mono ${content.length > 500 ? 'text-amber-400' : 'text-slate-500'
              }`}
          >
            {content.length} chars
          </span>
        )}
      </div>
    </form>
  );
}
