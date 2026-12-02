import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Group } from 'three';
import { Box } from './primitives';
import { usePlaybackStore } from '../../store/playbackStore';
import { truckPose } from '../animations/siteLogistics';

export function SiteAccess() {
  const pile = useRef<Group>(null);
  useFrame(() => {
    const s = usePlaybackStore.getState(),
      pose = truckPose(s.activities, s.currentTime, s.totalDuration);
    if (pile.current) {
      pile.current.visible =
        s.activities.some((a) => a.visual_key === 'excavation') && pose.deliveredLoads > 0;
      pile.current.scale.set(
        1 + pose.deliveredLoads * 0.15,
        pose.deliveredLoads * 0.45,
        1 + pose.deliveredLoads * 0.15,
      );
    }
  });
  return (
    <>
      <Box position={[0, -0.5, 14]} size={[80, 1, 6]} color="#66706e" />
      <Box position={[0, -0.43, 10.5]} size={[60, 0.9, 1]} color="#c7c6b6" />
      {Array.from({ length: 16 }, (_, i) => (
        <Box
          key={i}
          position={[-29 + i * 4, 0.012, 14.15]}
          size={[2, 0.025, 0.1]}
          color="#e9dfb5"
        />
      ))}
      <Box position={[19, -0.43, 3.2]} size={[12, 0.9, 1]} color="#c7c6b6" />
      <Box position={[-13.5, -0.515, 9.5]} size={[6, 1, 11]} color="#ad9d7e" />
      <Box position={[21, -0.515, 8.5]} size={[16, 1, 11]} color="#aa9775" />
      <group ref={pile} position={[18, 0, 10.7]}>
        {[-0.65, 0.45].map((x, i) => (
          <mesh key={x} position={[x, 0.45, i * 0.35]} scale={[1.1, 0.75, 0.85]} castShadow>
            <icosahedronGeometry args={[1, 1]} />
            <meshStandardMaterial color={i ? '#9c704b' : '#ac8053'} roughness={1} />
          </mesh>
        ))}
      </group>
      <Box position={[14.4, 0.7, 6]} size={[0.1, 1.4, 0.1]} color="#a18c66" />
      <Box position={[14.4, 1.35, 6]} size={[1.5, 0.65, 0.1]} color="#c4963b" />
    </>
  );
}
