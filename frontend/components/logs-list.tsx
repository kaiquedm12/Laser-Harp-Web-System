'use client';

type LogItem = {
  id: string;
  string: number;
  timestamp: string;
  instrument: { name: string };
  device: { name: string };
};

type Props = {
  logs: LogItem[];
  loading: boolean;
};

export function LogsList({ logs, loading }: Props) {
  if (loading) {
    return <p className="text-sm text-slate-300">Carregando logs...</p>;
  }

  if (logs.length === 0) {
    return <p className="text-sm text-slate-300">Nenhum evento recebido ainda.</p>;
  }

  return (
    <ul className="space-y-2">
      {logs.slice(0, 20).map((log) => (
        <li
          key={log.id}
          className="rounded-xl border border-slate-700/70 bg-slate-950/70 px-3 py-2"
        >
          <p className="text-sm text-slate-100">
            Corda {log.string} • {log.instrument.name} • {log.device.name}
          </p>
          <p className="text-xs text-slate-400">
            {new Date(log.timestamp).toLocaleString()}
          </p>
        </li>
      ))}
    </ul>
  );
}
