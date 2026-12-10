import { useCallback, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';

export function useRooms() {
  const { user } = useAuth();
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchRooms = useCallback(async () => {
    if (!user?.id) {
      setRooms([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    const { data: roomsData, error: roomsError } = await supabase
      .from('rooms', { schema: 'public' })
      .select('id, name, is_direct, created_by, created_at')
      .order('created_at', { ascending: true });

    if (roomsError) {
      setError(roomsError.message);
      setLoading(false);
      return;
    }

    const roomIds = (roomsData || []).map((r) => r.id);
    if (roomIds.length === 0) {
      setRooms([]);
      setLoading(false);
      return;
    }

    // Fix: 'rooms' के बजाय 'room_members' टेबल से मेंबर्स लाएँ
    const { data: membersData, error: membersError } = await supabase
      .from('room_members', { schema: 'public' })
      .select('room_id, user_id, role, last_read_at')
      .in('room_id', roomIds);

    if (membersError) {
      setError(membersError.message);
      setLoading(false);
      return;
    }

    const memberUserIds = [
      ...new Set((membersData || []).map((m) => m.user_id)),
    ];

    let profilesById = {};
    if (memberUserIds.length > 0) {
      const { data: profilesData } = await supabase
        .from('profiles')
        .select('id, username, avatar_url, bio, last_seen')
        .in('id', memberUserIds);

      profilesById = (profilesData || []).reduce((acc, p) => {
        acc[p.id] = p;
        return acc;
      }, {});
    }

    const enrichedRooms = (roomsData || []).map((room) => {
      const members = (membersData || [])
        .filter((m) => m.room_id === room.id)
        .map((m) => ({
          ...m,
          profile: profilesById[m.user_id] || null,
        }));

      const otherMember = room.is_direct
        ? members.find((m) => m.user_id !== user.id)
        : null;

      return {
        ...room,
        displayName: room.is_direct
          ? otherMember?.profile?.username || 'Direct Message'
          : room.name || 'Untitled Channel',
        otherUser: otherMember?.profile || null,
        members,
      };
    });

    setRooms(enrichedRooms);
    setLoading(false);
  }, [user?.id]);

  useEffect(() => {
    fetchRooms();
  }, [fetchRooms]);

  async function createChannel(name) {
    if (!user?.id) throw new Error('Must be signed in to create a channel.');
    const cleanName = name.trim();
    if (!cleanName) throw new Error('Channel name cannot be empty.');

    const { data: room, error: roomError } = await supabase
      .from('rooms')
      .insert({
        name: cleanName,
        is_direct: false,
        created_by: user.id,
      })
      .select()
      .single();

    if (roomError) throw roomError;

    const { error: memberError } = await supabase.from('room_members').insert({
      room_id: room.id,
      user_id: user.id,
      role: 'admin',
    });

    if (memberError) throw memberError;

    // तुरंत लोकल स्टेट अपडेट करें और फिर डेटाबेस से सिंक करें
    setRooms((prev) => [
      ...prev,
      {
        ...room,
        displayName: room.name || 'Untitled Channel',
        otherUser: null,
        members: [{ room_id: room.id, user_id: user.id, role: 'admin', profile: null }],
      },
    ]);

    await fetchRooms();
    return room;
  }

  async function getOrCreateDirectRoom(targetUserId) {
    if (!user?.id) throw new Error('Must be signed in to start a DM.');
    if (!targetUserId || targetUserId === user.id) {
      throw new Error('Select another user to start a direct message.');
    }

    const existingDm = rooms.find(
      (room) =>
        room.is_direct &&
        room.members.some((m) => m.user_id === user.id) &&
        room.members.some((m) => m.user_id === targetUserId)
    );

    if (existingDm) {
      return existingDm;
    }

    const { data: room, error: roomError } = await supabase
      .from('rooms')
      .insert({
        name: null,
        is_direct: true,
        created_by: user.id,
      })
      .select()
      .single();

    if (roomError) throw roomError;

    const { error: membersError } = await supabase.from('room_members').insert([
      { room_id: room.id, user_id: user.id, role: 'member' },
      { room_id: room.id, user_id: targetUserId, role: 'member' },
    ]);

    if (membersError) throw membersError;

    setRooms((prev) => [
      ...prev,
      {
        ...room,
        displayName: 'Direct Message',
        otherUser: null,
        members: [
          { room_id: room.id, user_id: user.id, role: 'member', profile: null },
          { room_id: room.id, user_id: targetUserId, role: 'member', profile: null },
        ],
      },
    ]);

    await fetchRooms();
    return room;
  }

  return {
    rooms,
    loading,
    error,
    fetchRooms,
    createChannel,
    getOrCreateDirectRoom,
  };
}
