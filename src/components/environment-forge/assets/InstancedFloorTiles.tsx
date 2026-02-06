'use client';

import React, { useMemo, useRef, useLayoutEffect } from 'react';
import * as THREE from 'three';
import { PaintedCell } from '@/types/battleMap';
import TextureCache from './TextureCache';

interface InstancedFloorTilesProps {
  tiles: PaintedCell[];
  cellSize: number;
  gridWidth: number;
  gridHeight: number;
  floorHeight: number;
}

const InstancedFloorTiles: React.FC<InstancedFloorTilesProps> = ({
  tiles,
  cellSize,
  gridWidth,
  gridHeight,
  floorHeight,
}) => {
  // Group tiles by texture + floor level to minimize draw calls
  const tileGroups = useMemo(() => {
    const groups = new Map<string, {
      positions: Array<[number, number, number]>;
      material: THREE.MeshStandardMaterial;
    }>();
    const textureCache = TextureCache.getInstance();

    tiles.forEach((cell) => {
      const floor = cell.floor ?? 0;
      const textureKey = cell.texture || `color-${cell.color || '#808080'}`;
      const groupKey = `${textureKey}-floor-${floor}`;

      const col = Math.floor(cell.x * gridWidth);
      const row = Math.floor(cell.y * gridHeight);
      const worldX = col - gridWidth / 2 + 0.5;
      const worldZ = row - gridHeight / 2 + 0.5;
      const yOffset = floor * floorHeight + 0.03;

      if (!groups.has(groupKey)) {
        let material: THREE.MeshStandardMaterial;
        if (cell.texture) {
          const texture = textureCache.loadTexture(cell.texture);
          material = new THREE.MeshStandardMaterial({
            map: texture,
            roughness: 0.8,
          });
        } else {
          material = new THREE.MeshStandardMaterial({
            color: cell.color || '#808080',
            roughness: 0.8,
          });
        }

        groups.set(groupKey, {
          positions: [],
          material,
        });
      }

      groups.get(groupKey)!.positions.push([worldX, yOffset, worldZ]);
    });

    return Array.from(groups.entries());
  }, [tiles, gridWidth, gridHeight, floorHeight]);

  return (
    <>
      {tileGroups.map(([groupKey, group]) => (
        <InstancedGroup
          key={groupKey}
          positions={group.positions}
          material={group.material}
        />
      ))}
    </>
  );
};

const InstancedGroup: React.FC<{
  positions: Array<[number, number, number]>;
  material: THREE.MeshStandardMaterial;
}> = ({ positions, material }) => {
  const meshRef = useRef<THREE.InstancedMesh>(null);

  useLayoutEffect(() => {
    if (!meshRef.current) return;

    const matrix = new THREE.Matrix4();
    positions.forEach((position, i) => {
      matrix.setPosition(...position);
      meshRef.current!.setMatrixAt(i, matrix);
    });
    meshRef.current.instanceMatrix.needsUpdate = true;
  }, [positions]);

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, positions.length]} frustumCulled={false} castShadow receiveShadow>
      <boxGeometry args={[1, 0.05, 1]} />
      <primitive object={material} attach="material" />
    </instancedMesh>
  );
};

export default InstancedFloorTiles;
