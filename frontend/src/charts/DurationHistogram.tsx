import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { HistogramBin } from '../types/domain';

/** Infraestructura para Ana: solo representa los intervalos entregados por el backend. */
export function DurationHistogram({ bins }: { bins: HistogramBin[] }) {
  return (
    <div style={{ width: '100%', height: 280 }}>
      <ResponsiveContainer>
        <BarChart
          data={bins.map((bin) => ({ interval: `${bin.lower}–${bin.upper}`, count: bin.count }))}
        >
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="interval" />
          <YAxis allowDecimals={false} />
          <Tooltip />
          <Bar dataKey="count" fill="#b45309" name="Réplicas" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
