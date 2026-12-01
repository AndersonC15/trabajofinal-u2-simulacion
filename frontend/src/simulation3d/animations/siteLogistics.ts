import type { ActivityResult } from '../../types/domain';
import { constructionProgress } from './constructionState';

export type Point = [number, number, number];
export const clamp = (n: number) => Math.max(0, Math.min(1, n));
export const smooth = (n: number) => {
  const t = clamp(n);
  return t * t * (3 - 2 * t);
};
const lerp = (a: Point, b: Point, t: number): Point => a.map((n, i) => n + (b[i] - n) * t) as Point;
const length = (a: Point, b: Point) => Math.hypot(...a.map((n, i) => b[i] - n));

/** Rounded paths stay inside their waypoint polygon; no corner overshoot into the pit. */
export function createRoute(points: Point[], radius = 0.8) {
  const samples: Point[] = [points[0]];
  for (let i = 1; i < points.length - 1; i++) {
    const before = points[i - 1],
      corner = points[i],
      after = points[i + 1];
    const a = length(before, corner),
      b = length(corner, after);
    if (!a || !b) continue;
    const cut = Math.min(radius, a * 0.4, b * 0.4);
    const entry = lerp(corner, before, cut / a),
      exit = lerp(corner, after, cut / b);
    samples.push(entry);
    for (let j = 1; j <= 12; j++) {
      const t = j / 12;
      samples.push(lerp(lerp(entry, corner, t), lerp(corner, exit, t), t));
    }
  }
  samples.push(points[points.length - 1]);
  const distances = [0];
  for (let i = 1; i < samples.length; i++)
    distances.push(distances[i - 1] + length(samples[i - 1], samples[i]));
  return { samples, distances, total: distances[distances.length - 1] };
}
export type Route = ReturnType<typeof createRoute>;
export function sampleRoute(route: Route, progress: number) {
  const distance = clamp(progress) * route.total;
  let low = 1,
    high = route.distances.length - 1;
  while (low < high) {
    const mid = (low + high) >> 1;
    if (route.distances[mid] < distance) low = mid + 1;
    else high = mid;
  }
  const i = low,
    from = route.samples[i - 1],
    to = route.samples[i];
  const fraction = clamp(
    (distance - route.distances[i - 1]) / (route.distances[i] - route.distances[i - 1] || 1),
  );
  const position = lerp(from, to, fraction);
  const tangent = to.map((n, axis) => n - from[axis]) as Point;
  return { position, tangent, distance };
}
export function intervalFor(activities: ActivityResult[], key: string) {
  const rows = activities.filter((a) => a.visual_key === key);
  if (!rows.length) return null;
  return { start: Math.min(...rows.map((a) => a.start)), end: Math.max(...rows.map((a) => a.end)) };
}

export const LOADING_POSITION: Point = [-5.35, 0, 5.22];
export const UNLOADING_POSITION: Point = [18, 0, 8.5];
export const outboundRoute = createRoute(
  [
    LOADING_POSITION,
    [15, 0, 5.22],
    [18, 0, 5.22],
    [21, 0, 7.5],
    [21, 0, 11.5],
    [18, 0, 11.5],
    UNLOADING_POSITION,
  ],
  1.5,
);
export const returnRoute = createRoute(
  [
    UNLOADING_POSITION,
    [18, 0, 5],
    [21, 0, 5],
    [23, 0, 8],
    [23, 0, 15.5],
    [-11, 0, 15.5],
    [-14, 0, 13],
    [-14, 0, 9],
    [-11, 0, 5.22],
    LOADING_POSITION,
  ],
  2,
);
const arrivalRoute = createRoute(
  [[24, 0, 15.5], [-11, 0, 15.5], [-14, 0, 13], [-14, 0, 9], [-11, 0, 5.22], LOADING_POSITION],
  2,
);
const finalExitRoute = createRoute(
  [UNLOADING_POSITION, [18, 0, 5], [21, 0, 5], [23, 0, 8], [23, 0, 15.5], [34, 0, 15.5]],
  2,
);
export type HaulagePhase =
  | 'waiting'
  | 'arriving'
  | 'loading'
  | 'outbound'
  | 'unloading'
  | 'returning'
  | 'leaving'
  | 'finished';
