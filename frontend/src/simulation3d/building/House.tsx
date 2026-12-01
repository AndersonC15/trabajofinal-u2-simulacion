import { useLayoutEffect, useRef } from 'react';
import { Object3D, Shape } from 'three';
import type { InstancedMesh } from 'three';
import { Box, Beam, ProgressGroup } from '../scene/primitives';
import type { Position } from '../scene/primitives';

type Opening = { x: number; bottom: number; width: number; height: number };
const frontWindows: Opening[] = [-2.4, 2.4].map((x) => ({
  x,
  bottom: 0.85,
  width: 1.5,
  height: 1.25,
}));
const sideWindows: Opening[] = [-1.6, 1.6].map((x) => ({
  x,
  bottom: 0.85,
  width: 1.3,
  height: 1.25,
}));
const entrance: Opening = { x: 0, bottom: 0, width: 1.3, height: 2.2 };

function BrickPanel({
  width,
  height,
  x,
  y,
}: {
  width: number;
  height: number;
  x: number;
  y: number;
}) {
  const mesh = useRef<InstancedMesh>(null);
  const columns = Math.ceil(width / 0.48),
    rows = Math.ceil(height / 0.23);
  useLayoutEffect(() => {
    if (!mesh.current) return;
    const object = new Object3D();
    let index = 0;
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < columns; col++) {
        object.position.set(
          x - width / 2 + ((col + 0.5) * width) / columns,
          y - height / 2 + ((row + 0.5) * height) / rows,
          0,
        );
        object.scale.set(width / columns - 0.012, height / rows - 0.014, 0.24);
        object.updateMatrix();
        mesh.current.setMatrixAt(index++, object.matrix);
      }
    }
    mesh.current.instanceMatrix.needsUpdate = true;
  }, [columns, rows, width, height, x, y]);
  return (
    <instancedMesh
      ref={mesh}
      args={[undefined, undefined, columns * rows]}
      castShadow
      receiveShadow
    >
      <boxGeometry />
      <meshStandardMaterial color="#b16a4c" roughness={1} />
    </instancedMesh>
  );
}

