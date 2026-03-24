'use client';

import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { useAuthGuard } from '../../hooks/use-auth';
import { useRealtime } from '../../hooks/use-realtime';
import { fetchDeviceStatus, fetchInstruments, fetchLogs } from '../../services/laser-harp';
import { useAuthStore } from '../../store/auth-store';
import { useRealtimeStore } from '../../store/realtime-store';
import { DeviceStatusCard } from '../../components/device-status-card';
import { InstrumentSelector } from '../../components/instrument-selector';
import { LogsList } from '../../components/logs-list';
import { RealtimeChart } from '../../components/realtime-chart';
import { Button } from '../../components/ui/button';
import { Card } from '../../components/ui/card';

type Instrument = { id: string; name: string };
type Device = {
  id: string;
  name: string;
  status: 'ONLINE' | 'OFFLINE';
  currentInstrument?: { id: string; name: string } | null;
};

type LogItem = {
  id: string;
  string: number;
  timestamp: string;
  instrument: { name: string };
  device: { id: string; name: string };
};

export default function DashboardPage() {
  const { isAuthenticated } = useAuthGuard();
  const logout = useAuthStore((state) => state.logout);
  const user = useAuthStore((state) => state.user);

  const statusMap = useRealtimeStore((state) => state.statuses);
  useRealtime();

  const [instruments, setInstruments] = useState<Instrument[]>([]);
  const [devices, setDevices] = useState<Device[]>([]);
  const [logs, setLogs] = useState<LogItem[]>([]);
  const [loading, setLoading] = useState(true);
  const connected = useRealtimeStore((state) => state.connected);

  const loadAll = useCallback(async () => {
    setLoading(true);

    const fetchAll = async () =>
      Promise.allSettled([fetchInstruments(), fetchLogs(), fetchDeviceStatus()]);

    try {
      let [instrumentResult, logsResult, deviceResult] = await fetchAll();

      const allRejected =
        instrumentResult.status === 'rejected' &&
        logsResult.status === 'rejected' &&
        deviceResult.status === 'rejected';

      if (allRejected) {
        // Docker startup can take a few seconds; retry once before surfacing error.
        await new Promise((resolve) => setTimeout(resolve, 1200));
        [instrumentResult, logsResult, deviceResult] = await fetchAll();
      }

      if (instrumentResult.status === 'fulfilled') {
        setInstruments(instrumentResult.value.instruments);
      }

      if (logsResult.status === 'fulfilled') {
        setLogs(logsResult.value);
      }

      if (deviceResult.status === 'fulfilled') {
        setDevices(deviceResult.value);
      }

      const hasFailure =
        instrumentResult.status === 'rejected' ||
        logsResult.status === 'rejected' ||
        deviceResult.status === 'rejected';

      if (hasFailure) {
        toast.warning('Alguns dados nao foram carregados. Tentando manter a tela funcional.');
      }

      const stillAllRejected =
        instrumentResult.status === 'rejected' &&
        logsResult.status === 'rejected' &&
        deviceResult.status === 'rejected';

      if (stillAllRejected) {
        toast.error('Falha ao carregar dados iniciais. Verifique backend e autenticacao.');
      }
    } catch {
      toast.error('Falha ao carregar dados iniciais.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      void loadAll();
    }
  }, [isAuthenticated, loadAll]);

  if (!isAuthenticated) {
    return <main className="min-h-screen bg-slate-950" />;
  }

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_0%_0%,rgba(34,211,238,0.2),transparent_35%),radial-gradient(circle_at_100%_0%,rgba(249,115,22,0.2),transparent_30%),linear-gradient(150deg,#020617,#0b1222_45%,#111827)] px-4 py-6 text-slate-100 md:px-8">
      <section className="mx-auto flex w-full max-w-7xl items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Dashboard Laser Harp</h1>
          <p className="text-sm text-slate-300">
            Usuário: {user?.email || 'n/a'} • Socket: {connected ? 'conectado' : 'desconectado'}
          </p>
        </div>
        <Button
          variant="danger"
          onClick={() => {
            logout();
            toast.success('Sessão encerrada');
          }}
        >
          Sair
        </Button>
      </section>

      <section className="mx-auto mt-6 grid w-full max-w-7xl grid-cols-1 gap-4 lg:grid-cols-3">
        <Card title="Notas Em Tempo Real" rightSlot={<span className="text-xs text-cyan-200">Live</span>}>
          <RealtimeChart />
        </Card>

        <Card title="Dispositivos">
          <DeviceStatusCard devices={devices} statusMap={statusMap} />
        </Card>

        <Card title="Controle de Instrumento">
          <InstrumentSelector instruments={instruments} devices={devices} onChanged={loadAll} />
        </Card>
      </section>

      <section className="mx-auto mt-4 w-full max-w-7xl">
        <Card title="Histórico de Logs">
          <LogsList logs={logs} loading={loading} />
        </Card>
      </section>
    </main>
  );
}