export const haulageLabels: Record<HaulagePhase, string> = {
  waiting: 'Sin excavación programada',
  arriving: 'Llegando al punto de carga',
  loading: 'Cargando tierra',
  outbound: 'Transportando tierra',
  unloading: 'Descargando fuera de la obra',
  returning: 'Volviendo por otra carga',
  leaving: 'Retirándose tras la última descarga',
  finished: 'Viajes terminados',
};
/** Two illustrative loads, three excavator scoops each. These are not resource estimates. */
export function haulageCycle(progress: number) {
  const p = clamp(progress),
    trip = Math.min(1, Math.floor(p * 2)),
    cycle = p * 2 - trip;
  const loading = cycle < 0.38;
  const scoop = clamp(cycle / 0.38) * 3;
  const loaded =
    Array.from({ length: 3 }, (_, i) => clamp((scoop - i - 0.79) / 0.15)).reduce(
      (a, b) => a + b,
      0,
    ) / 3;
  const load = cycle < 0.61 ? loaded : cycle < 0.75 ? 1 - smooth((cycle - 0.645) / 0.06) : 0;
  const tip =
    cycle < 0.61 || cycle >= 0.75
      ? 0
      : cycle < 0.65
        ? smooth((cycle - 0.61) / 0.04) * 0.75
        : (1 - smooth((cycle - 0.71) / 0.04)) * 0.75;
  const phase: HaulagePhase = loading
    ? 'loading'
    : cycle < 0.61
      ? 'outbound'
      : cycle < 0.75
        ? 'unloading'
        : trip === 0
          ? 'returning'
          : 'leaving';
  return {
    phase,
    trip,
    cycle,
    load,
    tip,
    scoopProgress: loading ? (trip * 3 + scoop) / 6 : 0,
    dumping: cycle >= 0.645 && cycle < 0.705,
    dumpProgress: clamp((cycle - 0.645) / 0.06),
    deliveredLoads: trip + (cycle >= 0.61 ? smooth((cycle - 0.645) / 0.06) : 0),
  };
}
/** Soil removal pauses while the excavator waits for the truck. */
export function excavatedFraction(progress: number) {
  const { trip, cycle } = haulageCycle(progress);
  const scoop = clamp(cycle / 0.38) * 3;
  return Math.min(
    1,
    trip * 0.5 + [0, 1, 2].reduce((sum, i) => sum + smooth((scoop - i - 0.22) / 0.18), 0) / 6,
  );
}
export function truckPose(activities: ActivityResult[], time: number, total: number) {
  const excavation = intervalFor(activities, 'excavation');
  const p = constructionProgress(activities, time, total, 'excavation', 0);
  const cycle = haulageCycle(p);
  let phase: HaulagePhase = !excavation
    ? 'waiting'
    : time < excavation.start
      ? 'arriving'
      : p >= 1
        ? 'finished'
        : cycle.phase;
  const route =
    phase === 'arriving'
      ? arrivalRoute
      : phase === 'outbound'
        ? outboundRoute
        : phase === 'returning'
          ? returnRoute
          : phase === 'leaving' || (phase === 'finished' && !!excavation)
            ? finalExitRoute
            : null;
  const fraction =
    phase === 'arriving'
      ? time / (excavation!.start || 1)
      : phase === 'outbound'
        ? (cycle.cycle - 0.38) / 0.23
        : (cycle.cycle - 0.75) / 0.25;
  const travel = route ? sampleRoute(route, smooth(fraction)) : null;
  const position =
    travel?.position || (phase === 'loading' ? LOADING_POSITION : UNLOADING_POSITION);
  const yaw = travel
    ? Math.atan2(travel.tangent[2], -travel.tangent[0])
    : phase === 'loading'
      ? Math.PI
      : -Math.PI / 2;
  if (excavation && excavation.start === excavation.end && time >= excavation.end)
    phase = 'finished';
  const traveled =
    cycle.trip * (outboundRoute.total + returnRoute.total) +
    (phase === 'outbound'
      ? travel!.distance
      : phase === 'unloading'
        ? outboundRoute.total
        : phase === 'returning' || phase === 'leaving' || (phase === 'finished' && !!travel)
          ? outboundRoute.total + travel!.distance
          : 0);
  return {
    ...cycle,
    phase,
    position,
    yaw,
    wheelAngle: (phase === 'arriving' ? travel!.distance : arrivalRoute.total + traveled) / 0.4,
    moving: !!route && fraction > 0 && fraction < 1,
    visible: !!excavation && excavation.end > excavation.start && time < excavation.end,
  };
}

