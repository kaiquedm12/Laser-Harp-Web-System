'use client';

import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { selectInstrument } from '../services/laser-harp';
import { Button } from './ui/button';

type Device = {
  id: string;
  name: string;
};

type Instrument = {
  id: string;
  name: string;
};

type Props = {
  instruments: Instrument[];
  devices: Device[];
  onChanged?: () => void;
};

const INSTRUMENT_ICONS: Record<string, string> = {
  piano: '🎹',
  guitar: '🎸',
  violin: '🎻',
  flute: '🎶',
};

function getInstrumentIcon(instrumentName: string): string {
  return INSTRUMENT_ICONS[instrumentName.toLowerCase()] || '🎵';
}

export function InstrumentSelector({ instruments, devices, onChanged }: Props) {
  const [instrument, setInstrument] = useState(instruments[0]?.name || 'piano');
  const [deviceId, setDeviceId] = useState(devices[0]?.id || '');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (instruments.length === 0) {
      return;
    }

    const hasSelected = instruments.some((item) => item.name === instrument);
    if (!hasSelected) {
      setInstrument(instruments[0].name);
    }
  }, [instruments, instrument]);

  useEffect(() => {
    if (devices.length === 0) {
      setDeviceId('');
      return;
    }

    const hasSelected = devices.some((item) => item.id === deviceId);
    if (!hasSelected) {
      setDeviceId(devices[0].id);
    }
  }, [devices, deviceId]);

  async function submit() {
    setLoading(true);
    try {
      await selectInstrument(instrument, deviceId || undefined);
      toast.success('Instrumento atualizado e enviado ao ESP');
      onChanged?.();
    } catch {
      toast.error('Falha ao trocar instrumento');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-2">
      {instruments.length > 0 ? (
        <div className="grid grid-cols-2 gap-2">
          {instruments.map((item) => {
            const selected = item.name === instrument;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setInstrument(item.name)}
                className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-sm transition ${
                  selected
                    ? 'border-cyan-300 bg-cyan-400/20 text-cyan-100'
                    : 'border-slate-700 bg-slate-950 text-slate-100 hover:border-slate-500'
                }`}
              >
                <span aria-hidden="true" className="text-base leading-none">
                  {getInstrumentIcon(item.name)}
                </span>
                <span className="capitalize">{item.name}</span>
              </button>
            );
          })}
        </div>
      ) : (
        <p className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-400">
          Nenhum instrumento disponivel.
        </p>
      )}

      <select
        className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 outline-none"
        value={deviceId}
        onChange={(event) => setDeviceId(event.target.value)}
        disabled={devices.length === 0}
      >
        {devices.length === 0 ? (
          <option value="">Nenhum dispositivo encontrado</option>
        ) : null}

        {devices.map((device) => (
          <option key={device.id} value={device.id}>
            {device.name}
          </option>
        ))}
      </select>

      <Button onClick={submit} disabled={loading || instruments.length === 0} className="w-full">
        {loading ? 'Enviando...' : 'Trocar instrumento'}
      </Button>
    </div>
  );
}
