import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { useEffect, useRef } from 'react';
import type { Mesh } from 'three';
import type { VisualSimulationState } from '../../types/domain';
import { usePlaybackStore } from '../../store/playbackStore';
import { activityProgress } from '../../utils/activityProgress';

function PreviewGeometry({ activities }: Pick<VisualSimulationState, 'activities'>) {
  const marker = useRef<Mesh>(null);
  const invalidate = useThree((state) => state.invalidate);
  useEffect(() => usePlaybackStore.subscribe(() => invalidate()), [invalidate]);
  useFrame((_, delta) => {
    usePlaybackStore.getState().advance(delta);
    const state = usePlaybackStore.getState();
    if (marker.current && activities[0]) {
      const progress = activityProgress(state.currentTime, activities[0].start, activities[0].end);
      marker.current.scale.y = 0.1 + progress * 0.9;
      marker.current.position.y = (0.1 + progress * 0.9) / 2;
    }
  });
  return (
    <>
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[14, 14]} />
        <meshStandardMaterial color="#d7cdb7" />
      </mesh>
      <mesh ref={marker} position={[0, 0.5, 0]}>
        <boxGeometry args={[2, 1, 2]} />
        <meshStandardMaterial color="#d97706" flatShading />
      </mesh>
      <mesh position={[3, 0.6, 0]}>
        <coneGeometry args={[0.8, 1.2, 5]} />
        <meshStandardMaterial color="#334e68" flatShading />
      </mesh>
    </>
  );
}

export default function InfrastructureScene(state: VisualSimulationState) {
  const playing = usePlaybackStore((store) => store.playbackState === 'playing');
  return (
    <div className="scene-container" aria-label="Escena geométrica de infraestructura">
      <Canvas
        camera={{ position: [9, 7, 10], fov: 45 }}
        dpr={[1, 1.5]}
        frameloop={playing ? 'always' : 'demand'}
        fallback={
          <p role="alert">Este navegador no ofrece WebGL. Puedes utilizar las demás vistas.</p>
        }
      >
        <color attach="background" args={['#e8eef2']} />
        <ambientLight intensity={0.8} />
        <directionalLight position={[4, 8, 6]} intensity={2} />
        <PreviewGeometry activities={state.activities} />
        <OrbitControls makeDefault minDistance={4} maxDistance={30} maxPolarAngle={Math.PI / 2} />
      </Canvas>
    </div>
  );
}