export function crewDeparture(activities: ActivityResult[], total: number) {
  const terminal = activities.filter(
    (a) => ['inspection', 'handover'].includes(a.visual_key) && a.end > a.start && a.start < total,
  );
  // Reserve a visible departure even when a custom project has an instantaneous handover.
  const start = terminal.length
    ? Math.max(total * 0.8, Math.min(...terminal.map((a) => a.start)))
    : total * 0.9;
  return { start, end: start + (total - start) * 0.87 };
}
const bases: Point[] = [
  [0.3, 0, 7.5],
  [7.8, 0, -1.4],
  [5.5, 0, 2.2],
];
const entrance: Point = [24, 0, 3.2];
const loops = [
  createRoute([bases[0], [-2.5, 0, 7.5], [-2.5, 0, 8.1], [0.3, 0, 8.1], bases[0]], 0.3),
  createRoute([bases[1], [7.8, 0, 2.4], [8.8, 0, 2.4], [8.8, 0, -1.4], bases[1]], 0.3),
  createRoute([bases[2], [7.2, 0, 2.2], [7.2, 0, -1.6], [5.5, 0, -1.6], bases[2]], 0.3),
];
const finishingRoute = createRoute(
  [
    [6.9, 0, 4.4],
    [8.2, 0, 4.4],
    [8.2, 0, 6.8],
    [6.9, 0, 6.8],
    [6.9, 0, 4.4],
  ],
  0.3,
);
const platformBase: Point = [5.15, 3.55, -0.25];
const platformLoop = createRoute([platformBase, [5.15, 3.55, -1.8], platformBase], 0.2);
function workPose(route: Route, time: number, yaw: number) {
  const cycle = (Math.max(0, time) % 3.6) / 3.6;
  const walking = cycle >= 0.42;
  const travel = sampleRoute(route, walking ? smooth((cycle - 0.42) / 0.58) : 0);
  return {
    ...travel,
    yaw: walking ? Math.atan2(travel.tangent[0], travel.tangent[2]) : yaw,
    walking,
    climbing: false,
    working: !walking,
    stride: (travel.distance * Math.PI * 2) / 0.75,
  };
}
function walkingPose(route: Route, progress: number, climbing = false) {
  const sample = sampleRoute(route, smooth(progress));
  return {
    ...sample,
    yaw: Math.atan2(sample.tangent[0], sample.tangent[2]),
    walking: progress > 0 && progress < 1,
    climbing,
    working: false,
    stride: (sample.distance * Math.PI * 2) / 0.75,
  };
}
/** A plan precomputes routes once per schedule; only absolute time changes per frame. */
export function createWorkerMotion(activities: ActivityResult[], total: number, index: number) {
  const departure = crewDeparture(activities, total);
  const span = total - departure.start;
  const exitStart = departure.start + index * span * 0.075;
  const exitEnd = exitStart + span * 0.72;
  const arrivalEnd = Math.min(total * 0.025, 1.5) * (1 + index * 0.12);
  const arrival = createRoute(
    [entrance, [9.6, 0, 3.2], [9.6, 0, 7.8], [bases[index][0], 0, 7.8], bases[index]],
    0.35,
  );
  const workYaw = index === 0 ? Math.PI : -Math.PI / 2;
  const columns = intervalFor(activities, 'columns');
  const beams = intervalFor(activities, 'beams');
  const plaster = intervalFor(activities, 'plastering');
  const ground = (t: number) =>
    index === 2 && plaster && t >= plaster.end
      ? workPose(finishingRoute, t - plaster.end, workYaw)
      : workPose(loops[index], t - arrivalEnd, workYaw);
  const start = Math.max(
    arrivalEnd,
    columns?.end ?? total,
    beams ? beams.start + (beams.end - beams.start) * 0.65 : total,
  );
  const end = Math.min(exitStart, plaster?.end ?? 0);
  const hasPlatform = index === 2 && !!columns && !!beams && !!plaster && end - start > 0.01;
  const travelTime = Math.min(1.2, Math.max(0, end - start) * 0.18);
  const descentStart = end - travelTime;
  const climb = hasPlatform
    ? createRoute([ground(start).position, [5.5, 0, 2.2], [5.5, 3.55, -0.245], platformBase], 0.04)
    : null;
  const down = hasPlatform
    ? createRoute(
        [
          workPose(platformLoop, descentStart - start - travelTime, -Math.PI / 2).position,
          [5.5, 3.55, -0.245],
          [5.5, 0, 2.2],
          ground(end).position,
        ],
        0.04,
      )
    : null;
  const working = (t: number) => {
    if (!climb || !down || t < start || t >= end) return ground(t);
    if (t < start + travelTime) return walkingPose(climb, (t - start) / travelTime, true);
    if (t < descentStart) return workPose(platformLoop, t - start - travelTime, -Math.PI / 2);
    return walkingPose(down, (t - descentStart) / travelTime, true);
  };
  const from = working(exitStart).position;
  const exit = createRoute([from, [9.6, 0, from[2]], [9.6, 0, 3.2], entrance], 0.35);
  return (time: number) => {
    const pose =
      time < arrivalEnd
        ? walkingPose(arrival, time / (arrivalEnd || 1))
        : time >= exitStart
          ? walkingPose(exit, (time - exitStart) / (exitEnd - exitStart || 1))
          : working(time);
    return {
      ...pose,
      visible: activities.length > 0 && total > 0 && time < exitEnd,
      phase:
        time < arrivalEnd
          ? 'arriving'
          : time >= exitStart
            ? 'leaving'
            : pose.climbing
              ? 'climbing'
              : pose.walking
                ? 'walking'
                : 'working',
      exitStart,
      exitEnd,
    };
  };
}
export function workerPose(
  activities: ActivityResult[],
  time: number,
  total: number,
  index: number,
) {
  return createWorkerMotion(activities, total, index)(time);
}
