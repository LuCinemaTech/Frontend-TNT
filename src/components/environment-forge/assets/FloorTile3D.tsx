'use client';

import React, { useMemo, useState } from 'react';
import { Box, Edges } from '@react-three/drei';
import * as THREE from 'three';
import { FloorTile3DProps } from './types';
import TextureCache from './TextureCache';

const FloorTile3D: React.FC<FloorTile3DProps> = ({ 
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
  const [hovered, setHovered] = useState(false);
  
  // cell.x and cell.y are normalized (0-1), convert to grid coordinates
  const col = Math.floor(cell.x * gridWidth);
  const row = Math.floor(cell.y * gridHeight);
  
  const worldX = col - (gridWidth / 2) + 0.5;
  const worldZ = row - (gridHeight / 2) + 0.5;
  
  const material = useMemo(() => {
    if (cell.texture) {
      const textureCache = TextureCache.getInstance();
      const texture = textureCache.loadTexture(cell.texture);
      return new THREE.MeshStandardMaterial({
        map: texture,
        roughness: 0.8,
      });
    }
    return new THREE.MeshStandardMaterial({
      color: cell.color || '#808080',
      roughness: 0.8,
    });
  }, [cell.texture, cell.color]);
  
  const handlePointerOver = () => {
    if (isEraseMode) {
      setHovered(true);
      onEraseHoverStart?.();
      // If dragging tiles (not other types), select this tile for deletion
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
      // Select this tile for deletion (pass col and row for rectangle selection)
      onSelect?.(cellIndex, col, row);
    }
  };
  
  const handlePointerUp = () => {
    if (isEraseMode) {
      onEraseDragEnd?.();
    }
  };
  
  // Show red highlight when:
  // - Hovered (always show hover feedback)
  // - OR selected AND eraseTarget matches (only show selection for same type)
  const showHighlight = isEraseMode && (hovered || (isSelected && (eraseTarget === null || eraseTarget === 'tile')));
  
  return (
    <Box
      args={[1, 0.05, 1]}
      position={[worldX, yOffset + 0.03, worldZ]}
      material={material}
      castShadow
      receiveShadow
      onPointerOver={handlePointerOver}
      onPointerOut={handlePointerOut}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
    >
      {showHighlight && (
        <Edges color="#ef4444" lineWidth={3} />
      )}
    </Box>
  );
};

export default FloorTile3D;
