import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogOut, Plus, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useRooms } from '../hooks/useRooms';
import RoomList from '../components/sidebar/RoomList';
import CreateRoomModal from '../components/sidebar/CreateRoomModal';
import ChatWindow from '../components/chat/ChatWindow';

export default function ChatPage() {
  const { user, profile, signOut } = useAuth();
  const {
    rooms,
    loading: roomsLoading,
    createChannel,
    getOrCreateDirectRoom,
  } = useRooms();
  const navigate = useNavigate();

  const [activeRoomId, setActiveRoomId] = useState(null);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [modalState, setModalState] = useState({
    isOpen: false,
    mode: 'channel',
  });

  useEffect(() => {
    if (!activeRoomId && rooms.length > 0) {
      setActiveRoomId(rooms[0].id);
    }
  }, [activeRoomId, rooms]);

  const activeRoom = rooms.find((r) => r.id === activeRoomId) || null;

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
    user?.email?.split('@')[0] ||
    'User';

  const sidebarContent = (
    <aside className="w-72 shrink-0 bg-slate-900 border-r border-slate-800 flex flex-col h-full">
      <div className="h-14 px-4 border-b border-slate-800 flex items-center justify-between">
        <div className="min-w-0">
          <p className="text-xs text-slate-400">Signed in as</p>
          <p className="text-sm font-semibold text-slate-100 truncate">
            @{displayUsername}
          </p>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => handleOpenCreateModal('channel')}
            title="New room or DM"
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 transition"
          >
            <Plus className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleSignOut}
            title="Sign out"
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-500/20 text-slate-300 hover:text-rose-300 transition"
          >
            <LogOut className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setMobileSidebarOpen(false)}
            title="Close menu"
            className="p-1.5 rounded-lg bg-slate-800 text-slate-300 md:hidden"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      <RoomList
        rooms={rooms}
        activeRoomId={activeRoomId}
        onSelectRoom={(id) => {
          setActiveRoomId(id);
          setMobileSidebarOpen(false);
        }}
        onOpenCreateModal={handleOpenCreateModal}
        loading={roomsLoading}
      />
    </aside>
  );

  return (
    <div className="h-screen w-screen overflow-hidden flex bg-slate-950 text-slate-100">
      <div className="hidden md:flex h-full">{sidebarContent}</div>

      {mobileSidebarOpen && (
        <div className="fixed inset-0 z-40 flex md:hidden">
          <div className="relative z-10 h-full">{sidebarContent}</div>
          <div
            className="fixed inset-0 bg-black/60"
            onClick={() => setMobileSidebarOpen(false)}
          />
        </div>
      )}

      <ChatWindow
        room={activeRoom}
        onOpenSidebar={() => setMobileSidebarOpen(true)}
      />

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
