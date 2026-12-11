import { useState } from 'react';
import { Check, Copy, Pencil, Trash2, X } from 'lucide-react';

function formatTime(isoString) {
  if (!isoString) return '';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function getInitials(name = 'M') {
  const clean = String(name).replace(/^@/, '').trim();
  if (!clean) return 'M';
  const parts = clean.split(/[\s._-]+/).filter(Boolean);
  if (parts.length === 1) {
    return parts[ 0 ].slice(0, 2).toUpperCase();
  }
  return (parts[ 0 ][ 0 ] + parts[ 1 ][ 0 ]).toUpperCase();
}

function getAvatarColor(seed = '') {
  const colors = [
    'from-indigo-500 to-violet-600',
    'from-emerald-500 to-teal-600',
    'from-amber-500 to-orange-600',
    'from-sky-500 to-blue-600',
    'from-fuchsia-500 to-purple-600',
    'from-rose-500 to-pink-600',
  ];
  let hash = 0;
  const str = String(seed);
  for (let i = 0; i < str.length; i += 1) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0;
  }
  return colors[ Math.abs(hash) % colors.length ];
}

export default function MessageItem({
  message,
  currentUserId,
  onEditMessage,
  onDeleteMessage,
}) {
  const isOwn = message.sender_id === currentUserId;
  const [ isEditing, setIsEditing ] = useState(false);
  const [ draft, setDraft ] = useState(message.content || '');
  const [ saving, setSaving ] = useState(false);
  const [ copied, setCopied ] = useState(false);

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

  function handleEditKeyDown(e) {
    if (e.key === 'Escape') {
      e.preventDefault();
      handleCancelEdit();
    }
  }

  async function handleDelete() {
    setSaving(true);
    try {
      await onDeleteMessage(message.id);
    } finally {
      setSaving(false);
    }
  }

  async function handleCopy() {
    if (!message.content || message.is_deleted) return;
    try {
      await navigator.clipboard?.writeText(message.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  }

  const senderName = message.sender?.username || (isOwn ? 'You' : 'Member');
  const avatarGradient = getAvatarColor(message.sender_id || senderName);

  return (
    <div
      className={`group flex flex-col ${isOwn ? 'items-end' : 'items-start'
        } px-2 sm:px-3 py-1.5`}
    >
      {/* Sender, Timestamp & Edited Label */}
      <div
        className={`mb-1 flex items-center gap-2 text-[11px] text-slate-400 ${isOwn ? 'flex-row-reverse' : 'flex-row'
          }`}
      >
        {!isOwn && (
          <span
            className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-gradient-to-br text-[9px] font-bold text-white shadow-xs ${avatarGradient}`}
          >
            {getInitials(senderName)}
          </span>
        )}
        <span className="font-semibold text-slate-300">
          {isOwn ? `${senderName} (you)` : `@${senderName}`}
        </span>
        <span className="text-[10px] text-slate-500">
          {formatTime(message.created_at)}
        </span>
        {message.is_edited && !message.is_deleted && (
          <span className="rounded bg-slate-800/80 px-1.5 py-0.2 text-[10px] italic text-slate-400">
            edited
          </span>
        )}
      </div>

      {/* Bubble or Inline Edit Form */}
      <div
        className={`relative flex max-w-[85%] sm:max-w-lg items-center gap-1.5 ${isOwn ? 'flex-row' : 'flex-row-reverse'
          }`}
      >
        {/* Action Toolbar */}
        {!message.is_deleted && !isEditing && (
          <div className="flex items-center gap-0.5 rounded-xl border border-slate-800/90 bg-[#0D1322]/95 p-1 opacity-0 shadow-md backdrop-blur-xs transition-opacity duration-150 group-hover:opacity-100 focus-within:opacity-100">
            <button
              type="button"
              onClick={handleCopy}
              title={copied ? 'Copied!' : 'Copy message'}
              className="rounded-lg p-1 text-slate-400 transition hover:bg-slate-800 hover:text-slate-100"
            >
              {copied ? (
                <Check className="h-3.5 w-3.5 text-emerald-400" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
            </button>

            {isOwn && (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setDraft(message.content || '');
                    setIsEditing(true);
                  }}
                  disabled={saving}
                  title="Edit message"
                  className="rounded-lg p-1 text-slate-400 transition hover:bg-slate-800 hover:text-indigo-300 disabled:opacity-50"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={handleDelete}
                  disabled={saving}
                  title="Delete message"
                  className="rounded-lg p-1 text-slate-400 transition hover:bg-rose-500/15 hover:text-rose-400 disabled:opacity-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </>
            )}
          </div>
        )}

        {isEditing ? (
          <form
            onSubmit={handleSaveEdit}
            className="flex items-center gap-1.5 rounded-2xl border border-indigo-500/60 bg-[#0D1322] p-1.5 shadow-lg shadow-indigo-950/50"
          >
            <input
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={handleEditKeyDown}
              disabled={saving}
              autoFocus
              className="min-w-[160px] sm:min-w-[230px] bg-transparent px-2.5 py-1 text-sm text-slate-100 focus:outline-none"
            />
            <button
              type="submit"
              disabled={saving}
              title="Save edit"
              className="rounded-xl bg-indigo-600 p-1.5 text-white transition hover:bg-indigo-500 disabled:opacity-50"
            >
              <Check className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={handleCancelEdit}
              disabled={saving}
              title="Cancel (Esc)"
              className="rounded-xl bg-slate-800 p-1.5 text-slate-300 transition hover:bg-slate-700 disabled:opacity-50"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </form>
        ) : (
          <div
            className={`px-4 py-2.5 text-sm leading-relaxed break-words shadow-sm transition ${message.is_deleted
                ? 'rounded-2xl border border-slate-800/80 bg-slate-900/50 italic text-slate-500'
                : isOwn
                  ? 'rounded-2xl rounded-br-sm bg-gradient-to-br from-indigo-600 via-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-950/40'
                  : 'rounded-2xl rounded-bl-sm border border-slate-800/90 bg-[#12192C] text-slate-100'
              }`}
          >
            {message.is_deleted
              ? message.content || 'This message was deleted.'
              : message.content}
          </div>
        )}
      </div>
    </div>
  );
}
