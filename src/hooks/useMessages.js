import { useCallback, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';

export function useMessages(roomId) {
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const attachSenders = useCallback(async (rows) => {
    if (!rows || rows.length === 0) return [];

    const senderIds = [...new Set(rows.map((m) => m.sender_id).filter(Boolean))];
    let profilesById = {};

    if (senderIds.length > 0) {
      const { data: profilesData } = await supabase
        .from('profiles')
        .select('id, username, avatar_url')
        .in('id', senderIds);

      profilesById = (profilesData || []).reduce((acc, p) => {
        acc[p.id] = p;
        return acc;
      }, {});
    }

    return rows.map((msg) => ({
      ...msg,
      sender: profilesById[msg.sender_id] || null,
    }));
  }, []);

  const fetchMessages = useCallback(async () => {
    if (!roomId) {
      setMessages([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    const { data, error: fetchError } = await supabase
      .from('messages')
      .select(
        'id, room_id, sender_id, content, reply_to_id, attachment_url, is_edited, is_deleted, created_at, updated_at'
      )
      .eq('room_id', roomId)
      .order('created_at', { ascending: true });

    if (fetchError) {
      setError(fetchError.message);
      setLoading(false);
      return;
    }

    const hydrated = await attachSenders(data || []);
    setMessages(hydrated);
    setLoading(false);
  }, [roomId, attachSenders]);

  useEffect(() => {
    fetchMessages();
  }, [fetchMessages]);

  useEffect(() => {
    if (!roomId) return;

    const channel = supabase
      .channel(`room-messages:${roomId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `room_id=eq.${roomId}`,
        },
        async (payload) => {
          const [hydratedMsg] = await attachSenders([payload.new]);
          setMessages((prev) => {
            if (prev.some((m) => m.id === hydratedMsg.id)) return prev;
            return [...prev, hydratedMsg];
          });
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'messages',
          filter: `room_id=eq.${roomId}`,
        },
        (payload) => {
          setMessages((prev) =>
            prev.map((m) =>
              m.id === payload.new.id ? { ...m, ...payload.new } : m
            )
          );
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'DELETE',
          schema: 'public',
          table: 'messages',
          filter: `room_id=eq.${roomId}`,
        },
        (payload) => {
          setMessages((prev) => prev.filter((m) => m.id !== payload.old.id));
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [roomId, attachSenders]);

  async function sendMessage(content, replyToId = null) {
    if (!user?.id || !roomId) return;
    const cleanContent = content.trim();
    if (!cleanContent) return;

    const { error: insertError } = await supabase.from('messages').insert({
      room_id: roomId,
      sender_id: user.id,
      content: cleanContent,
      reply_to_id: replyToId,
    });

    if (insertError) throw insertError;
  }

  async function editMessage(messageId, newContent) {
    if (!user?.id || !messageId) return;
    const cleanContent = newContent.trim();
    if (!cleanContent) return;

    const { error: updateError } = await supabase
      .from('messages')
      .update({
        content: cleanContent,
        is_edited: true,
        updated_at: new Date().toISOString(),
      })
      .eq('id', messageId)
      .eq('sender_id', user.id);

    if (updateError) throw updateError;
  }

  async function deleteMessage(messageId) {
    if (!user?.id || !messageId) return;

    const { error: deleteError } = await supabase
      .from('messages')
      .update({
        content: 'This message was deleted.',
        is_deleted: true,
        updated_at: new Date().toISOString(),
      })
      .eq('id', messageId)
      .eq('sender_id', user.id);

    if (deleteError) throw deleteError;
  }

  return {
    messages,
    loading,
    error,
    sendMessage,
    editMessage,
    deleteMessage,
    refetch: fetchMessages,
  };
}
