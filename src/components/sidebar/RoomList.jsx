import { useMemo, useState } from 'react';
import {
  ChevronDown,
  ChevronRight,
  Hash,
  Lock,
  MessageSquare,
  MessageSquarePlus,
  Plus,
  Sparkles,
  UserCheck,
  Users,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

function getChannelLabel(room) {
  return room?.Name || room?.name || room?.title || 'untitled-channel';
}

function getDirectLabel(room) {
  return (
    room?.displayName ||
    room?.otherUser?.username ||
    room?.other_user?.username ||
    room?.Name ||
    room?.name ||
    'Direct Chat'
  );
}

function getInitials(text = 'U') {
  const clean = String(text).replace(/^[@#]/, '').trim();
  if (!clean) return 'U';
  const parts = clean.split(/[\s._-]+/).filter(Boolean);
  if (parts.length === 1) {
    return parts[ 0 ].slice(0, 2).toUpperCase();
  }
  return (parts[ 0 ][ 0 ] + parts[ 1 ][ 0 ]).toUpperCase();
}

function getAvatarGradient(seed = '') {
  const gradients = [
    'from-indigo-500 via-indigo-600 to-violet-600',
    'from-emerald-500 via-teal-600 to-cyan-600',
    'from-amber-500 via-orange-600 to-rose-600',
    'from-sky-500 via-blue-600 to-indigo-600',
    'from-fuchsia-500 via-purple-600 to-pink-600',
    'from-rose-500 via-pink-600 to-purple-600',
  ];
  let hash = 0;
  const str = String(seed);
  for (let i = 0; i < str.length; i += 1) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0;
  }
  return gradients[ Math.abs(hash) % gradients.length ];
}

function RoomListSkeleton() {
  return (
    <div className="space-y-5 px-3 py-4">
      {[ 1, 2 ].map((section) => (
        <div key={section} className="space-y-2">
          <div className="flex items-center justify-between px-2">
            <div className="h-3 w-24 animate-pulse rounded bg-slate-800" />
            <div className="h-4 w-4 animate-pulse rounded bg-slate-800" />
          </div>
          <div className="space-y-1.5">
            {[ 1, 2, 3 ].map((row) => (
              <div
                key={row}
                className="flex animate-pulse items-center gap-2.5 rounded-xl border border-slate-800/60 bg-slate-900/50 px-2.5 py-2"
              >
                <div className="h-8 w-8 shrink-0 rounded-xl bg-slate-800" />
                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="h-3 w-28 rounded bg-slate-800" />
                  <div className="h-2.5 w-16 rounded bg-slate-800/70" />
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

export default function RoomList({
  rooms = [],
  activeRoomId,
  onSelectRoom,
  onOpenCreateModal,
  loading,
}) {
  const { user } = useAuth();
  const [ channelsExpanded, setChannelsExpanded ] = useState(true);
  const [ dmsExpanded, setDmsExpanded ] = useState(true);

  const { channels, directRooms } = useMemo(() => {
    const channelList = [];
    const dmList = [];

    for (const room of rooms || []) {
      if (room?.is_direct || room?.type === 'direct') {
        dmList.push(room);
      } else {
        channelList.push(room);
      }
    }

    return {
      channels: channelList,
      directRooms: dmList,
    };
  }, [ rooms ]);

  if (loading) {
    return <RoomListSkeleton />;
  }

  function renderChannelItem(room) {
    const isActive = room.id === activeRoomId;
    const channelName = getChannelLabel(room);
    const unreadCount = Number(room.unread_count || room.unreadCount || 0);

    return (
      <button
        key={room.id}
        type="button"
        onClick={() => onSelectRoom(room.id)}
        className={`group relative flex w-full items-center justify-between gap-2.5 rounded-xl px-2.5 py-2 text-left transition-all duration-150 ${isActive
            ? 'bg-gradient-to-r from-indigo-600/25 via-indigo-500/15 to-transparent text-white shadow-sm ring-1 ring-indigo-500/40'
            : 'text-slate-300 hover:bg-slate-800/70 hover:text-white'
          }`}
      >
        {isActive && (
          <span className="absolute left-0 top-1/2 h-5 w-1 -translate-y-1/2 rounded-r-full bg-indigo-400 shadow-[0_0_10px_rgba(129,140,248,0.85)]" />
        )}

        <div className="flex min-w-0 flex-1 items-center gap-2.5">
          <div
            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl transition ${isActive
                ? 'bg-indigo-500/25 text-indigo-300 ring-1 ring-indigo-400/35'
                : 'bg-slate-800/90 text-slate-400 group-hover:bg-slate-700/80 group-hover:text-slate-200'
              }`}
          >
            {room.is_private ? (
              <Lock className="h-3.5 w-3.5" />
            ) : (
              <Hash className="h-4 w-4" />
            )}
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <span
                className={`truncate text-sm ${isActive || unreadCount > 0
                    ? 'font-semibold text-white'
                    : 'font-medium text-slate-300 group-hover:text-white'
                  }`}
              >
                {channelName}
              </span>
            </div>
            <p className="truncate text-[11px] text-slate-500 group-hover:text-slate-400">
              {room.description || 'Public channel'}
            </p>
          </div>
        </div>

        {unreadCount > 0 ? (
          <span className="inline-flex min-w-[20px] items-center justify-center rounded-full bg-indigo-600 px-1.5 py-0.5 text-[10px] font-bold text-white shadow-sm">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        ) : (
          <span
            className={`h-1.5 w-1.5 shrink-0 rounded-full transition ${isActive
                ? 'bg-indigo-400 opacity-100'
                : 'bg-slate-600 opacity-0 group-hover:opacity-100'
              }`}
          />
        )}
      </button>
    );
  }

  function renderDirectItem(room) {
    const isActive = room.id === activeRoomId;
    const isSelf = Boolean(room.otherUser?.id && room.otherUser.id === user?.id);
    const baseName = getDirectLabel(room);
    const fullLabel = isSelf ? `${baseName} (you)` : baseName;
    const unreadCount = Number(room.unread_count || room.unreadCount || 0);
    const avatarGradient = getAvatarGradient(room.otherUser?.id || room.id || baseName);

    return (
      <button
        key={room.id}
        type="button"
        onClick={() => onSelectRoom(room.id)}
        className={`group relative flex w-full items-center justify-between gap-2.5 rounded-xl px-2.5 py-2 text-left transition-all duration-150 ${isActive
            ? 'bg-gradient-to-r from-indigo-600/25 via-indigo-500/15 to-transparent text-white shadow-sm ring-1 ring-indigo-500/40'
            : 'text-slate-300 hover:bg-slate-800/70 hover:text-white'
          }`}
      >
        {isActive && (
          <span className="absolute left-0 top-1/2 h-5 w-1 -translate-y-1/2 rounded-r-full bg-indigo-400 shadow-[0_0_10px_rgba(129,140,248,0.85)]" />
        )}

        <div className="flex min-w-0 flex-1 items-center gap-2.5">
          <div className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-xl shadow-sm ring-1 ring-white/10">
            <div
              className={`flex h-full w-full items-center justify-center rounded-xl bg-gradient-to-br text-xs font-bold text-white ${avatarGradient}`}
            >
              {getInitials(baseName)}
            </div>
            <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-[#0C1220] bg-emerald-400" />
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <span
                className={`truncate text-sm ${isActive || unreadCount > 0
                    ? 'font-semibold text-white'
                    : 'font-medium text-slate-300 group-hover:text-white'
                  }`}
              >
                {fullLabel}
              </span>
              {isSelf && (
                <span className="shrink-0 rounded bg-slate-800 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wide text-indigo-300 ring-1 ring-slate-700">
                  Note
                </span>
              )}
            </div>
            <p className="truncate text-[11px] text-slate-500 group-hover:text-slate-400">
              {isSelf ? 'Personal scratchpad' : 'Direct message'}
            </p>
          </div>
        </div>

        {unreadCount > 0 ? (
          <span className="inline-flex min-w-[20px] items-center justify-center rounded-full bg-indigo-600 px-1.5 py-0.5 text-[10px] font-bold text-white shadow-sm">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        ) : (
          <MessageSquare
            className={`h-3.5 w-3.5 shrink-0 transition ${isActive
                ? 'text-indigo-400 opacity-100'
                : 'text-slate-500 opacity-0 group-hover:opacity-100'
              }`}
          />
        )}
      </button>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto px-2.5 py-3.5 space-y-5">
      {/* Channels Section */}
      <div>
        <div className="mb-1.5 flex items-center justify-between px-1.5">
          <button
            type="button"
            onClick={() => setChannelsExpanded((prev) => !prev)}
            className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400 transition hover:text-slate-200"
          >
            {channelsExpanded ? (
              <ChevronDown className="h-3.5 w-3.5 text-slate-500" />
            ) : (
              <ChevronRight className="h-3.5 w-3.5 text-slate-500" />
            )}
            <Users className="h-3.5 w-3.5 text-indigo-400" />
            <span>Channels</span>
            <span className="rounded bg-slate-800/90 px-1.5 py-0.5 text-[10px] font-medium text-slate-400">
              {channels.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onOpenCreateModal('channel')}
            title="New channel"
            className="rounded-lg p-1 text-slate-400 transition hover:bg-slate-800 hover:text-indigo-300"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>

        {channelsExpanded && (
          <>
            {channels.length === 0 ? (
              <div className="mx-1 mt-2 rounded-2xl border border-dashed border-slate-800 bg-slate-900/40 p-3.5 text-center">
                <p className="text-xs text-slate-400">No channels yet.</p>
                <button
                  type="button"
                  onClick={() => onOpenCreateModal('channel')}
                  className="mt-2.5 inline-flex items-center gap-1.5 rounded-xl bg-indigo-600/20 px-3 py-1.5 text-[11px] font-medium text-indigo-300 ring-1 ring-indigo-500/35 transition hover:bg-indigo-600/30"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Create Channel</span>
                </button>
              </div>
            ) : (
              <div className="space-y-1">
                {channels.map((room) => renderChannelItem(room))}
              </div>
            )}
          </>
        )}
      </div>

      {/* Direct Messages Section */}
      <div>
        <div className="mb-1.5 flex items-center justify-between px-1.5">
          <button
            type="button"
            onClick={() => setDmsExpanded((prev) => !prev)}
            className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400 transition hover:text-slate-200"
          >
            {dmsExpanded ? (
              <ChevronDown className="h-3.5 w-3.5 text-slate-500" />
            ) : (
              <ChevronRight className="h-3.5 w-3.5 text-slate-500" />
            )}
            <UserCheck className="h-3.5 w-3.5 text-emerald-400" />
            <span>Direct Messages</span>
            <span className="rounded bg-slate-800/90 px-1.5 py-0.5 text-[10px] font-medium text-slate-400">
              {directRooms.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onOpenCreateModal('dm')}
            title="New direct message"
            className="rounded-lg p-1 text-slate-400 transition hover:bg-slate-800 hover:text-emerald-300"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>

        {dmsExpanded && (
          <>
            {directRooms.length === 0 ? (
              <div className="mx-1 mt-2 rounded-2xl border border-dashed border-slate-800 bg-slate-900/40 p-3.5 text-center">
                <p className="text-xs text-slate-400">
                  No direct messages yet.
                </p>
                <button
                  type="button"
                  onClick={() => onOpenCreateModal('dm')}
                  className="mt-2.5 inline-flex items-center gap-1.5 rounded-xl bg-emerald-500/15 px-3 py-1.5 text-[11px] font-medium text-emerald-300 ring-1 ring-emerald-500/35 transition hover:bg-emerald-500/25"
                >
                  <MessageSquarePlus className="h-3.5 w-3.5" />
                  <span>Start a DM</span>
                </button>
              </div>
            ) : (
              <div className="space-y-1">
                {directRooms.map((room) => renderDirectItem(room))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
