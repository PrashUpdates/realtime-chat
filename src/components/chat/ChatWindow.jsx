import { useEffect, useRef } from 'react';
import { Hash, MessageSquare, Menu } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useMessages } from '../../hooks/useMessages';
import MessageItem from './MessageItem';
import MessageInput from './MessageInput';

export default function ChatWindow({ room, onOpenSidebar }) {
  const { user } = useAuth();
  const {
    messages,
    loading,
    error,
    sendMessage,
    editMessage,
    deleteMessage,
  } = useMessages(room?.id);

  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, room?.id]);

  if (!room) {
    return (
      <div className="flex-1 flex flex-col bg-slate-950 text-slate-300">
        <div className="h-14 border-b border-slate-800 px-4 flex items-center gap-3 md:hidden">
          <button
            type="button"
            onClick={onOpenSidebar}
            className="p-1.5 rounded-lg bg-slate-900 text-slate-300 hover:bg-slate-800"
            title="Open rooms"
          >
            <Menu className="w-5 h-5" />
          </button>
          <span className="text-sm font-medium text-slate-200">Rooms</span>
        </div>

        <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
          <MessageSquare className="w-10 h-10 text-slate-600 mb-3" />
          <h2 className="text-lg font-semibold text-slate-200">
            Select a channel or direct message
          </h2>
          <p className="text-sm text-slate-400 mt-1 max-w-sm">
            Pick a room from the sidebar or start a new conversation to begin
            chatting in real time.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col h-full bg-slate-950 text-slate-100 min-w-0">
      <header className="h-14 shrink-0 border-b border-slate-800 bg-slate-900/60 px-4 flex items-center justify-between">
        <div className="flex items-center gap-2.5 min-w-0">
          {onOpenSidebar && (
            <button
              type="button"
              onClick={onOpenSidebar}
              className="p-1.5 rounded-lg bg-slate-900 text-slate-300 hover:bg-slate-800 md:hidden"
              title="Open rooms"
            >
              <Menu className="w-5 h-5" />
            </button>
          )}
          {room.is_direct ? (
            <MessageSquare className="w-4 h-4 text-indigo-400 shrink-0" />
          ) : (
            <Hash className="w-4 h-4 text-indigo-400 shrink-0" />
          )}
          <h2 className="font-semibold text-sm sm:text-base truncate">
            {room.is_direct ? `@${room.displayName}` : room.displayName}
          </h2>
        </div>

        <span className="text-xs text-slate-400 hidden sm:inline">
          {room.is_direct ? 'Direct Message' : 'Channel'}
        </span>
      </header>

      <div className="flex-1 overflow-y-auto py-4 space-y-1">
        {loading ? (
          <div className="px-4 py-8 text-center text-sm text-slate-400">
            Loading messages...
          </div>
        ) : error ? (
          <div className="mx-4 my-4 rounded-xl border border-red-500/40 bg-red-500/10 p-3 text-sm text-red-300">
            {error}
          </div>
        ) : messages.length === 0 ? (
          <div className="px-4 py-12 text-center text-sm text-slate-400">
            No messages yet. Say hi to kick off the conversation!
          </div>
        ) : (
          messages.map((msg) => (
            <MessageItem
              key={msg.id}
              message={msg}
              currentUserId={user?.id}
              onEditMessage={editMessage}
              onDeleteMessage={deleteMessage}
            />
          ))
        )}
        <div ref={bottomRef} />
      </div>

      <MessageInput
        onSendMessage={sendMessage}
        placeholder={
          room.is_direct
            ? `Message @${room.displayName}...`
            : `Message #${room.displayName}...`
        }
      />
    </div>
  );
}
