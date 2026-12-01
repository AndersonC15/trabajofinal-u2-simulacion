import type { ActivityResult } from '../../types/domain';
import { usePlaybackStore } from '../../store/playbackStore';
import { activityProgress } from '../../utils/activityProgress';

/** Seeking must reconstruct the scene without relying on previous frames. */
export function constructionProgress(
  activities: ActivityResult[],
  time: number,
  total: number,
  key: string,
  preview = 1,
) {
  if (!activities.length) return preview;
  const rows = activities.filter((a) => a.visual_key === key);
  if (!rows.length) return time >= total ? 1 : 0;
  return rows.reduce((sum, a) => sum + activityProgress(time, a.start, a.end), 0) / rows.length;
}
export function progressFor(key: string, preview = 1) {
  const state = usePlaybackStore.getState();
  return constructionProgress(
    state.activities,
    state.currentTime,
    state.totalDuration,
    key,
    preview,
  );
}
export function isSiteComplete() {
  const state = usePlaybackStore.getState();
  return !state.activities.length || state.currentTime >= state.totalDuration;
}

const smooth = (value: number) => value * value * (3 - 2 * value);
/** Six deterministic scoops per excavation activity, relative to its own start. */
export function excavationPose(progress: number) {
  const cycle = (Math.max(0, Math.min(1, progress)) * 6) % 1;
  const interpolate = (from: number, to: number, fraction: number) =>
    from + (to - from) * smooth(fraction);
  // x, y of bucket tip relative to shoulder; yaw of upper carriage; bucket angle.
  const points = [
    [0, 3.5, -0.5, 0, -0.5],
    [0.22, 3.5, -2.15, 0, -0.2],
    [0.4, 2.6, -2.15, 0, 0.6],
    [0.6, 2.9, 1.35, -0.3, 0.6],
    [0.76, 3.1, 1.3, -1.3, 0.6],
    [0.87, 3.1, 1.3, -1.3, -0.8],
    [1, 3.5, -0.5, 0, -0.5],
  ];
  const index = points.findIndex((point, i) => i > 0 && cycle <= point[0]);
  const a = points[index - 1],
    b = points[index];
  const fraction = (cycle - a[0]) / (b[0] - a[0]);
  const x = interpolate(a[1], b[1], fraction),
    y = interpolate(a[2], b[2], fraction);
  const boomLength = 3.4,
    stickLength = 2.6;
  const elbow = -Math.acos(
    Math.max(
      -1,
      Math.min(
        1,
        (x * x + y * y - boomLength ** 2 - stickLength ** 2) / (2 * boomLength * stickLength),
      ),
    ),
  );
  const shoulder =
    Math.atan2(y, x) -
    Math.atan2(stickLength * Math.sin(elbow), boomLength + stickLength * Math.cos(elbow));
  return {
    shoulder,
    elbow,
    yaw: interpolate(a[3], b[3], fraction),
    bucketAngle: interpolate(a[4], b[4], fraction) - shoulder - elbow,
    loaded: cycle >= 0.32 && cycle < 0.82,
    dumping: cycle >= 0.79 && cycle < 0.94,
    dumpFraction: Math.max(0, Math.min(1, (cycle - 0.79) / 0.15)),
  };
}
