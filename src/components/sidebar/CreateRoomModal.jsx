import { useEffect, useState } from 'react';
import { X, Hash, MessageSquare } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../context/AuthContext';

export default function CreateRoomModal({
  isOpen,
  initialMode = 'channel',
  onClose,
  onCreateChannel,
  onStartDirectRoom,
}) {
  const { user } = useAuth();
  const [mode, setMode] = useState(initialMode);
  const [channelName, setChannelName] = useState('');
  const [users, setUsers] = useState([]);
  const [selectedUserId, setSelectedUserId] = useState('');
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    setMode(initialMode);
    setErrorMsg('');
    setChannelName('');
    setSelectedUserId('');
  }, [initialMode, isOpen]);

  useEffect(() => {
    if (!isOpen || mode !== 'dm') return;

    let active = true;
    async function loadUsers() {
      setLoadingUsers(true);
      const { data, error } = await supabase
        .from('profiles')
        .select('id, username, avatar_url')
        .order('username', { ascending: true });

      if (!active) return;
      if (error) {
        setErrorMsg(error.message);
      } else {
        const filtered = (data || []).filter((p) => p.id !== user?.id);
        setUsers(filtered);
        if (filtered.length > 0) {
          setSelectedUserId(filtered[0].id);
        }
      }
      setLoadingUsers(false);
    }

    loadUsers();
    return () => {
      active = false;
    };
  }, [isOpen, mode, user?.id]);

  if (!isOpen) return null;

  async function handleSubmit(e) {
    e.preventDefault();
    setErrorMsg('');
    setSubmitting(true);

    try {
      if (mode === 'channel') {
        const created = await onCreateChannel(channelName);
        onClose(created?.id);
      } else {
        const dmRoom = await onStartDirectRoom(selectedUserId);
        onClose(dmRoom?.id);
      }
    } catch (err) {
      setErrorMsg(err?.message || 'Could not create room.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
      <div className="w-full max-w-md rounded-2xl bg-slate-900 border border-slate-800 p-5 text-slate-100 shadow-2xl">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">Create New Conversation</h2>
          <button
            type="button"
            onClick={() => onClose(null)}
            className="p-1 rounded-lg text-slate-400 hover:bg-slate-800 hover:text-slate-200"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-slate-950 border border-slate-800 mb-4">
          <button
            type="button"
            onClick={() => setMode('channel')}
            className={`flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-medium transition ${
              mode === 'channel'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Hash className="w-3.5 h-3.5" />
            Channel
          </button>
          <button
            type="button"
            onClick={() => setMode('dm')}
            className={`flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-medium transition ${
              mode === 'dm'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5" />
            Direct Message
          </button>
        </div>

        {errorMsg && (
          <div className="mb-3 rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-xs text-red-300">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'channel' ? (
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Channel Name
              </label>
              <input
                type="text"
                value={channelName}
                onChange={(e) => setChannelName(e.target.value)}
                placeholder="e.g. general, javascript-help"
                className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500"
              />
            </div>
          ) : (
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Select User
              </label>
              {loadingUsers ? (
                <p className="text-xs text-slate-400 py-2">Loading users...</p>
              ) : users.length === 0 ? (
                <p className="text-xs text-slate-400 py-2">
                  No other users found yet.
                </p>
              ) : (
                <select
                  value={selectedUserId}
                  onChange={(e) => setSelectedUserId(e.target.value)}
                  className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-indigo-500"
                >
                  {users.map((u) => (
                    <option key={u.id} value={u.id}>
                      @{u.username}
                    </option>
                  ))}
                </select>
              )}
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => onClose(null)}
              className="px-3.5 py-2 rounded-lg text-xs font-medium bg-slate-800 text-slate-300 hover:bg-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting || (mode === 'dm' && !selectedUserId)}
              className="px-4 py-2 rounded-lg text-xs font-medium bg-indigo-600 text-white hover:bg-indigo-500 disabled:opacity-50"
            >
              {submitting
                ? 'Creating...'
                : mode === 'channel'
                  ? 'Create Channel'
                  : 'Start Chat'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
