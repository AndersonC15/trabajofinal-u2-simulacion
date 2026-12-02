import { useFrame } from '@react-three/fiber';
import { useLayoutEffect, useRef } from 'react';
import type { ReactNode } from 'react';
import { Vector3, Quaternion, Plane, Mesh } from 'three';
import type { Group } from 'three';
import { progressFor } from '../animations/constructionState';

export type Position = [number, number, number];
export function Box({
  position = [0, 0, 0],
  size,
  color = '#d4c5b0',
  rotation = [0, 0, 0],
}: {
  position?: Position;
  size: Position;
  color?: string;
  rotation?: Position;
}) {
  return (
    <mesh position={position} rotation={rotation} castShadow receiveShadow>
      <boxGeometry args={size} />
      <meshStandardMaterial color={color} roughness={0.9} />
    </mesh>
  );
}
export function Beam({
  from,
  to,
  width = 0.12,
  color = '#c9955c',
}: {
  from: Position;
  to: Position;
  width?: number;
  color?: string;
}) {
  const direction = new Vector3(...to).sub(new Vector3(...from));
  const quaternion = new Quaternion().setFromUnitVectors(
    new Vector3(0, 1, 0),
    direction.clone().normalize(),
  );
  return (
    <mesh
      position={new Vector3(...from).add(new Vector3(...to)).multiplyScalar(0.5)}
      quaternion={quaternion}
      castShadow
    >
      <boxGeometry args={[width, direction.length(), width]} />
      <meshStandardMaterial color={color} />
    </mesh>
  );
}
export function ProgressGroup({
  activity,
  preview = 1,
  children,
  position = [0, 0, 0],
}: {
  activity: string;
  preview?: number;
  children: ReactNode;
  position?: Position;
}) {
  const group = useRef<Group>(null);
  const clippingPlane = useRef(new Plane(new Vector3(0, -1, 0), 100));
  useLayoutEffect(() => {
    group.current?.traverse((object) => {
      if (object instanceof Mesh) {
        for (const material of Array.isArray(object.material)
          ? object.material
          : [object.material]) {
          material.clippingPlanes = [clippingPlane.current];
          material.clipShadows = true;
          material.needsUpdate = true;
        }
      }
    });
  }, [clippingPlane]);
  useFrame(() => {
    if (group.current) {
      const progress = progressFor(activity, preview);
      group.current.visible = progress > 0;
      const heights: Record<string, number> = {
        foundation: 0.5,
        columns: 5.8,
        beams: 5.8,
        walls: 5.5,
        roof: 7.7,
        plastering: 5.5,
        painting: 5.5,
        flooring: 3.2,
        doors: 2.6,
        windows: 5.2,
        electrical: 2.6,
        plumbing: 2.6,
        accessories: 2,
      };
      const base = activity === 'roof' ? 5.6 : 0;
      clippingPlane.current.constant =
        progress >= 1 ? 100 : base + ((heights[activity] || 6) - base) * progress;
    }
  });
  return (
    <group ref={group} position={position}>
      {children}
    </group>
  );
}
