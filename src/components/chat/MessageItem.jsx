import { useState } from 'react';
import { Pencil, Trash2, Check, X } from 'lucide-react';

function formatTime(isoString) {
  if (!isoString) return '';
  const date = new Date(isoString);
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export default function MessageItem({
  message,
  currentUserId,
  onEditMessage,
  onDeleteMessage,
}) {
  const isOwn = message.sender_id === currentUserId;
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(message.content || '');
  const [saving, setSaving] = useState(false);

  async function handleSaveEdit(e) {
    e.preventDefault();
    const clean = draft.trim();
    if (!clean || clean === message.content) {
      setIsEditing(false);
      setDraft(message.content || '');
      return;
    }

    setSaving(true);
    try {
      await onEditMessage(message.id, clean);
      setIsEditing(false);
    } finally {
      setSaving(false);
    }
  }

  function handleCancelEdit() {
    setDraft(message.content || '');
    setIsEditing(false);
  }

  async function handleDelete() {
    setSaving(true);
    try {
      await onDeleteMessage(message.id);
    } finally {
      setSaving(false);
    }
  }

  const senderName = message.sender?.username || (isOwn ? 'You' : 'Member');

  return (
    <div
      className={`group flex flex-col ${
        isOwn ? 'items-end' : 'items-start'
      } px-4 py-1.5`}
    >
      <div className="flex items-center gap-2 mb-1 text-[11px] text-slate-400">
        <span className="font-medium text-slate-300">
          {isOwn ? `${senderName} (you)` : `@${senderName}`}
        </span>
        <span>{formatTime(message.created_at)}</span>
        {message.is_edited && !message.is_deleted && (
          <span className="italic text-slate-500">(edited)</span>
        )}
      </div>

      <div className="relative max-w-[75%] sm:max-w-lg">
        {isEditing ? (
          <form
            onSubmit={handleSaveEdit}
            className="flex items-center gap-1.5 bg-slate-900 border border-indigo-500/60 rounded-xl p-1.5"
          >
            <input
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              disabled={saving}
              autoFocus
              className="bg-transparent px-2 py-1 text-sm text-slate-100 focus:outline-none min-w-[180px]"
            />
            <button
              type="submit"
              disabled={saving}
              title="Save edit"
              className="p-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white disabled:opacity-50"
            >
              <Check className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={handleCancelEdit}
              disabled={saving}
              title="Cancel"
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 disabled:opacity-50"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </form>
        ) : (
          <div
            className={`rounded-2xl px-3.5 py-2 text-sm leading-relaxed break-words ${
              message.is_deleted
                ? 'bg-slate-900/60 border border-slate-800/80 italic text-slate-500'
                : isOwn
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-800 text-slate-100'
            }`}
          >
            {message.content}
          </div>
        )}

        {isOwn && !message.is_deleted && !isEditing && (
          <div
            className={`top-1/2 -translate-y-1/2 ${
              isOwn ? '-left-16' : '-right-16'
            } absolute hidden group-hover:flex items-center gap-1 bg-slate-900/95 border border-slate-800 rounded-lg p-1 shadow`}
          >
            <button
              type="button"
              onClick={() => setIsEditing(true)}
              disabled={saving}
              title="Edit message"
              className="p-1 rounded hover:bg-slate-800 text-slate-300 hover:text-white"
            >
              <Pencil className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={handleDelete}
              disabled={saving}
              title="Delete message"
              className="p-1 rounded hover:bg-slate-800 text-rose-400 hover:text-rose-300"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
