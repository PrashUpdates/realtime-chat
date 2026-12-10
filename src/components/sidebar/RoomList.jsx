import { Hash, MessageSquare, Plus } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function RoomList({
  rooms,
  activeRoomId,
  onSelectRoom,
  onOpenCreateModal,
  loading,
}) {
  const { user } = useAuth();

  const channels = rooms.filter((r) => !r.is_direct);
  const directRooms = rooms.filter((r) => r.is_direct);

  if (loading) {
    return (
      <div className="p-4 space-y-2 text-xs text-slate-400">
        <div className="h-7 rounded bg-slate-800/70 animate-pulse" />
        <div className="h-7 rounded bg-slate-800/70 animate-pulse" />
        <div className="h-7 rounded bg-slate-800/70 animate-pulse" />
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
      <div>
        <div className="flex items-center justify-between px-2 mb-2">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Channels
          </span>
          <button
            type="button"
            onClick={() => onOpenCreateModal('channel')}
            title="New channel"
            className="p-1 rounded hover:bg-slate-800 text-slate-400 hover:text-slate-200 transition"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>

        {channels.length === 0 ? (
          <p className="px-2 text-xs text-slate-500">No channels yet.</p>
        ) : (
          <div className="space-y-0.5">
            {channels.map((room) => {
              const isActive = room.id === activeRoomId;
              return (
                <button
                  key={room.id}
                  type="button"
                  onClick={() => onSelectRoom(room.id)}
                  className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-sm transition ${
                    isActive
                      ? 'bg-indigo-600/20 text-indigo-300 font-medium'
                      : 'text-slate-300 hover:bg-slate-800/80'
                  }`}
                >
                  <Hash className="w-4 h-4 shrink-0 text-slate-400" />
                  <span className="truncate">{room.displayName}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      <div>
        <div className="flex items-center justify-between px-2 mb-2">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Direct Messages
          </span>
          <button
            type="button"
            onClick={() => onOpenCreateModal('dm')}
            title="New direct message"
            className="p-1 rounded hover:bg-slate-800 text-slate-400 hover:text-slate-200 transition"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>

        {directRooms.length === 0 ? (
          <p className="px-2 text-xs text-slate-500">No direct messages yet.</p>
        ) : (
          <div className="space-y-0.5">
            {directRooms.map((room) => {
              const isActive = room.id === activeRoomId;
              const isSelf = room.otherUser?.id === user?.id;
              return (
                <button
                  key={room.id}
                  type="button"
                  onClick={() => onSelectRoom(room.id)}
                  className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-sm transition ${
                    isActive
                      ? 'bg-indigo-600/20 text-indigo-300 font-medium'
                      : 'text-slate-300 hover:bg-slate-800/80'
                  }`}
                >
                  <MessageSquare className="w-4 h-4 shrink-0 text-slate-400" />
                  <span className="truncate">
                    {isSelf ? `${room.displayName} (you)` : room.displayName}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
