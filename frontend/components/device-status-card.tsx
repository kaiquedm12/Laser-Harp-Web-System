'use client';

import { Wifi, WifiOff } from 'lucide-react';

type Device = {
  id: string;
  name: string;
  status: 'ONLINE' | 'OFFLINE';
  currentInstrument?: { id: string; name: string } | null;
};

type Props = {
  devices: Device[];
  statusMap: Record<string, 'ONLINE' | 'OFFLINE'>;
};

export function DeviceStatusCard({ devices, statusMap }: Props) {
  return (
    <div className="space-y-2">
      {devices.map((device) => {
        const currentStatus = statusMap[device.id] || device.status;
        const online = currentStatus === 'ONLINE';

        return (
          <div
            key={device.id}
            className="flex items-center justify-between rounded-xl border border-slate-700 bg-slate-950/70 px-3 py-2"
          >
            <div>
              <p className="text-sm font-medium text-slate-100">{device.name}</p>
              <p className="text-xs text-slate-400">
                Instrumento atual: {device.currentInstrument?.name || 'não definido'}
              </p>
            </div>
            <div
              className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-semibold ${
                online ? 'bg-emerald-500/20 text-emerald-300' : 'bg-rose-500/20 text-rose-300'
              }`}
            >
              {online ? <Wifi size={14} /> : <WifiOff size={14} />} {currentStatus}
            </div>
          </div>
        );
      })}
    </div>
  );
}
