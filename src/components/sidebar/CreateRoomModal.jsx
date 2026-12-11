import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Hash,
  MessageSquare,
  Search,
  Sparkles,
  UserPlus,
  X,
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../context/AuthContext';

const SUGGESTED_CHANNELS = [ 'general', 'random', 'dev-help', 'announcements' ];

function getUserInitials(name = 'U') {
  return (
    String(name)
      .replace(/^@/, '')
      .split(/[\s._-]+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[ 0 ]?.toUpperCase())
      .join('') || 'U'
  );
}

export default function CreateRoomModal({
  isOpen,
  initialMode = 'channel',
  onClose,
  onCreateChannel,
  onStartDirectRoom,
}) {
  const { user } = useAuth();
  const [ mode, setMode ] = useState(initialMode);
  const [ channelName, setChannelName ] = useState('');
  const [ users, setUsers ] = useState([]);
  const [ userSearch, setUserSearch ] = useState('');
  const [ selectedUserId, setSelectedUserId ] = useState('');
  const [ loadingUsers, setLoadingUsers ] = useState(false);
  const [ submitting, setSubmitting ] = useState(false);
  const [ errorMsg, setErrorMsg ] = useState('');

  useEffect(() => {
    setMode(initialMode);
    setErrorMsg('');
    setChannelName('');
    setUserSearch('');
    setSelectedUserId('');
  }, [ initialMode, isOpen ]);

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
          setSelectedUserId(filtered[ 0 ].id);
        }
      }
      setLoadingUsers(false);
    }

    loadUsers();
    return () => {
      active = false;
    };
  }, [ isOpen, mode, user?.id ]);

  const filteredUsers = useMemo(() => {
    const q = userSearch.trim().toLowerCase();
    if (!q) return users;
    return users.filter((u) => (u.username || '').toLowerCase().includes(q));
  }, [ users, userSearch ]);

  if (!isOpen) return null;

  async function handleSubmit(e) {
    e.preventDefault();
    setErrorMsg('');
    setSubmitting(true);

    try {
      if (mode === 'channel') {
        const cleaned = channelName.trim();
        if (!cleaned) {
          setErrorMsg('Please enter a channel name.');
          setSubmitting(false);
          return;
        }
        const created = await onCreateChannel(cleaned);
        onClose(created?.id);
      } else {
        if (!selectedUserId) {
          setErrorMsg('Please select a user to start a direct chat.');
          setSubmitting(false);
          return;
        }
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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-xs">
      <div className="w-full max-w-md overflow-hidden rounded-2xl border border-slate-800 bg-[#0D1322] text-slate-100 shadow-2xl ring-1 ring-white/5">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-slate-800/90 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-500/15 text-indigo-400 ring-1 ring-indigo-500/30">
              <Sparkles className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-white">
                Create New Conversation
              </h2>
              <p className="text-xs text-slate-400">
                Start a team channel or a direct chat
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onClose(null)}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-slate-200"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-5">
          {/* Mode Switcher */}
          <div className="mb-4 grid grid-cols-2 gap-1.5 rounded-xl border border-slate-800/90 bg-slate-950/90 p-1">
            <button
              type="button"
              onClick={() => {
                setMode('channel');
                setErrorMsg('');
              }}
              className={`flex items-center justify-center gap-2 rounded-lg py-2 text-xs font-medium transition ${mode === 'channel'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'
                }`}
            >
              <Hash className="h-3.5 w-3.5" />
              <span>Channel</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('dm');
                setErrorMsg('');
              }}
              className={`flex items-center justify-center gap-2 rounded-lg py-2 text-xs font-medium transition ${mode === 'dm'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'
                }`}
            >
              <MessageSquare className="h-3.5 w-3.5" />
              <span>Direct Message</span>
            </button>
          </div>

          {errorMsg && (
            <div className="mb-4 rounded-xl border border-rose-500/40 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-300">
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'channel' ? (
              <div className="space-y-3">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-300">
                    Channel Name
                  </label>
                  <div className="relative">
                    <Hash className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                    <input
                      type="text"
                      value={channelName}
                      onChange={(e) => setChannelName(e.target.value)}
                      placeholder="e.g. general, javascript-help"
                      className="w-full rounded-xl border border-slate-700/90 bg-slate-950/90 py-2.5 pl-9 pr-3.5 text-sm text-slate-100 placeholder-slate-500 transition focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/40 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <p className="mb-1.5 text-[11px] font-medium text-slate-400">
                    Quick suggestions:
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {SUGGESTED_CHANNELS.map((name) => (
                      <button
                        key={name}
                        type="button"
                        onClick={() => setChannelName(name)}
                        className={`rounded-lg border px-2.5 py-1 text-xs transition ${channelName === name
                            ? 'border-indigo-500/60 bg-indigo-500/20 text-indigo-200'
                            : 'border-slate-800 bg-slate-900/80 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                          }`}
                      >
                        #{name}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-2.5">
                <label className="block text-xs font-medium text-slate-300">
                  Select User
                </label>

                {loadingUsers ? (
                  <div className="space-y-2 py-2">
                    <div className="h-9 animate-pulse rounded-xl bg-slate-800/70" />
                    <div className="h-9 animate-pulse rounded-xl bg-slate-800/70" />
                  </div>
                ) : users.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-slate-800 bg-slate-950/60 p-4 text-center">
                    <UserPlus className="mx-auto mb-1.5 h-5 w-5 text-slate-500" />
                    <p className="text-xs text-slate-400">
                      No other users found yet.
                    </p>
                  </div>
                ) : (
                  <>
                    <div className="relative">
                      <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
                      <input
                        type="text"
                        value={userSearch}
                        onChange={(e) => setUserSearch(e.target.value)}
                        placeholder="Search username..."
                        className="w-full rounded-xl border border-slate-800 bg-slate-950/90 py-2 pl-8 pr-3 text-xs text-slate-100 placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
                      />
                    </div>

                    <div className="max-h-44 space-y-1 overflow-y-auto rounded-xl border border-slate-800/90 bg-slate-950/70 p-1.5">
                      {filteredUsers.length === 0 ? (
                        <p className="py-3 text-center text-xs text-slate-500">
                          No matching user found.
                        </p>
                      ) : (
                        filteredUsers.map((u) => {
                          const isSelected = u.id === selectedUserId;
                          return (
                            <button
                              key={u.id}
                              type="button"
                              onClick={() => setSelectedUserId(u.id)}
                              className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs transition ${isSelected
                                  ? 'bg-indigo-600/20 text-white ring-1 ring-indigo-500/40'
                                  : 'text-slate-300 hover:bg-slate-800/70'
                                }`}
                            >
                              <div className="flex items-center gap-2.5 min-w-0">
                                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 text-[11px] font-bold text-white">
                                  {getUserInitials(u.username)}
                                </div>
                                <span className="truncate font-medium">
                                  @{u.username}
                                </span>
                              </div>
                              {isSelected && (
                                <Check className="h-4 w-4 shrink-0 text-indigo-400" />
                              )}
                            </button>
                          );
                        })
                      )}
                    </div>
                  </>
                )}
              </div>
            )}

            <div className="flex justify-end gap-2 border-t border-slate-800/80 pt-4">
              <button
                type="button"
                onClick={() => onClose(null)}
                className="rounded-xl border border-slate-700/80 bg-slate-800/80 px-4 py-2 text-xs font-medium text-slate-300 transition hover:bg-slate-800 hover:text-white"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={
                  submitting ||
                  (mode === 'channel' && !channelName.trim()) ||
                  (mode === 'dm' && !selectedUserId)
                }
                className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-sm shadow-indigo-600/30 transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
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
    </div>
  );
}
