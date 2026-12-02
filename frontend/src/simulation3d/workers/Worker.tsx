import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Group } from 'three';
import { Box } from '../scene/primitives';
import { usePlaybackStore } from '../../store/playbackStore';
import { createWorkerMotion } from '../animations/siteLogistics';

export function Worker({ index, shirt = '#e79427' }: { index: number; shirt?: string }) {
  const activities = usePlaybackStore((s) => s.activities);
  const total = usePlaybackStore((s) => s.totalDuration);
  const poseAt = useMemo(
    () => createWorkerMotion(activities, total, index),
    [activities, total, index],
  );
  const root = useRef<Group>(null),
    body = useRef<Group>(null),
    arms = useRef<Group>(null),
    legs = useRef<Group>(null),
    tool = useRef<Group>(null);
  useFrame(() => {
    const state = usePlaybackStore.getState(),
      pose = poseAt(state.currentTime);
    if (root.current) {
      root.current.visible = pose.visible;
      root.current.position.set(...pose.position);
      root.current.rotation.y = pose.yaw;
    }
    const step = pose.walking ? Math.sin(pose.stride) * (pose.climbing ? 0.35 : 0.55) : 0;
    if (body.current)
      body.current.position.y =
        pose.walking && !pose.climbing ? Math.abs(Math.sin(pose.stride)) * 0.045 : 0;
    arms.current?.children.forEach((arm, i) => {
      arm.rotation.x = pose.climbing
        ? -1.5 + (i ? step : -step)
        : pose.walking
          ? (i ? step : -step) * 0.8
          : pose.working
            ? -0.6 + Math.sin(state.currentTime * 5 + index + i) * 0.25
            : 0;
    });
    legs.current?.children.forEach((leg, i) => {
      leg.rotation.x = i ? -step : step;
    });
    if (tool.current) tool.current.visible = pose.working;
  });
  return (
    <group ref={root} scale={0.9} name={`worker-${index}`}>
      <group ref={body}>
        <group ref={legs}>
          {[-0.13, 0.13].map((x) => (
            <group key={x} position={[x, 0.77, 0]}>
              <Box position={[0, -0.3, 0]} size={[0.18, 0.6, 0.22]} color="#294e68" />
              <Box position={[0, -0.64, 0.06]} size={[0.22, 0.17, 0.37]} color="#333b3e" />
            </group>
          ))}
        </group>
        <Box position={[0, 1.05, 0]} size={[0.5, 0.6, 0.32]} color={shirt} />
        <Box position={[0, 0.9, 0.17]} size={[0.52, 0.075, 0.025]} color="#e6e7b2" />
        {[-0.15, 0.15].map((x) => (
          <Box key={x} position={[x, 1.1, 0.17]} size={[0.05, 0.44, 0.025]} color="#ece8ad" />
        ))}
        <mesh position={[0, 1.54, 0]} castShadow>
          <sphereGeometry args={[0.21, 10, 8]} />
          <meshStandardMaterial color="#c88d5e" />
        </mesh>
        <Box position={[0, 1.54, 0.2]} size={[0.09, 0.09, 0.075]} color="#bc8058" />
        <mesh position={[0, 1.72, 0]} castShadow>
          <sphereGeometry args={[0.26, 12, 7, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color="#efba31" />
        </mesh>
        <mesh position={[0, 1.7, 0]}>
          <cylinderGeometry args={[0.29, 0.29, 0.05, 12]} />
          <meshStandardMaterial color="#f5c53c" />
        </mesh>
        <group ref={arms}>
          {[-1, 1].map((side) => (
            <group key={side} position={[side * 0.32, 1.27, 0]}>
              <Box position={[0, -0.22, 0]} size={[0.16, 0.44, 0.18]} color={shirt} />
              <Box position={[0, -0.48, 0]} size={[0.14, 0.17, 0.16]} color="#c88d5e" />
              {side === 1 && (
                <group ref={tool} position={[0, -0.5, 0.08]}>
                  <Box size={[0.07, 0.22, 0.07]} color="#8f6840" />
                  <Box position={[0, 0, 0.15]} size={[0.23, 0.035, 0.26]} color="#9ba5a0" />
                </group>
              )}
            </group>
          ))}
        </group>
      </group>
    </group>
  );
}
