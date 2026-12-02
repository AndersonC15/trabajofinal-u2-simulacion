import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { memo, useEffect, useRef } from 'react';
import { PCFShadowMap } from 'three';
import type { Group } from 'three';
import { usePlaybackStore } from '../../store/playbackStore';
import { Box, Beam } from './primitives';
import type { Position } from './primitives';
import { progressFor, isSiteComplete } from '../animations/constructionState';
import { House } from '../building/House';
import { Excavator } from '../machinery/Excavator';
import { ExcavationTerrain } from './ExcavationTerrain';
import { Truck } from '../machinery/Truck';
import { Worker } from '../workers/Worker';
import { SiteAccess } from './SiteAccess';
function Crane() {
  const arm = useRef<Group>(null),
    hook = useRef<Group>(null);
  useFrame(() => {
    const t = usePlaybackStore.getState().currentTime,
      p = progressFor('columns', 0.5);
    if (arm.current) arm.current.rotation.y = p > 0 && p < 1 ? Math.sin(t * 0.2) * 0.18 : 0;
    if (hook.current) hook.current.position.y = p > 0 && p < 1 ? Math.sin(t * 0.8) * 0.5 : 0;
  });
  return (
    <group position={[-7, 0, -6]}>
      <Box position={[0, 0.3, 0]} size={[2, 0.6, 2]} color="#7b8072" />
      {Array.from({ length: 6 }, (_, i) => (
        <group key={i} position={[0, i * 1.4 + 0.6, 0]}>
          {[-0.35, 0.35].map((x) =>
            [-0.35, 0.35].map((z) => (
              <Beam
                key={`${x}-${z}`}
                from={[x, 0, z]}
                to={[x, 1.4, z]}
                color="#d5a72e"
                width={0.09}
              />
            )),
          )}
          <Beam from={[-0.35, 0, 0.35]} to={[0.35, 1.4, 0.35]} width={0.05} />
          <Beam from={[0.35, 0, -0.35]} to={[-0.35, 1.4, -0.35]} width={0.05} />
        </group>
      ))}
      <group position={[0, 9, 0]} ref={arm}>
        <Beam from={[-2.5, 0, 0]} to={[10, 0, 0]} width={0.2} color="#d9ab30" />
        {Array.from({ length: 12 }, (_, i) => (
          <group key={i}>
            <Beam from={[-2 + i, 0, -0.2]} to={[-1 + i, 0.65, 0]} width={0.06} color="#dcb039" />
            <Beam from={[-1 + i, 0.65, 0]} to={[-1 + i, 0, 0.2]} width={0.06} color="#dcb039" />
          </group>
        ))}
        <Box position={[-1.7, -0.35, 0]} size={[1.4, 0.6, 1]} color="#777d74" />
        <group position={[6, 0, 0]}>
          <Beam from={[0, 0, 0]} to={[0, -4, 0]} width={0.025} color="#444e4b" />
          <group ref={hook}>
            <Box position={[0, -4.15, 0]} size={[0.15, 0.3, 0.15]} color="#e4b433" />
          </group>
        </group>
      </group>
    </group>
  );
}

