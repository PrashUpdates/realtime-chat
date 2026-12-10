import { useState } from 'react';
import { Send } from 'lucide-react';

export default function MessageInput({
  onSendMessage,
  disabled = false,
  placeholder = 'Type a message...',
}) {
  const [content, setContent] = useState('');
  const [sending, setSending] = useState(false);

  async function submitCurrentMessage() {
    const clean = content.trim();
    if (!clean || sending || disabled) return;

    setSending(true);
    try {
      await onSendMessage(clean);
      setContent('');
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

  return (
    <form
      onSubmit={handleFormSubmit}
      className="border-t border-slate-800 bg-slate-900/70 p-3"
    >
      <div className="flex items-end gap-2 max-w-4xl mx-auto">
        <textarea
          rows={1}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={disabled || sending}
          placeholder={placeholder}
          className="flex-1 resize-none rounded-xl bg-slate-950 border border-slate-700 px-3.5 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 max-h-32"
        />
        <button
          type="submit"
          disabled={disabled || sending || !content.trim()}
          className="flex items-center justify-center rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 p-2.5 text-white transition shrink-0"
          title="Send message"
        >
          <Send className="w-4 h-4" />
        </button>
      </div>
    </form>
  );
}
