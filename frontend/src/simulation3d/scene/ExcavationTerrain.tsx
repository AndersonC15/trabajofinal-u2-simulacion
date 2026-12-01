import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Group, Mesh } from 'three';
import { Box, Beam } from './primitives';
import { excavatedFraction } from '../animations/siteLogistics';
import { progressFor, isSiteComplete } from '../animations/constructionState';

export function ExcavationTerrain() {
  const soil = useRef<Mesh>(null),
    pile = useRef<Group>(null),
    survey = useRef<Group>(null);
  useFrame(() => {
    const excavation = excavatedFraction(progressFor('excavation', 0)),
      foundation = progressFor('foundation', 1);
    // The centre really lowers; a solid ground slab would hide the excavation.
    const height = 1.2 - excavation * (1 - foundation) * 1.1;
    if (soil.current) {
      soil.current.scale.y = height;
      soil.current.position.y = -1.2 + height / 2;
    }
    if (pile.current) {
      pile.current.visible = !isSiteComplete() && foundation < 1 && excavation > 0;
      pile.current.scale.setScalar(0.2 + excavation * 0.2);
    }
    if (survey.current) survey.current.visible = !isSiteComplete() && foundation < 1;
  });
  return (
    <>
      <Box position={[-9.4, -0.65, 0]} size={[9.2, 1.3, 23]} color="#baa883" />
      <Box position={[9.4, -0.65, 0]} size={[9.2, 1.3, 23]} color="#baa883" />
      <Box position={[0, -0.65, -7.75]} size={[9.6, 1.3, 7.5]} color="#baa883" />
      <Box position={[0, -0.65, 7.75]} size={[9.6, 1.3, 7.5]} color="#baa883" />
      <Box position={[0, -1.3, 0]} size={[9.6, 0.2, 8]} color="#77573d" />
      <mesh ref={soil} receiveShadow>
        <boxGeometry args={[9.6, 1, 8]} />
        <meshStandardMaterial color="#a18660" roughness={1} />
      </mesh>
      <group ref={pile} position={[-10.5, 0, -1]}>
        {[
          [-0.65, 0.3, 0.3],
          [0.5, 0.4, 0],
          [0, 0.65, 0.15],
        ].map((position, i) => (
          <mesh
            key={i}
            position={position as [number, number, number]}
            scale={[1.15, 0.8, 0.9]}
            castShadow
          >
            <icosahedronGeometry args={[1, 1]} />
            <meshStandardMaterial color={i % 2 ? '#a77a4b' : '#96693f'} roughness={1} />
          </mesh>
        ))}
      </group>
      <group ref={survey}>
        {[-4.9, 4.9].map((x) =>
          [-4.1, 4.1].map((z) => (
            <group key={`${x}-${z}`}>
              <Beam from={[x, -0.1, z]} to={[x, 0.7, z]} width={0.065} color="#d9bb83" />
              <Box position={[x, 0.6, z]} size={[0.1, 0.12, 0.1]} color="#e69445" />
            </group>
          )),
        )}
        {[-4.1, 4.1].map((z) => (
          <Beam key={z} from={[-4.9, 0.55, z]} to={[4.9, 0.55, z]} width={0.016} color="#f0d59c" />
        ))}
        {[-4.9, 4.9].map((x) => (
          <Beam key={x} from={[x, 0.55, -4.1]} to={[x, 0.55, 4.1]} width={0.016} color="#f0d59c" />
        ))}
      </group>
    </>
  );
}
