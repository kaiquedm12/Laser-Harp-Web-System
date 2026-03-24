'use client';

import { useEffect } from 'react';
import { connectRealtime } from '../services/laser-harp';
import { useRealtimeStore } from '../store/realtime-store';

export function useRealtime(deviceId?: string) {
  const setConnected = useRealtimeStore((state) => state.setConnected);
  const addNote = useRealtimeStore((state) => state.addNote);
  const updateStatus = useRealtimeStore((state) => state.updateStatus);

  useEffect(() => {
    const socket = connectRealtime({ deviceId, type: 'frontend' });

    socket.on('connect', () => setConnected(true));
    socket.on('disconnect', () => setConnected(false));
    socket.on('notePlayed', (payload) => addNote(payload));
    socket.on('deviceStatus', (payload) => updateStatus(payload));

    return () => {
      socket.disconnect();
      setConnected(false);
    };
  }, [addNote, deviceId, setConnected, updateStatus]);
}
