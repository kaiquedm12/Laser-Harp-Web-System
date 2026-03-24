'use client';

import {
  CartesianGrid,
  Line,
  LineChart,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useRealtimeStore } from '../store/realtime-store';

export function RealtimeChart() {
  const notes = useRealtimeStore((state) => state.notes);

  const data = [...notes]
    .slice(0, 20)
    .reverse()
    .map((note) => ({
      time: new Date(note.timestamp).toLocaleTimeString(),
      string: note.string,
      instrument: note.instrument,
    }));

  return (
    <div className="h-72 w-full min-w-0">
      <LineChart
        data={data}
        responsive
        style={{ width: '100%', height: '100%', minWidth: 0, minHeight: 240 }}
      >
          <CartesianGrid stroke="rgba(148,163,184,0.2)" strokeDasharray="4 4" />
          <XAxis dataKey="time" stroke="#bae6fd" tick={{ fontSize: 12 }} />
          <YAxis
            stroke="#bae6fd"
            allowDecimals={false}
            domain={[1, 8]}
            tick={{ fontSize: 12 }}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: '#0f172a',
              border: '1px solid rgba(186,230,253,0.35)',
              borderRadius: '12px',
            }}
          />
          <Line
            type="monotone"
            dataKey="string"
            stroke="#22d3ee"
            strokeWidth={3}
            dot={{ fill: '#67e8f9', r: 4 }}
            activeDot={{ r: 6 }}
          />
        </LineChart>
    </div>
  );
}
