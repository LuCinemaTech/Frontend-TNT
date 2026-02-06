'use client';

import React, { useMemo, useState, useRef } from 'react';
import { Box, Edges } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { FloorTile3DProps } from './types';
import TextureCache from './TextureCache';

/**
 * LOD (Level of Detail) Floor Tile Component
 * Adjusts texture quality and geometry detail based on camera distance
 */
const LODFloorTile3D: React.FC<FloorTile3DProps> = ({ 
  cell, 
  cellSize,
  gridWidth, 
  gridHeight, 
  yOffset = 0,
  isEraseMode = false,
  isDraggingErase = false,
  eraseTarget = null,
  isSelected = false,
  onErase,
  onSelect,
  cellIndex,
  onEraseHoverStart,
  onEraseHoverEnd,
  onEraseDragStart,
  onEraseDragEnd
}) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const [lodLevel, setLodLevel] = useState<'high' | 'medium' | 'low'>('high');
  const [hovered, setHovered] = useState(false);
  
  // Update LOD level based on camera distance
  useFrame(({ camera }) => {
    if (!meshRef.current) return;
    
    const distance = camera.position.distanceTo(meshRef.current.position);
    
    if (distance < 15) {
      setLodLevel('high');
    } else if (distance < 30) {
      setLodLevel('medium');
    } else {
      setLodLevel('low');
    }
  });
  
  const col = Math.floor(cell.x * gridWidth);
  const row = Math.floor(cell.y * gridHeight);
  
  const worldX = col - (gridWidth / 2) + 0.5;
  const worldZ = row - (gridHeight / 2) + 0.5;
  
  const material = useMemo(() => {
    if (cell.texture && lodLevel !== 'low') {
      const textureCache = TextureCache.getInstance();
      const texture = textureCache.loadTexture(cell.texture);
      
      // Use simpler materials for distant tiles
      return new THREE.MeshStandardMaterial({
        map: texture,
        roughness: lodLevel === 'high' ? 0.8 : 0.7,
      });
    }
    return new THREE.MeshStandardMaterial({
      color: cell.color || '#808080',
      roughness: lodLevel === 'high' ? 0.8 : 0.7,
    });
  }, [cell.texture, cell.color, lodLevel]);
  
  const handlePointerOver = () => {
    if (isEraseMode) {
      setHovered(true);
      onEraseHoverStart?.();
      if (isDraggingErase && eraseTarget === 'tile' && onSelect && cellIndex !== undefined) {
        onSelect(cellIndex, col, row);
      }
    }
  };
  
  const handlePointerOut = () => {
    setHovered(false);
    onEraseHoverEnd?.();
  };
  
  const handlePointerDown = (e: { button: number; stopPropagation: () => void }) => {
    if (isEraseMode && cellIndex !== undefined && e.button === 0) {
      e.stopPropagation();
      onEraseDragStart?.();
      onSelect?.(cellIndex, col, row);
    }
  };
  
  const handlePointerUp = () => {
    if (isEraseMode) {
      onEraseDragEnd?.();
    }
  };
  
  const showHighlight = isEraseMode && (hovered || isSelected);
  
  // Reduce geometry segments for distant tiles
  const segments = lodLevel === 'high' ? 1 : 1;

  return (
    <mesh
      ref={meshRef}
      position={[worldX, yOffset + 0.03, worldZ]}
      rotation={[-Math.PI / 2, 0, 0]}
      material={material}
      castShadow={lodLevel === 'high'}
      receiveShadow={lodLevel === 'high'}
      onPointerOver={handlePointerOver}
      onPointerOut={handlePointerOut}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
    >
      <planeGeometry args={[cellSize, cellSize, segments, segments]} />
      
      {showHighlight && lodLevel !== 'low' && (
        <>
          <meshBasicMaterial color="#ef4444" transparent opacity={0.5} />
          <Edges color="#ef4444" />
        </>
      )}
    </mesh>
  );
};

export default LODFloorTile3D;
