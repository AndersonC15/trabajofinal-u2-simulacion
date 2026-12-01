import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ReferenceLine,
  AreaChart,
  Area,
} from 'recharts';
import { useWorkspaceStore } from '../../store/workspaceStore';
import { number, percent, money, exactNumber } from '../../utils/format';
import { TriangleAlert } from 'lucide-react';
const tooltip = {
  background: '#142330',
  border: '1px solid #355064',
  borderRadius: 8,
  color: '#e9f0f7',
  fontSize: 13,
};
export default function CalculatedRiskCharts({ expanded = false }: { expanded?: boolean }) {
  const result = useWorkspaceStore((s) => s.result),
    configuration = useWorkspaceStore((s) => s.configuration);
  if (!result || !configuration)
    return (
      <div className="chart-sidebar">
        <section className="panel chart-panel">
          <h2>Distribución del tiempo total</h2>
          <div className="chart-placeholder">
            <div className="empty-bars">
              {[16, 25, 45, 72, 95, 100, 80, 65, 40, 23, 12].map((height, i) => (
                <i key={i} style={{ height: `${height}%` }} />
              ))}
            </div>
            <p>El histograma aparecerá al ejecutar la simulación.</p>
          </div>
        </section>
        <section className="panel chart-panel">
          <h2>Probabilidad de cumplimiento</h2>
          <p className="muted">Se calculará la distribución acumulada con las réplicas reales.</p>
        </section>
      </div>
    );
  const bins = result.summary.histogram.map((bin) => ({
    ...bin,
    mid: (bin.lower + bin.upper) / 2,
  }));
  return (
    <div className={`chart-sidebar ${expanded ? 'expanded-charts' : ''}`}>
      <section className="panel chart-panel">
        <div className="panel-heading">
          <h2>Distribución del tiempo total</h2>
          <span>Monte Carlo</span>
        </div>
        <div className="chart-canvas" style={{ height: expanded ? 290 : 185 }}>
          <ResponsiveContainer>
            <BarChart data={bins} margin={{ top: 15, right: 12, left: -18, bottom: 4 }}>
              <CartesianGrid stroke="#263746" vertical={false} />
              <XAxis
                dataKey="mid"
                tickFormatter={(v) => number(Number(v), 0)}
                tick={{ fill: '#a9b9c8', fontSize: 11 }}
                interval={expanded ? 3 : 6}
              />
              <YAxis tick={{ fill: '#a9b9c8', fontSize: 11 }} />
              <Tooltip
                contentStyle={tooltip}
                labelFormatter={(v) => `${exactNumber(Number(v))} días`}
                formatter={(value) => [number(Number(value), 0), 'Réplicas']}
              />
              <Bar dataKey="count" fill="#18b9d0" radius={[2, 2, 0, 0]} isAnimationActive={false} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <p className="chart-caption">Duración del proyecto (días) · frecuencia</p>
      </section>
      <section className="panel chart-panel">
        <div className="panel-heading">
          <h2>Cumplimiento vs. plazo</h2>
          <span>CDF empírica</span>
        </div>
        <div className="chart-canvas" style={{ height: expanded ? 290 : 175 }}>
          <ResponsiveContainer>
            <AreaChart data={result.cdf} margin={{ top: 12, right: 15, left: -16, bottom: 4 }}>
              <defs>
                <linearGradient
                  id={expanded ? 'cdf-expanded' : 'cdf-small'}
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop offset="0%" stopColor="#30d987" stopOpacity={0.3} />
                  <stop offset="100%" stopColor="#30d987" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="#263746" />
              <XAxis
                type="number"
                dataKey="duration"
                domain={['dataMin', 'dataMax']}
                tick={{ fill: '#a9b9c8', fontSize: 11 }}
                tickFormatter={(v) => number(Number(v), 0)}
              />
              <YAxis
                domain={[0, 1]}
                tickFormatter={(v) => `${Number(v) * 100}%`}
                tick={{ fill: '#a9b9c8', fontSize: 11 }}
              />
              <Tooltip
                contentStyle={tooltip}
                labelFormatter={(v) => `${exactNumber(Number(v))} días`}
                formatter={(value) => [percent(Number(value)), 'Cumplimiento']}
              />
              <Area
                type="stepAfter"
                dataKey="probability"
                stroke="#35e395"
                strokeWidth={2}
                fill={`url(#${expanded ? 'cdf-expanded' : 'cdf-small'})`}
                isAnimationActive={false}
              />
              <ReferenceLine
                x={configuration.deadline}
                stroke="#eabf4c"
                strokeDasharray="4 3"
                label={{ value: 'Plazo', fill: '#eabf4c', fontSize: 11 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <p className="chart-caption">
          Plazo contractual: {exactNumber(configuration.deadline)} días
        </p>
      </section>
      <section className="panel risk-summary">
        <h2>
          <TriangleAlert size={16} /> Resumen de riesgo
        </h2>
        <dl>
          <div>
            <dt>Prob. de incumplimiento</dt>
            <dd
              className={result.summary.noncompliance_probability > 0.2 ? 'text-red' : 'text-green'}
            >
              {percent(result.summary.noncompliance_probability)}
            </dd>
          </div>
          <div>
            <dt>Duración media</dt>
            <dd>{number(result.summary.mean_duration)} días</dd>
          </div>
          <div>
            <dt>Desv. estándar</dt>
            <dd>{number(result.summary.standard_deviation)} días</dd>
          </div>
          <div>
            <dt>P90 (escenario conservador)</dt>
            <dd>{number(result.percentiles.p90)} días</dd>
          </div>
          <div>
            <dt>Multa esperada</dt>
            <dd>{money(result.summary.expected_penalty)}</dd>
          </div>
        </dl>
      </section>
    </div>
  );
}
