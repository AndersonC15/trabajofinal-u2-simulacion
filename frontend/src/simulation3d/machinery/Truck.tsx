import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Vector3 } from 'three';
import type { Group, Mesh } from 'three';
import { Box } from '../scene/primitives';
import type { Position } from '../scene/primitives';
import { usePlaybackStore } from '../../store/playbackStore';
import { truckPose } from '../animations/siteLogistics';

function Wheel({ position }: { position: Position }) {
  return (
    <group position={position}>
      <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.4, 0.4, 0.27, 16]} />
        <meshStandardMaterial color="#252e31" roughness={1} />
      </mesh>
      {[-0.15, 0.15].map((z) => (
        <group key={z} position={[0, 0, z]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.22, 0.22, 0.035, 12]} />
            <meshStandardMaterial color="#acb4af" metalness={0.45} roughness={0.4} />
          </mesh>
          {[0, 1, 2].map((i) => (
            <Box
              key={i}
              size={[0.33, 0.04, 0.04]}
              rotation={[0, 0, (i * Math.PI) / 3]}
              color="#66736d"
            />
          ))}
        </group>
      ))}
    </group>
  );
}
export function Truck() {
  const root = useRef<Group>(null),
    wheels = useRef<Group>(null),
    dump = useRef<Group>(null),
    load = useRef<Mesh>(null),
    tailgate = useRef<Group>(null),
    particles = useRef<Group>(null),
    hydraulic = useRef<Mesh>(null),
    direction = useRef(new Vector3());
  useFrame(() => {
    const state = usePlaybackStore.getState(),
      pose = truckPose(state.activities, state.currentTime, state.totalDuration);
    if (root.current) {
      root.current.visible = pose.visible;
      root.current.position.set(...pose.position);
      root.current.rotation.y = pose.yaw;
    }
    wheels.current?.children.forEach((wheel) => {
      wheel.rotation.z = pose.wheelAngle;
    });
    if (dump.current) dump.current.rotation.z = -pose.tip;
    if (hydraulic.current) {
      const x = 2.05 - 1.8 * Math.cos(pose.tip),
        y = 0.9 + 1.8 * Math.sin(pose.tip);
      direction.current.set(x - 0.3, y - 0.7, 0);
      hydraulic.current.position.set((x + 0.3) / 2, (y + 0.7) / 2, 0);
      hydraulic.current.scale.y = direction.current.length();
      hydraulic.current.quaternion.setFromUnitVectors(
        new Vector3(0, 1, 0),
        direction.current.normalize(),
      );
    }
    if (tailgate.current) tailgate.current.rotation.z = pose.tip * 1.1;
    if (load.current) {
      load.current.visible = pose.load > 0.001;
      load.current.scale.y = pose.load * 0.48;
      load.current.position.y = 0.17 + pose.load * 0.24;
    }
    if (particles.current) {
      particles.current.visible = pose.dumping && pose.phase === 'unloading';
      particles.current.children.forEach((particle, i) => {
        const fall = (pose.dumpProgress + i * 0.075) % 1;
        particle.position.set(2.15 + fall * 0.6, 1.1 - fall * fall, Math.sin(i * 3) * 0.6);
        particle.rotation.set(fall * 4, i, fall * 2);
      });
    }
  });
  return (
    <group ref={root} name="haul-truck">
      <Box position={[0, 0.65, 0]} size={[4.1, 0.3, 1.6]} color="#414b46" />
      <group ref={wheels}>
        {[-1.1, 0.3, 1.2].flatMap((x) =>
          [-0.85, 0.85].map((z) => <Wheel key={`${x}-${z}`} position={[x, 0.42, z]} />),
        )}
      </group>
      <Box position={[-1.35, 1.25, 0]} size={[1.3, 1.35, 1.65]} color="#e1a039" />
      <Box position={[-2.02, 1.53, 0]} size={[0.035, 0.6, 1.35]} color="#3d6570" />
      <Box position={[-1.35, 1.6, 0.84]} size={[0.85, 0.6, 0.035]} color="#486e77" />
      <Box position={[-1.35, 1.6, -0.84]} size={[0.85, 0.6, 0.035]} color="#486e77" />
      <Box position={[-1.4, 1.98, 0]} size={[1.5, 0.12, 1.85]} color="#edb748" />
      <Box position={[-2.07, 0.83, 0]} size={[0.15, 0.22, 1.9]} color="#959d93" />
      {[-0.64, 0.64].map((z) => (
        <group key={z}>
          <Box position={[-2.11, 1.05, z]} size={[0.06, 0.2, 0.28]} color="#f6e2ac" />
          <Box position={[2.1, 0.75, z]} size={[0.06, 0.15, 0.2]} color="#b74430" />
          <Box position={[-1.5, 1.62, z * 1.55]} size={[0.12, 0.23, 0.12]} color="#3d4d4c" />
        </group>
      ))}
      <mesh ref={hydraulic} castShadow>
        <cylinderGeometry args={[0.07, 0.07, 1, 10]} />
        <meshStandardMaterial color="#bac4c1" metalness={0.6} roughness={0.3} />
      </mesh>
      <group ref={dump} position={[2.05, 0.9, 0]}>
        <group position={[-1.35, 0, 0]}>
          <Box position={[0, 0.05, 0]} size={[2.7, 0.12, 1.7]} color="#ad7a34" />
          {[-0.87, 0.87].map((z) => (
            <group key={z}>
              <Box position={[0, 0.45, z]} size={[2.7, 0.8, 0.1]} color="#c89a49" />
              {[-0.85, 0, 0.85].map((x) => (
                <Box
                  key={x}
                  position={[x, 0.45, z * 1.06]}
                  size={[0.08, 0.75, 0.06]}
                  color="#e3b85e"
                />
              ))}
            </group>
          ))}
          <Box position={[-1.3, 0.45, 0]} size={[0.12, 0.8, 1.7]} color="#c89a49" />
          <group ref={tailgate} position={[1.35, 0.85, 0]}>
            <Box position={[0, -0.4, 0]} size={[0.12, 0.8, 1.7]} color="#c89a49" />
          </group>
          <mesh ref={load} scale={[1.24, 0.001, 0.77]} castShadow>
            <icosahedronGeometry args={[1, 1]} />
            <meshStandardMaterial color="#99704b" roughness={1} />
          </mesh>
        </group>
      </group>
      <group ref={particles}>
        {Array.from({ length: 18 }, (_, i) => (
          <mesh key={i} scale={0.07 + (i % 3) * 0.025}>
            <icosahedronGeometry args={[1, 0]} />
            <meshStandardMaterial color={i % 2 ? '#a1784c' : '#84603f'} />
          </mesh>
        ))}
      </group>
    </group>
  );
}
