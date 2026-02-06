'use client';

import React, { useMemo } from 'react';
import { Box } from '@react-three/drei';
import * as THREE from 'three';

export interface SimpleWall3DProps {
  col: number;
  row: number;
  gridWidth: number;
  gridHeight: number;
  rotation?: number;
  wallHeight?: number;
  yOffset?: number;
  color?: string;
  isEraseMode?: boolean;
  onErase?: () => void;
  onEraseHoverStart?: () => void;
  onEraseHoverEnd?: () => void;
}

const SimpleWall3D: React.FC<SimpleWall3DProps> = ({
  col,
  row,
  gridWidth,
  gridHeight,
  rotation = 0,
  wallHeight = 2.0,
  yOffset = 0,
  color = '#9CA3AF',
  isEraseMode = false,
  onErase,
  onEraseHoverStart,
  onEraseHoverEnd,
}) => {
  const [isHovered, setIsHovered] = React.useState(false);
  const thickness = 0.2;
  const wallLength = 1.0;
  
  // Determine if wall is vertical or horizontal based on rotation
  const isVertical = rotation === 90 || rotation === 270;
  
  // Convert grid coordinates to world coordinates (at grid lines, like existing walls)
  const worldStartX = col - (gridWidth / 2);
  const worldStartZ = row - (gridHeight / 2);
  
  // Position based on orientation (center of the wall segment)
  const posX = isVertical ? worldStartX : worldStartX + wallLength / 2;
  const posZ = isVertical ? worldStartZ + wallLength / 2 : worldStartZ;
  
  // Size based on orientation
  const sizeX = isVertical ? thickness : wallLength;
  const sizeY = wallHeight;
  const sizeZ = isVertical ? wallLength : thickness;
  
  // Material for the wall - same grey as wall tops
  const material = useMemo(() => {
    return new THREE.MeshStandardMaterial({
      color: color,
      roughness: 0.6,
      metalness: 0.4,
    });
  }, [color]);

  // Highlight for erase mode
  const renderHighlight = () => {
    if (!isEraseMode || !isHovered) return null;
    
    return (
      <Box
        args={[sizeX + 0.1, sizeY + 0.1, sizeZ + 0.1]}
      >
        <meshBasicMaterial
          transparent
          opacity={0.4}
          color="#ef4444"
        />
      </Box>
    );
  };

  const handlePointerOver = (e: any) => {    if (isEraseMode) {
      e.stopPropagation();
      setIsHovered(true);
      onEraseHoverStart?.();
    }
  };

  const handlePointerOut = () => {
    setIsHovered(false);
    onEraseHoverEnd?.();
  };

  const handlePointerDown = (e: any) => {
    if (isEraseMode && e.button === 0) {
      e.stopPropagation();
      onErase?.();
    }
  };

  return (
    <group
      position={[posX, yOffset + wallHeight / 2, posZ]}
      onPointerOver={handlePointerOver}
      onPointerOut={handlePointerOut}
      onPointerDown={handlePointerDown}
    >
      <Box
        args={[sizeX, sizeY, sizeZ]}
        material={material}
        castShadow
        receiveShadow
      />
      {renderHighlight()}
    </group>
  );
};

export default SimpleWall3D;
