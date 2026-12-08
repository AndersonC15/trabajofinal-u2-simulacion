import { useEffect, useState } from 'react';
import { ReactFlow, Background, Controls, MarkerType } from '@xyflow/react';
import type { Node, Edge } from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { useWorkspaceStore } from '../store/workspaceStore';
import { analyzeProject } from '../services/api';
import type { ScheduleResult } from '../types/domain';
import { number } from '../utils/format';
export function PertPage() {
  const configuration = useWorkspaceStore((s) => s.configuration),
    result = useWorkspaceStore((s) => s.result);
  const [loadedSchedule, setSchedule] = useState<ScheduleResult | null>(null),
    [error, setError] = useState('');
  useEffect(() => {
    const controller = new AbortController();
    if (!result && configuration)
      analyzeProject(configuration, controller.signal)
        .then((value) => {
          if (!controller.signal.aborted) setSchedule(value);
        })
        .catch(() => {
          if (!controller.signal.aborted)
            setError('No se pudo calcular el plan. Revisa el backend y las precedencias.');
        });
    return () => controller.abort();
  }, [configuration, result]);
  const schedule = result?.deterministic || loadedSchedule;
  if (!configuration) return <p role="status">Cargando configuración…</p>;
  const levels: Record<string, number> = {};
  for (let iteration = 0; iteration < configuration.activities.length; iteration++)
    for (const activity of configuration.activities)
      levels[activity.id] = Math.max(
        0,
        ...activity.predecessors.map((id) => (levels[id] || 0) + 1),
      );
  const rows: Record<number, number> = {};
  const nodes: Node[] = configuration.activities.map((activity) => {
    const level = levels[activity.id];
    const row = rows[level] || 0;
    rows[level] = row + 1;
    const timing = schedule?.activities.find((a) => a.id === activity.id);
    return {
      id: activity.id,
      position: { x: level * 210, y: row * 125 },
      className: timing?.critical ? 'pert-node critical' : 'pert-node',
      data: {
        label: (
          <>
            <strong>
              {activity.id} · {activity.name}
            </strong>
            <small>{timing ? `${number(timing.start)} → ${number(timing.end)} días` : '—'}</small>
            <span>{timing ? `Holgura: ${number(timing.slack)} días` : ''}</span>
          </>
        ),
      },
    };
  });
  const edges: Edge[] = configuration.activities.flatMap((activity) =>
    activity.predecessors.map((predecessor) => {
      const parent = schedule?.activities.find((item) => item.id === predecessor);
      const child = schedule?.activities.find((item) => item.id === activity.id);
      const criticalEdge =
        parent?.critical &&
        child?.critical &&
        Math.abs(parent.end - child.start) <=
          Math.max(1e-9, (schedule?.total_duration || 0) * 1e-12);
      return {
        id: `${predecessor}-${activity.id}`,
        source: predecessor,
        target: activity.id,
        type: 'smoothstep',
        markerEnd: { type: MarkerType.ArrowClosed, color: '#71869a' },
        style: {
          stroke: criticalEdge ? '#e99465' : '#466174',
          strokeWidth: 1.7,
        },
      };
    }),
  );
  return (
    <>
      <div className="section-heading">
        <div>
          <span className="eyebrow">PRECEDENCIAS Y PLAN DETERMINISTA</span>
          <h2>Red PERT y cronograma</h2>
        </div>
        <span className="subtle-badge">
          {configuration.distribution === 'triangular' ? 'Media (a+m+b)/3' : 'Media (a+4m+b)/6'}
        </span>
      </div>
      {error && (
        <p role="alert" className="notice">
          {error}
        </p>
      )}
      <section className="panel">
        <div className="panel-heading">
          <h3>Grafo de actividades</h3>
          <span className="text-orange">Naranja: actividades críticas</span>
        </div>
        <div className="pert-canvas">
          <ReactFlow
            nodes={nodes}
            edges={edges}
            fitView
            nodesConnectable={false}
            minZoom={0.15}
            maxZoom={1.5}
            className="dark"
          >
            <Background color="#2b4355" gap={20} />
            <Controls />
          </ReactFlow>
        </div>
      </section>
      {schedule && (
        <>
          <div className="inline-metrics">
            <span>
              Duración del plan <strong>{number(schedule.total_duration)} días</strong>
            </span>
            <span>
              Actividades críticas <strong>{schedule.critical_activity_ids.join(', ')}</strong>
            </span>
          </div>
          <section className="panel">
            <h3>Cronograma Gantt · plan determinista</h3>
            <div className="gantt">
              {schedule.activities.map((activity) => (
                <div className="gantt-row" key={activity.id}>
                  <span title={activity.name}>
                    {activity.id} · {activity.name}
                  </span>
                  <div className="gantt-lane">
                    <div
                      className={activity.critical ? 'gantt-bar critical' : 'gantt-bar'}
                      style={{
                        left: `${(100 * activity.start) / (schedule.total_duration || 1)}%`,
                        width: `${Math.max(0.4, (100 * activity.duration) / (schedule.total_duration || 1))}%`,
                      }}
                      title={`${number(activity.start)}–${number(activity.end)} días`}
                    />
                  </div>
                  <small>
                    {number(activity.start)}–{number(activity.end)}
                  </small>
                </div>
              ))}
            </div>
          </section>
          <section className="panel table-scroll">
            <h3>Tiempos y holguras</h3>
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Actividad</th>
                  <th>Inicio temprano</th>
                  <th>Fin temprano</th>
                  <th>Duración</th>
                  <th>Holgura</th>
                  <th>Crítica</th>
                </tr>
              </thead>
              <tbody>
                {schedule.activities.map((activity) => (
                  <tr key={activity.id}>
                    <td>{activity.id}</td>
                    <td>{activity.name}</td>
                    <td>{number(activity.start, 2)}</td>
                    <td>{number(activity.end, 2)}</td>
                    <td>{number(activity.duration, 2)}</td>
                    <td>{number(activity.slack, 2)}</td>
                    <td>{activity.critical ? 'Sí' : 'No'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        </>
      )}
    </>
  );
}