/** All three layers share the same openings: glazing never covers a solid wall. */
function Wall({
  width,
  openings,
  finish,
}: {
  width: number;
  openings: Opening[];
  finish: 'brick' | 'plaster' | 'paint';
}) {
  const xs = [
    ...new Set([
      -width / 2,
      width / 2,
      ...openings.flatMap((o) => [o.x - o.width / 2, o.x + o.width / 2]),
    ]),
  ].sort((a, b) => a - b);
  const ys = [
    ...new Set([0, 2.35, ...openings.flatMap((o) => [o.bottom, o.bottom + o.height])]),
  ].sort((a, b) => a - b);
  return (
    <>
      {xs.slice(1).flatMap((right, xi) =>
        ys.slice(1).map((top, yi) => {
          const left = xs[xi],
            bottom = ys[yi],
            x = (left + right) / 2,
            y = (bottom + top) / 2;
          if (
            openings.some(
              (o) =>
                x > o.x - o.width / 2 &&
                x < o.x + o.width / 2 &&
                y > o.bottom &&
                y < o.bottom + o.height,
            )
          )
            return null;
          return finish === 'brick' ? (
            <BrickPanel
              key={`${xi}-${yi}`}
              width={right - left}
              height={top - bottom}
              x={x}
              y={y}
            />
          ) : (
            <Box
              key={`${xi}-${yi}`}
              position={[x, y, 0]}
              size={[right - left, top - bottom, finish === 'paint' ? 0.35 : 0.3]}
              color={finish === 'paint' ? '#f0e9da' : '#c9c6bb'}
            />
          );
        }),
      )}
    </>
  );
}
function Facades({ finish }: { finish: 'brick' | 'plaster' | 'paint' }) {
  return (
    <>
      {[0.32, 3.07].map((y, floor) => (
        <group key={y}>
          <group position={[0, y, 3.2]}>
            <Wall
              width={8}
              openings={floor ? frontWindows : [...frontWindows, entrance]}
              finish={finish}
            />
          </group>
          <group position={[0, y, -3.2]} rotation={[0, Math.PI, 0]}>
            <Wall width={8} openings={frontWindows} finish={finish} />
          </group>
          {[-1, 1].map((side) => (
            <group key={side} position={[side * 4, y, 0]} rotation={[0, (side * Math.PI) / 2, 0]}>
              <Wall width={6.4} openings={sideWindows} finish={finish} />
            </group>
          ))}
        </group>
      ))}
    </>
  );
}
function Window({ opening }: { opening: Opening }) {
  const { x, width, bottom, height } = opening,
    y = bottom + height / 2;
  return (
    <group position={[x, y, 0.08]}>
      <mesh position={[0, 0, 0.04]} castShadow>
        <boxGeometry args={[width - 0.06, height - 0.06, 0.06]} />
        <meshStandardMaterial color="#709fab" metalness={0.35} roughness={0.18} />
      </mesh>
      {[-1, 1].map((side) => (
        <group key={side}>
          <Box
            position={[(side * width) / 2, 0, 0.13]}
            size={[0.09, height + 0.18, 0.15]}
            color="#fbf7ed"
          />
          <Box
            position={[0, (side * height) / 2, 0.13]}
            size={[width + 0.16, 0.09, 0.15]}
            color="#fbf7ed"
          />
        </group>
      ))}
      <Box position={[0, 0, 0.14]} size={[0.045, height, 0.1]} color="#f7f4eb" />
      <Box
        position={[0, -height / 2 - 0.08, 0.18]}
        size={[width + 0.3, 0.08, 0.4]}
        color="#c7c4b7"
      />
      <Box
        position={[-width * 0.22, 0.1, 0.08]}
        size={[0.05, height * 0.7, 0.02]}
        color="#b9dae1"
        rotation={[0, 0, -0.18]}
      />
    </group>
  );
}
function Roof() {
  const gable = new Shape();
  gable.moveTo(-4.1, 5.62);
  gable.lineTo(4.1, 5.62);
  gable.lineTo(0, 7.31);
  gable.closePath();
  return (
    <>
      {[-3.22, 3.22].map((z) => (
        <mesh key={z} position={[0, 0, z]} rotation={[0, z < 0 ? Math.PI : 0, 0]} castShadow>
          <shapeGeometry args={[gable]} />
          <meshStandardMaterial color="#e5ddc9" />
        </mesh>
      ))}
      {[-1, 1].map((side) => (
        <group
          key={side}
          position={[side * 2.3, 6.6, 0]}
          rotation={[0, 0, -side * Math.atan(1.9 / 4.6)]}
        >
          <Box size={[5, 0.16, 7.7]} color="#9d523c" />
          {Array.from({ length: 10 }, (_, i) => (
            <Box
              key={i}
              position={[-2.25 + i * 0.5, 0.1, 0]}
              size={[0.07, 0.07, 7.68]}
              color={i % 2 ? '#b66b4b' : '#aa5d42'}
            />
          ))}
          {[-3.85, 3.85].map((z) => (
            <Box key={z} position={[0, -0.04, z]} size={[5.05, 0.24, 0.12]} color="#e8e0cc" />
          ))}
        </group>
      ))}
      <Beam from={[0, 7.65, -3.9]} to={[0, 7.65, 3.9]} width={0.2} color="#ad6447" />
      {[-1, 1].map((side) => (
        <group key={side}>
          <Box position={[side * 4.66, 5.56, 0]} size={[0.17, 0.18, 7.8]} color="#545b58" />
          <Beam
            from={[side * 4.2, 5.55, -3.45]}
            to={[side * 4.2, 0.2, -3.45]}
            width={0.09}
            color="#696f68"
          />
        </group>
      ))}
    </>
  );
}
export function House() {
  const columns: Position[] = [
    [-4, 0, -3.2],
    [0, 0, -3.2],
    [4, 0, -3.2],
    [-4, 0, 0],
    [4, 0, 0],
    [-4, 0, 3.2],
    [4, 0, 3.2],
  ];
  return (
    <group name="house">
      <ProgressGroup activity="foundation">
        <Box position={[0, -0.12, 0]} size={[8.8, 0.88, 7.2]} color="#aaa99f" />
        {columns.map(([x, , z], i) => (
          <Box key={i} position={[x, -0.7, z]} size={[1.05, 0.6, 1.05]} color="#91978f" />
        ))}
        <Box position={[0, 0.3, 0]} size={[8.9, 0.12, 7.3]} color="#d7d0bf" />
      </ProgressGroup>
      <ProgressGroup activity="columns">
        {columns.map(([x, , z], i) => (
          <Box key={i} position={[x, 2.92, z]} size={[0.34, 5.6, 0.34]} color="#c9c6b9" />
        ))}
      </ProgressGroup>
      <ProgressGroup activity="beams">
        <Box position={[0, 2.88, 0]} size={[8.55, 0.25, 6.75]} color="#b8b4aa" />
        {[2.75, 5.5].map((y) => (
          <group key={y}>
            {[-3.2, 3.2].map((z) => (
              <Box key={z} position={[0, y, z]} size={[8.5, 0.26, 0.32]} color="#c1bcb0" />
            ))}
            {[-4, 4].map((x) => (
              <Box key={x} position={[x, y, 0]} size={[0.32, 0.26, 6.5]} color="#c1bcb0" />
            ))}
          </group>
        ))}
      </ProgressGroup>
      <ProgressGroup activity="walls">
        <Facades finish="brick" />
      </ProgressGroup>
      <ProgressGroup activity="roof">
        <Roof />
      </ProgressGroup>
      <ProgressGroup activity="plastering">
        <Facades finish="plaster" />
      </ProgressGroup>
      <ProgressGroup activity="painting">
        <Facades finish="paint" />
        {[0.5, 2.87, 5.53].map((y) => (
          <group key={y}>
            {[-3.2, 3.2].map((z) => (
              <Box key={z} position={[0, y, z]} size={[8.65, 0.19, 0.48]} color="#d1d3c7" />
            ))}
            {[-4, 4].map((x) => (
              <Box key={x} position={[x, y, 0]} size={[0.48, 0.19, 6.7]} color="#d1d3c7" />
            ))}
          </group>
        ))}
        {columns.map(([x, , z], i) => (
          <Box key={i} position={[x, 2.94, z]} size={[0.4, 5.5, 0.4]} color="#f6f1e4" />
        ))}
        <Box position={[0, 4.25, 3.39]} size={[1.55, 2.15, 0.07]} color="#9d7658" />
        {[-3.15, 3.15].map((x) => (
          <Box key={x} position={[x, 0.94, 3.42]} size={[0.17, 0.2, 0.14]} color="#424f51" />
        ))}
      </ProgressGroup>
      <ProgressGroup activity="flooring">
        {[0.36, 3.04].map((y) => (
          <Box key={y} position={[0, y, 0]} size={[7.8, 0.07, 6.2]} color="#e7d9bd" />
        ))}
      </ProgressGroup>
      <ProgressGroup activity="doors">
        <Box position={[0, 1.43, 3.22]} size={[1.25, 2.18, 0.17]} color="#795136" />
        {[0.8, 1.4, 2].map((y) => (
          <Box key={y} position={[0, y, 3.32]} size={[1.05, 0.025, 0.02]} color="#b18b60" />
        ))}
        <Box position={[0.44, 1.42, 3.36]} size={[0.055, 0.28, 0.06]} color="#d6c697" />
        <Box position={[0, 2.64, 3.6]} size={[2.05, 0.12, 1.1]} color="#626e68" />
      </ProgressGroup>
      <ProgressGroup activity="windows">
        {[0.32, 3.07].map((y) => (
          <group key={y}>
            {[-1, 1].map((side) => (
              <group key={side}>
                <group position={[0, y, side * 3.2]} rotation={[0, side < 0 ? Math.PI : 0, 0]}>
                  {frontWindows.map((opening) => (
                    <Window key={opening.x} opening={opening} />
                  ))}
                </group>
                <group position={[side * 4, y, 0]} rotation={[0, (side * Math.PI) / 2, 0]}>
                  {sideWindows.map((opening) => (
                    <Window key={opening.x} opening={opening} />
                  ))}
                </group>
              </group>
            ))}
          </group>
        ))}
      </ProgressGroup>
      <ProgressGroup activity="electrical">
        <Beam from={[-3.65, 0.4, 2.4]} to={[-3.65, 2.4, 2.4]} width={0.04} color="#e0b54e" />
      </ProgressGroup>
      <ProgressGroup activity="plumbing">
        <Beam from={[3.65, 0.4, -1]} to={[3.65, 2.1, -1]} width={0.09} color="#6c9ca6" />
      </ProgressGroup>
      <ProgressGroup activity="accessories">
        <Box position={[0, 0.13, 3.9]} size={[2.15, 0.25, 0.6]} color="#d4d1c4" />
        {Array.from({ length: 6 }, (_, i) => (
          <Box
            key={i}
            position={[0, 0.06, 4.55 + i * 0.6]}
            size={[2, 0.12, 0.55]}
            color={i % 2 ? '#c5c4b6' : '#d4d1c5'}
          />
        ))}
        {[-1, 1].map((side) => (
          <group key={side}>
            <Box position={[side * 5.6, 0.015, 0]} size={[2.1, 0.05, 8.7]} color="#7e9c59" />
            {[-2.8, 0, 2.8].map((z) => (
              <group key={z} position={[side * 5.7, 0, z]}>
                <Box position={[0, 0.22, 0]} size={[0.9, 0.45, 0.9]} color="#aa8d6d" />
                <mesh position={[0, 0.72, 0]} castShadow>
                  <sphereGeometry args={[0.55, 10, 8]} />
                  <meshStandardMaterial color="#638848" roughness={1} />
                </mesh>
              </group>
            ))}
          </group>
        ))}
      </ProgressGroup>
    </group>
  );
}
