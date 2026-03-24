import { io, Socket } from 'socket.io-client';
import api from './api';

const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

export interface NoteEvent {
  id: string;
  string: number;
  instrument: string;
  deviceId: string;
  timestamp: number;
}

export interface DeviceStatusEvent {
  deviceId: string;
  status: 'ONLINE' | 'OFFLINE';
}

export interface InstrumentData {
  instruments: Array<{ id: string; name: string }>;
  devices: Array<{
    id: string;
    name: string;
    status: 'ONLINE' | 'OFFLINE';
    currentInstrument?: { id: string; name: string } | null;
  }>;
  currentInstrumentId: string | null;
}

export async function fetchInstruments() {
  const response = await api.get<InstrumentData>('/instrument');
  return response.data;
}

export async function selectInstrument(instrument: string, deviceId?: string) {
  const response = await api.post('/instrument/select', { instrument, deviceId });
  return response.data;
}

export async function fetchLogs() {
  const response = await api.get('/logs');
  return response.data as Array<{
    id: string;
    string: number;
    timestamp: string;
    instrument: { name: string };
    device: { id: string; name: string };
  }>;
}

export async function fetchDeviceStatus() {
  const response = await api.get('/device/status');
  return response.data as Array<{
    id: string;
    name: string;
    status: 'ONLINE' | 'OFFLINE';
    currentInstrument?: { id: string; name: string } | null;
  }>;
}

export function connectRealtime(params?: { deviceId?: string; type?: 'frontend' | 'esp' }): Socket {
  const query: Record<string, string> = {
    type: params?.type || 'frontend',
  };

  if (params?.deviceId) {
    query.deviceId = params.deviceId;
  }

  return io(`${apiBaseUrl}/ws`, {
    transports: ['websocket'],
    reconnection: true,
    reconnectionAttempts: Infinity,
    reconnectionDelay: 1000,
    query,
  });
}
