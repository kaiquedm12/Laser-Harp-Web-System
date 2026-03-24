import { create } from 'zustand';
import { NoteEvent } from '../services/laser-harp';

type DeviceStatus = {
  deviceId: string;
  status: 'ONLINE' | 'OFFLINE';
};

type RealtimeState = {
  notes: NoteEvent[];
  connected: boolean;
  statuses: Record<string, 'ONLINE' | 'OFFLINE'>;
  setConnected: (connected: boolean) => void;
  addNote: (note: NoteEvent) => void;
  setInitialNotes: (notes: NoteEvent[]) => void;
  updateStatus: (status: DeviceStatus) => void;
};

export const useRealtimeStore = create<RealtimeState>((set) => ({
  notes: [],
  connected: false,
  statuses: {},
  setConnected: (connected) => set({ connected }),
  addNote: (note) =>
    set((state) => ({
      notes: [note, ...state.notes].slice(0, 50),
    })),
  setInitialNotes: (notes) =>
    set({
      notes: notes.slice(0, 50),
    }),
  updateStatus: (status) =>
    set((state) => ({
      statuses: {
        ...state.statuses,
        [status.deviceId]: status.status,
      },
    })),
}));
