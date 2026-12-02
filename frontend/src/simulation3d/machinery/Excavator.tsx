import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Group } from 'three';
import { Box, Beam } from '../scene/primitives';
import { excavationPose, progressFor } from '../animations/constructionState';
import { haulageCycle } from '../animations/siteLogistics';

/** Articulated linkage and dirt transfer are illustrative, driven only by simulated time. */
export function Excavator() {
  const carriage = useRef<Group>(null),
    boom = useRef<Group>(null),
    stick = useRef<Group>(null),
    bucket = useRef<Group>(null),
    soil = useRef<Group>(null),
    fallingSoil = useRef<Group>(null);
  useFrame(() => {
    const progress = progressFor('excavation', 0);
    const haulage = haulageCycle(progress);
    const active = progress > 0 && progress < 1 && haulage.phase === 'loading';
    const pose = excavationPose(active ? haulage.scoopProgress : 0);
    if (carriage.current) carriage.current.rotation.y = pose.yaw;
    if (boom.current) boom.current.rotation.z = pose.shoulder;
    if (stick.current) stick.current.rotation.z = pose.elbow;
    if (bucket.current) bucket.current.rotation.z = pose.bucketAngle;
    if (soil.current) soil.current.visible = active && pose.loaded;
    if (fallingSoil.current) {
      fallingSoil.current.visible = active && pose.dumping;
      fallingSoil.current.children.forEach((particle, i) => {
        const fall = (pose.dumpFraction + i * 0.09) % 1;
        particle.position.set(
          3.55 + Math.sin(i * 2) * fall * 0.35,
          2.65 - fall * fall * 1.25,
          Math.cos(i * 3) * fall * 0.4,
        );
        particle.rotation.set(fall * 3, i, fall * 2);
      });
    }
  });
  return (
    <group position={[-7, 0, 1.8]}>
      {[-0.85, 0.85].map((z) => (
        <group key={z}>
          <Box position={[0, 0.35, z]} size={[3.15, 0.6, 0.42]} color="#303938" />
          {[-1.2, -0.6, 0, 0.6, 1.2].map((x) => (
            <mesh key={x} position={[x, 0.37, z]} rotation={[Math.PI / 2, 0, 0]} castShadow>
              <cylinderGeometry args={[0.23, 0.23, 0.45, 12]} />
              <meshStandardMaterial color="#535b56" />
            </mesh>
          ))}
          {Array.from({ length: 15 }, (_, i) => (
            <Box
              key={i}
              position={[-1.5 + i * 0.215, 0.66, z]}
              size={[0.13, 0.06, 0.46]}
              color="#6b7167"
            />
          ))}
        </group>
      ))}
      <group ref={carriage}>
        <Box position={[0, 0.95, 0]} size={[2.65, 0.6, 1.7]} color="#e4ae30" />
        <Box position={[-1, 1.32, -0.25]} size={[0.9, 0.4, 1.1]} color="#d49a20" />
        <Box position={[-0.7, 1.8, 0.53]} size={[1.22, 1.35, 0.9]} color="#eab83e" />
        <Box position={[-0.07, 1.92, 0.53]} size={[0.035, 0.9, 0.78]} color="#375c68" />
        <Box position={[-0.7, 1.93, 1]} size={[1, 0.9, 0.03]} color="#477584" />
        <Box position={[-0.7, 2.51, 0.53]} size={[1.4, 0.12, 1.1]} color="#f4c850" />
        <Box position={[-0.7, 1.93, 1.03]} size={[0.05, 1, 0.03]} color="#313e3c" />
        <Box position={[-0.7, 1.86, 1.04]} size={[0.8, 0.05, 0.03]} color="#313e3c" />
        <Beam from={[-1.1, 1.3, -0.55]} to={[-1.1, 2, -0.55]} width={0.09} color="#464e48" />
        <group position={[0.45, 1.45, 0]} ref={boom}>
          <Beam from={[0, 0, 0]} to={[3.4, 0, 0]} width={0.3} color="#e8ad27" />
          <Beam from={[0.3, -0.2, 0.22]} to={[2.8, -0.13, 0.22]} width={0.1} color="#a4aca9" />
          <group position={[3.4, 0, 0]} ref={stick}>
            <Beam from={[0, 0, 0]} to={[2.6, 0, 0]} width={0.23} color="#e2a226" />
            <Beam from={[0.15, 0.15, 0.17]} to={[2.2, 0.15, 0.17]} width={0.085} color="#acb7af" />
            <group position={[2.6, 0, 0]} ref={bucket}>
              <Box position={[0.1, -0.18, 0]} size={[0.75, 0.12, 0.95]} color="#514f40" />
              <Box position={[-0.25, 0.03, 0]} size={[0.12, 0.48, 0.95]} color="#68634d" />
              {[-0.46, 0.46].map((z) => (
                <Box key={z} position={[0.05, 0, z]} size={[0.7, 0.45, 0.06]} color="#625e47" />
              ))}
              {[-0.34, -0.11, 0.11, 0.34].map((z) => (
                <Box key={z} position={[0.56, -0.18, z]} size={[0.25, 0.12, 0.1]} color="#b4ab8a" />
              ))}
              <group ref={soil}>
                <mesh position={[0.04, 0.1, 0]} scale={[0.45, 0.3, 0.42]}>
                  <icosahedronGeometry args={[1, 1]} />
                  <meshStandardMaterial color="#8e613f" roughness={1} />
                </mesh>
              </group>
            </group>
          </group>
        </group>
        <group ref={fallingSoil}>
          {Array.from({ length: 14 }, (_, i) => (
            <mesh key={i} castShadow scale={0.065 + (i % 3) * 0.025}>
              <icosahedronGeometry args={[1, 0]} />
              <meshStandardMaterial color={i % 2 ? '#a57a4c' : '#795236'} />
            </mesh>
          ))}
        </group>
      </group>
    </group>
  );
}