function Cone({ position }: { position: Position }) {
  return (
    <group position={position}>
      <Box position={[0, 0.04, 0]} size={[0.48, 0.08, 0.48]} color="#55524a" />
      <mesh position={[0, 0.34, 0]}>
        <coneGeometry args={[0.2, 0.6, 8]} />
        <meshStandardMaterial color="#e97828" />
      </mesh>
      <mesh position={[0, 0.34, 0]}>
        <cylinderGeometry args={[0.1, 0.145, 0.12, 8]} />
        <meshStandardMaterial color="#eee4cc" />
      </mesh>
    </group>
  );
}
function Scaffold() {
  const group = useRef<Group>(null);
  useFrame(() => {
    if (group.current)
      group.current.visible =
        !isSiteComplete() && progressFor('columns', 0) > 0 && progressFor('plastering', 0) < 1;
  });
  return (
    <group ref={group} position={[4.6, 0, 0]}>
      {[-2.4, 0, 2.4].map((z) => (
        <group key={z}>
          {[0, 1.1].map((x) => (
            <Beam key={x} from={[x, 0, z]} to={[x, 6, z]} width={0.055} color="#848d88" />
          ))}
          <Beam from={[0, 0, z]} to={[1.1, 2.8, z]} width={0.035} color="#a2a8a1" />
        </group>
      ))}
      {[1.7, 3.5, 5.2].map((y) => (
        <Box key={y} position={[0.55, y, 0]} size={[1.3, 0.08, 5.2]} color="#a78b5e" />
      ))}
      <Beam from={[0.9, 0, 2.2]} to={[0.9, 5.4, -1.5]} width={0.07} color="#9d9c85" />
      {Array.from({ length: 12 }, (_, i) => (
        <Beam
          key={i}
          from={[0.65, i * 0.45, 2.2 - i * 0.31]}
          to={[1.15, i * 0.45, 2.2 - i * 0.31]}
          width={0.05}
          color="#a1a38f"
        />
      ))}
    </group>
  );
}
function ConstructionEquipment({ children }: { children: React.ReactNode }) {
  const group = useRef<Group>(null);
  useFrame(() => {
    if (group.current) group.current.visible = !isSiteComplete();
  });
  return <group ref={group}>{children}</group>;
}
function Site() {
  return (
    <>
      <ExcavationTerrain />
      <SiteAccess />
      {Array.from({ length: 18 }, (_, i) => (
        <group key={i} position={[-13 + i * 1.5, 0, -10]}>
          <Box
            position={[0, 1.25, 0]}
            size={[1.45, 2.5, 0.08]}
            color={i % 2 ? '#506d62' : '#577568'}
          />
          <Box position={[0.73, 1.35, 0]} size={[0.06, 2.8, 0.14]} color="#afb6a1" />
        </group>
      ))}
      {Array.from({ length: 8 }, (_, i) => (
        <group key={i} position={[13, 0, -9 + i * 1.5]}>
          <Box position={[0, 1.25, 0]} size={[0.08, 2.5, 1.45]} color="#577568" />
        </group>
      ))}
      <ConstructionEquipment>
        <group position={[-10, 0.05, -6]}>
          <Box position={[0, 1.25, 0]} size={[3.3, 2.5, 2.8]} color="#4e7e9d" />
          <Box position={[0, 2.55, 0]} size={[3.5, 0.12, 3]} color="#a6afaa" />
          <Box position={[0.8, 1.1, 1.43]} size={[0.8, 2.2, 0.05]} color="#cad5cd" />
          <Box position={[-0.7, 1.6, 1.44]} size={[0.8, 0.8, 0.06]} color="#e2dbb4" />
          <Box position={[-0.7, 1.6, 1.49]} size={[0.63, 0.62, 0.02]} color="#3e6977" />
        </group>
        {[-3, -1, 3, 6].map((x, i) => (
          <Cone key={x} position={[x, 0, 7 + (i % 2) * 2]} />
        ))}
        <group position={[7, 0, -4]}>
          {Array.from({ length: 8 }, (_, i) => (
            <Box
              key={i}
              position={[(i % 2) * 0.65, 0.15 + Math.floor(i / 2) * 0.3, 0]}
              size={[0.62, 0.27, 0.65]}
              color={i % 2 ? '#b86443' : '#c3754f'}
            />
          ))}
        </group>
        <group position={[4, 0, 6.6]}>
          {Array.from({ length: 6 }, (_, i) => (
            <Box
              key={i}
              position={[(i % 3) * 0.8, 0.2 + Math.floor(i / 3) * 0.34, 0]}
              size={[0.75, 0.3, 0.45]}
              color="#d3c8ad"
            />
          ))}
        </group>
        <Scaffold />
        <Excavator />
        <Crane />
      </ConstructionEquipment>
      <Truck />
      <Worker index={0} shirt="#2c6b8b" />
      <Worker index={1} />
      <Worker index={2} shirt="#db883a" />
      <House />
    </>
  );
}
function Landscape() {
  const trees: Position[] = [
    [-16, 0, -13],
    [-12, 0, -15],
    [-6, 0, -16],
    [1, 0, -16],
    [7, 0, -14],
    [12, 0, -14],
    [17, 0, -9],
    [17, 0, 0],
    [-17, 0, -4],
    [-18, 0, 7],
  ];
  return (
    <>
      <Box position={[0, -0.95, 0]} size={[170, 0.2, 170]} color="#829858" />
      {trees.map((p, i) => (
        <group key={i} position={p}>
          <mesh position={[0, 1, 0]} castShadow>
            <cylinderGeometry args={[0.18, 0.32, 2.5, 6]} />
            <meshStandardMaterial color="#716344" />
          </mesh>
          <mesh position={[0, 3.1, 0]} scale={[1, 1.15, 1]} castShadow>
            <icosahedronGeometry args={[1.8, 0]} />
            <meshStandardMaterial color={['#8b9f43', '#6d9148', '#b1b45b'][i % 3]} flatShading />
          </mesh>
        </group>
      ))}
      {[-36, -20, -4, 14, 33].map((x, i) => (
        <mesh key={x} position={[x, 4, -39 - (i % 2) * 5]} rotation={[0, i, 0]}>
          <coneGeometry args={[17 + (i % 3) * 2, 17 + (i % 2) * 8, 5]} />
          <meshStandardMaterial color={i % 2 ? '#789780' : '#8a9d7c'} flatShading />
        </mesh>
      ))}
    </>
  );
}
function SceneClock() {
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => usePlaybackStore.subscribe(() => invalidate()), [invalidate]);
  useFrame((_, delta) => usePlaybackStore.getState().advance(Math.min(delta, 0.1)));
  return null;
}
function ConstructionScene() {
  const playing = usePlaybackStore((s) => s.playbackState === 'playing');
  return (
    <div
      className="construction-canvas"
      aria-label="Vista 3D interactiva de la construcción de una vivienda"
    >
      <Canvas
        camera={{ position: [17, 11, 22], fov: 40, near: 0.1, far: 200 }}
        gl={{ localClippingEnabled: true }}
        shadows={{ type: PCFShadowMap }}
        dpr={[1, 1.5]}
        frameloop={playing ? 'always' : 'demand'}
        fallback={
          <div className="scene-loading" role="alert">
            WebGL no está disponible. Puedes usar todos los cálculos y gráficos.
          </div>
        }
      >
        <color attach="background" args={['#a9cce8']} />
        <fog attach="fog" args={['#b4d0dd', 48, 110]} />
        <ambientLight intensity={0.85} />
        <hemisphereLight args={['#dcecff', '#846b42', 1.4]} />
        <directionalLight
          position={[-10, 22, 12]}
          intensity={2.7}
          castShadow
          shadow-mapSize={[2048, 2048]}
          shadow-camera-left={-20}
          shadow-camera-right={20}
          shadow-camera-top={20}
          shadow-camera-bottom={-20}
          shadow-normalBias={0.04}
        />
        <SceneClock />
        <Landscape />
        <Site />
        <OrbitControls
          makeDefault
          target={[0, 2, 0]}
          minDistance={12}
          maxDistance={60}
          maxPolarAngle={Math.PI / 2.08}
          minPolarAngle={0.2}
        />
      </Canvas>
    </div>
  );
}

export default memo(ConstructionScene);
