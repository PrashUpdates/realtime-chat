import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bell,
  Compass,
  Hash,
  Info,
  Layers,
  LogOut,
  MessageSquare,
  MessageSquarePlus,
  Pin,
  Plus,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useRooms } from '../hooks/useRooms';
import RoomList from '../components/sidebar/RoomList';
import CreateRoomModal from '../components/sidebar/CreateRoomModal';
import ChatWindow from '../components/chat/ChatWindow';

function getInitials(name = 'U') {
  return name
    .replace(/^@/, '')
    .split(/[\s._-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[ 0 ]?.toUpperCase())
    .join('') || 'U';
}

export default function ChatPage() {
  const { user, profile, signOut } = useAuth();
  const {
    rooms,
    loading: roomsLoading,
    createChannel,
    getOrCreateDirectRoom,
  } = useRooms();
  const navigate = useNavigate();

  const [ activeRoomId, setActiveRoomId ] = useState(null);
  const [ mobileSidebarOpen, setMobileSidebarOpen ] = useState(false);
  const [ rightPanelOpen, setRightPanelOpen ] = useState(false);
  const [ roomSearch, setRoomSearch ] = useState('');
  const [ activeFilter, setActiveFilter ] = useState('all'); // 'all' | 'channels' | 'dms'
  const [ pinnedRoomIds, setPinnedRoomIds ] = useState([]);
  const [ modalState, setModalState ] = useState({
    isOpen: false,
    mode: 'channel',
  });

  useEffect(() => {
    if (!activeRoomId && rooms.length > 0) {
      setActiveRoomId(rooms[ 0 ].id);
    }
  }, [ activeRoomId, rooms ]);

  const activeRoom = useMemo(
    () => rooms.find((r) => r.id === activeRoomId) || null,
    [ rooms, activeRoomId ]
  );

  const filteredRooms = useMemo(() => {
    const query = roomSearch.trim().toLowerCase();
    return rooms.filter((room) => {
      const isDirect = room.type === 'direct' || room.is_direct;
      if (activeFilter === 'channels' && isDirect) return false;
      if (activeFilter === 'dms' && !isDirect) return false;
      if (!query) return true;

      const label = (
        room.name ||
        room.other_user?.username ||
        room.title ||
        ''
      ).toLowerCase();
      return label.includes(query);
    });
  }, [ rooms, roomSearch, activeFilter ]);

  const pinnedRooms = useMemo(
    () => rooms.filter((r) => pinnedRoomIds.includes(r.id)),
    [ rooms, pinnedRoomIds ]
  );

  const channelCount = useMemo(
    () => rooms.filter((r) => !(r.type === 'direct' || r.is_direct)).length,
    [ rooms ]
  );

  const dmCount = useMemo(
    () => rooms.filter((r) => r.type === 'direct' || r.is_direct).length,
    [ rooms ]
  );

  function togglePinRoom(roomId) {
    setPinnedRoomIds((prev) =>
      prev.includes(roomId)
        ? prev.filter((id) => id !== roomId)
        : [ ...prev, roomId ]
    );
  }

  function handleOpenCreateModal(mode = 'channel') {
    setModalState({ isOpen: true, mode });
    setMobileSidebarOpen(false);
  }

  function handleCloseModal(createdRoomId = null) {
    setModalState((prev) => ({ ...prev, isOpen: false }));
    if (createdRoomId) {
      setActiveRoomId(createdRoomId);
    }
  }

  async function handleSignOut() {
    try {
      await signOut();
      navigate('/login', { replace: true });
    } catch (err) {
      console.error('Sign out error:', err?.message);
    }
  }

  const displayUsername =
    profile?.username ||
    user?.user_metadata?.username ||
    user?.email?.split('@')[ 0 ] ||
    'User';

  const userInitials = getInitials(displayUsername);

  const navigationRail = (
    <nav className="hidden lg:flex h-full w-[72px] shrink-0 flex-col items-center justify-between border-r border-slate-800/80 bg-[#070B14] py-4">
      {/* Top Brand + Quick Nav */}
      <div className="flex flex-col items-center gap-3">
        <button
          type="button"
          onClick={() => setActiveFilter('all')}
          title="Workspace Home"
          className="group relative flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 via-indigo-600 to-violet-600 text-white shadow-lg shadow-indigo-600/25 transition hover:scale-105"
        >
          <Sparkles className="h-5 w-5" />
          <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-[#070B14] bg-emerald-400" />
        </button>

        <div className="my-1 h-px w-8 bg-slate-800/90" />

        <button
          type="button"
          onClick={() => setActiveFilter('all')}
          title="All Conversations"
          className={`relative flex h-10 w-10 items-center justify-center rounded-xl transition ${activeFilter === 'all'
              ? 'bg-indigo-500/15 text-indigo-400 ring-1 ring-indigo-500/40'
              : 'text-slate-400 hover:bg-slate-800/80 hover:text-slate-100'
            }`}
        >
          <Layers className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={() => setActiveFilter('channels')}
          title={`Channels (${channelCount})`}
          className={`relative flex h-10 w-10 items-center justify-center rounded-xl transition ${activeFilter === 'channels'
              ? 'bg-indigo-500/15 text-indigo-400 ring-1 ring-indigo-500/40'
              : 'text-slate-400 hover:bg-slate-800/80 hover:text-slate-100'
            }`}
        >
          <Hash className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={() => setActiveFilter('dms')}
          title={`Direct Messages (${dmCount})`}
          className={`relative flex h-10 w-10 items-center justify-center rounded-xl transition ${activeFilter === 'dms'
              ? 'bg-indigo-500/15 text-indigo-400 ring-1 ring-indigo-500/40'
              : 'text-slate-400 hover:bg-slate-800/80 hover:text-slate-100'
            }`}
        >
          <Users className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={() => handleOpenCreateModal('channel')}
          title="Create Channel"
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-dashed border-slate-700/90 text-slate-400 transition hover:border-indigo-500/60 hover:bg-indigo-500/10 hover:text-indigo-300"
        >
          <Plus className="h-4 w-4" />
        </button>
      </div>

      {/* Bottom Actions + User Avatar */}
      <div className="flex flex-col items-center gap-3">
        <button
          type="button"
          onClick={() => setRightPanelOpen((prev) => !prev)}
          title="Toggle Room Details"
          className={`flex h-10 w-10 items-center justify-center rounded-xl transition ${rightPanelOpen
              ? 'bg-slate-800 text-indigo-400 ring-1 ring-slate-700'
              : 'text-slate-400 hover:bg-slate-800/80 hover:text-slate-100'
            }`}
        >
          <Info className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={handleSignOut}
          title="Sign Out"
          className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-400 transition hover:bg-rose-500/15 hover:text-rose-400"
        >
          <LogOut className="h-4 w-4" />
        </button>

        <div
          title={`@${displayUsername} • Online`}
          className="relative flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-tr from-slate-800 to-slate-700 text-xs font-bold text-slate-100 ring-2 ring-slate-800"
        >
          {userInitials}
          <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-[#070B14] bg-emerald-400" />
        </div>
      </div>
    </nav>
  );

  const sidebarContent = (
    <aside className="flex h-full w-72 sm:w-80 shrink-0 flex-col border-r border-slate-800/85 bg-[#0C1220]/95 backdrop-blur-xl">
      {/* Workspace & User Profile Header */}
      <div className="flex h-16 items-center justify-between gap-2 border-b border-slate-800/85 px-4">
        <div className="flex min-w-0 items-center gap-3">
          <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500/20 to-purple-500/20 text-indigo-400 ring-1 ring-indigo-500/35">
            <MessageSquare className="h-4 w-4" />
            <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-[#0C1220] bg-emerald-400" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="truncate text-sm font-semibold text-slate-100">
                @{displayUsername}
              </span>
              <span className="rounded-full bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-medium text-emerald-400">
                Live
              </span>
            </div>
            <p className="truncate text-[11px] text-slate-400">
              {rooms.length} active {rooms.length === 1 ? 'conversation' : 'conversations'}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={() => handleOpenCreateModal('channel')}
            title="New Channel or DM"
            className="rounded-lg bg-indigo-600 p-1.5 text-white shadow-sm shadow-indigo-600/30 transition hover:bg-indigo-500"
          >
            <MessageSquarePlus className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={handleSignOut}
            title="Sign out"
            className="rounded-lg bg-slate-800/80 p-1.5 text-slate-300 transition hover:bg-rose-500/20 hover:text-rose-300 lg:hidden"
          >
            <LogOut className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setMobileSidebarOpen(false)}
            title="Close menu"
            className="rounded-lg bg-slate-800/80 p-1.5 text-slate-300 transition hover:bg-slate-700 md:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Quick Search & Filter Tabs */}
      <div className="space-y-2.5 border-b border-slate-800/75 px-3.5 py-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            value={roomSearch}
            onChange={(e) => setRoomSearch(e.target.value)}
            placeholder="Filter channels or people..."
            className="w-full rounded-xl border border-slate-800 bg-slate-950/80 py-2 pl-8 pr-7 text-xs text-slate-100 placeholder-slate-500 transition focus:border-indigo-500/70 focus:outline-none"
          />
          {roomSearch && (
            <button
              type="button"
              onClick={() => setRoomSearch('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <div className="grid grid-cols-3 gap-1 rounded-xl bg-slate-950/90 p-1 ring-1 ring-slate-800/80">
          {[
            { id: 'all', label: 'All', count: rooms.length },
            { id: 'channels', label: 'Rooms', count: channelCount },
            { id: 'dms', label: 'DMs', count: dmCount },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveFilter(tab.id)}
              className={`flex items-center justify-center gap-1 rounded-lg py-1 text-[11px] font-medium transition ${activeFilter === tab.id
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
                }`}
            >
              <span>{tab.label}</span>
              <span
                className={`rounded px-1 text-[10px] ${activeFilter === tab.id
                    ? 'bg-indigo-500/60 text-white'
                    : 'bg-slate-800 text-slate-400'
                  }`}
              >
                {tab.count}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Pinned Favorites Strip */}
      {pinnedRooms.length > 0 && (
        <div className="border-b border-slate-800/75 px-3.5 py-2.5">
          <div className="mb-1.5 flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
            <Pin className="h-3 w-3 text-indigo-400" />
            <span>Pinned</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {pinnedRooms.map((room) => {
              const isSelected = room.id === activeRoomId;
              const name =
                room.name || room.other_user?.username || 'Conversation';
              return (
                <button
                  key={room.id}
                  type="button"
                  onClick={() => {
                    setActiveRoomId(room.id);
                    setMobileSidebarOpen(false);
                  }}
                  className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium transition ${isSelected
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-800/80 text-slate-300 hover:bg-slate-800'
                    }`}
                >
                  <span className="opacity-75">#</span>
                  <span className="max-w-[100px] truncate">{name}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Main Rooms & DMs List */}
      <div className="flex-1 overflow-y-auto px-1 py-1">
        <RoomList
          rooms={filteredRooms}
          activeRoomId={activeRoomId}
          onSelectRoom={(id) => {
            setActiveRoomId(id);
            setMobileSidebarOpen(false);
          }}
          onOpenCreateModal={handleOpenCreateModal}
          loading={roomsLoading}
        />
      </div>

      {/* Bottom Realtime Status Bar */}
      <div className="flex items-center justify-between border-t border-slate-800/85 bg-[#090E1A] px-4 py-2.5 text-[11px] text-slate-400">
        <div className="flex items-center gap-2">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
          </span>
          <span className="font-medium text-slate-300">Realtime Sync Active</span>
        </div>
        <button
          type="button"
          onClick={() => setRightPanelOpen((prev) => !prev)}
          className="text-indigo-400 hover:text-indigo-300"
        >
          {rightPanelOpen ? 'Hide Info' : 'Details'}
        </button>
      </div>
    </aside>
  );

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#060913] text-slate-100 antialiased">
      {/* Far-Left Workspace Navigation Rail */}
      {navigationRail}

      {/* Desktop Rooms Sidebar */}
      <div className="hidden h-full md:flex">{sidebarContent}</div>

      {/* Mobile Drawer Sidebar */}
      {mobileSidebarOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div className="relative z-10 h-full">{sidebarContent}</div>
          <div
            className="fixed inset-0 bg-slate-950/75 backdrop-blur-xs"
            onClick={() => setMobileSidebarOpen(false)}
          />
        </div>
      )}

      {/* Center Main Chat Area */}
      <main className="relative flex h-full min-w-0 flex-1 flex-col bg-gradient-to-b from-[#0A0F1D] to-[#060913]">
        <ChatWindow
          room={activeRoom}
          onOpenSidebar={() => setMobileSidebarOpen(true)}
        />
      </main>

      {/* Right Context & Room Info Drawer (Desktop XL) */}
      {rightPanelOpen && activeRoom && (
        <aside className="hidden xl:flex h-full w-80 shrink-0 flex-col border-l border-slate-800/85 bg-[#0C1220]/95 p-4">
          <div className="flex items-center justify-between border-b border-slate-800/85 pb-3">
            <div className="flex items-center gap-2">
              <Compass className="h-4 w-4 text-indigo-400" />
              <h3 className="text-sm font-semibold text-slate-100">
                Room Overview
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setRightPanelOpen(false)}
              className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-4 space-y-4 overflow-y-auto">
            {/* Room Identity Card */}
            <div className="rounded-2xl border border-slate-800/90 bg-slate-900/70 p-4">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-500/15 text-indigo-400 ring-1 ring-indigo-500/30">
                  <Hash className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-white">
                    {activeRoom.name ||
                      activeRoom.other_user?.username ||
                      'Active Room'}
                  </p>
                  <p className="text-xs text-slate-400">
                    {activeRoom.type === 'direct' || activeRoom.is_direct
                      ? 'Direct Encrypted Thread'
                      : 'Public Team Channel'}
                  </p>
                </div>
              </div>

              <div className="mt-4 flex gap-2">
                <button
                  type="button"
                  onClick={() => togglePinRoom(activeRoom.id)}
                  className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition ${pinnedRoomIds.includes(activeRoom.id)
                      ? 'border-indigo-500/50 bg-indigo-500/15 text-indigo-300'
                      : 'border-slate-700 bg-slate-800/70 text-slate-200 hover:bg-slate-800'
                    }`}
                >
                  <Pin className="h-3.5 w-3.5" />
                  <span>
                    {pinnedRoomIds.includes(activeRoom.id) ? 'Pinned' : 'Pin Room'}
                  </span>
                </button>
              </div>
            </div>

            {/* Security & Status Info */}
            <div className="rounded-2xl border border-slate-800/90 bg-slate-900/50 p-3.5 space-y-2.5 text-xs">
              <div className="flex items-center gap-2 text-slate-300">
                <ShieldCheck className="h-4 w-4 text-emerald-400" />
                <span>Supabase Realtime Postgres Sync</span>
              </div>
              <div className="flex items-center gap-2 text-slate-400">
                <UserCheck className="h-4 w-4 text-indigo-400" />
                <span>Signed in as @{displayUsername}</span>
              </div>
              <div className="flex items-center gap-2 text-slate-400">
                <Bell className="h-4 w-4 text-amber-400" />
                <span>Instant message edits & deletes enabled</span>
              </div>
            </div>
          </div>
        </aside>
      )}

      {/* Create Channel / Direct Message Modal */}
      <CreateRoomModal
        isOpen={modalState.isOpen}
        initialMode={modalState.mode}
        onClose={handleCloseModal}
        onCreateChannel={createChannel}
        onStartDirectRoom={getOrCreateDirectRoom}
      />
    </div>
  );
}
