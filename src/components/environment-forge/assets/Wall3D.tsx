'use client';

import React, { useMemo, useState } from 'react';
import { Box } from '@react-three/drei';
import * as THREE from 'three';
import { MergedWall3DProps, MergedWallSegment } from './types';
import { WallEdge } from '@/types/battleMap';
import TextureCache from './TextureCache';

// Merge connected walls into segments for better rendering performance
export function mergeWalls(walls: WallEdge[]): MergedWallSegment[] {
  const segments: MergedWallSegment[] = [];
  const processed = new Set<string>();
  
  for (const wall of walls) {
    const key = `${wall.col}-${wall.row}-${wall.edge}-${wall.floor ?? 0}`;
    if (processed.has(key)) continue;
    
    const floor = wall.floor ?? 0;
    const isVertical = wall.edge === 'left' || wall.edge === 'right';
    
    if (isVertical) {
      const lineCol = wall.edge === 'right' ? wall.col + 1 : wall.col;
      let startRow = wall.row;
      let endRow = wall.row;
      
      let checkRow = wall.row - 1;
      while (checkRow >= 0) {
        const neighbor = walls.find(w => 
          w.edge === wall.edge && 
          w.col === wall.col && 
          w.row === checkRow && 
          (w.floor ?? 0) === floor &&
          w.texture === wall.texture &&
          w.color === wall.color
        );
        if (neighbor) {
          startRow = checkRow;
          processed.add(`${neighbor.col}-${neighbor.row}-${neighbor.edge}-${floor}`);
          checkRow--;
        } else break;
      }
      
      checkRow = wall.row + 1;
      while (true) {
        const neighbor = walls.find(w => 
          w.edge === wall.edge && 
          w.col === wall.col && 
          w.row === checkRow && 
          (w.floor ?? 0) === floor &&
          w.texture === wall.texture &&
          w.color === wall.color
        );
        if (neighbor) {
          endRow = checkRow;
          processed.add(`${neighbor.col}-${neighbor.row}-${neighbor.edge}-${floor}`);
          checkRow++;
        } else break;
      }
      
      processed.add(key);
      segments.push({
        startCol: lineCol,
        startRow: startRow,
        length: endRow - startRow + 1,
        isVertical: true,
        edge: wall.edge,
        texture: wall.texture,
        color: wall.color,
        floor
      });
    } else {
      const lineRow = wall.edge === 'bottom' ? wall.row + 1 : wall.row;
      let startCol = wall.col;
      let endCol = wall.col;
      
      let checkCol = wall.col - 1;
      while (checkCol >= 0) {
        const neighbor = walls.find(w => 
          w.edge === wall.edge && 
          w.row === wall.row && 
          w.col === checkCol && 
          (w.floor ?? 0) === floor &&
          w.texture === wall.texture &&
          w.color === wall.color
        );
        if (neighbor) {
          startCol = checkCol;
          processed.add(`${neighbor.col}-${neighbor.row}-${neighbor.edge}-${floor}`);
          checkCol--;
        } else break;
      }
      
      checkCol = wall.col + 1;
      while (true) {
        const neighbor = walls.find(w => 
          w.edge === wall.edge && 
          w.row === wall.row && 
          w.col === checkCol && 
          (w.floor ?? 0) === floor &&
          w.texture === wall.texture &&
          w.color === wall.color
        );
        if (neighbor) {
          endCol = checkCol;
          processed.add(`${neighbor.col}-${neighbor.row}-${neighbor.edge}-${floor}`);
          checkCol++;
        } else break;
      }
      
      processed.add(key);
      segments.push({
        startCol: startCol,
        startRow: lineRow,
        length: endCol - startCol + 1,
        isVertical: false,
        edge: wall.edge,
        texture: wall.texture,
        color: wall.color,
        floor
      });
    }
  }
  
  return segments;
}

const MergedWall3D: React.FC<MergedWall3DProps> = ({ 
  segment, 
  allWalls, 
  gridWidth, 
  gridHeight, 
  wallHeight, 
  yOffset = 0, 
  clipY,
  isEraseMode = false,
  isDraggingErase = false,
  eraseTarget = null,
  selectedWallKeys = new Set(),
  onEraseWall,
  onSelectWall,
  onEraseHoverStart,
  onEraseHoverEnd,
  onEraseDragStart,
  onEraseDragEnd,
  onWallHover,
  onWallHoverEnd,
  onWallClick
}) => {
  // Track hovered segment position (not just boolean)
  const [hoveredSegment, setHoveredSegment] = useState<{ col: number; row: number } | null>(null);
  const thickness = 0.2;
  
  const hasPerpendicularAt = (checkX: number, checkZ: number, needVertical: boolean): boolean => {
    return allWalls.some(w => {
      const wFloor = w.floor ?? 0;
      if (wFloor !== segment.floor) return false;
      
      if (needVertical) {
        if (w.edge === 'left' && w.col === checkX && (w.row === checkZ || w.row === checkZ - 1)) return true;
        if (w.edge === 'right' && w.col === checkX - 1 && (w.row === checkZ || w.row === checkZ - 1)) return true;
      } else {
        if (w.edge === 'top' && w.row === checkZ && (w.col === checkX || w.col === checkX - 1)) return true;
        if (w.edge === 'bottom' && w.row === checkZ - 1 && (w.col === checkX || w.col === checkX - 1)) return true;
      }
      return false;
    });
  };
  
  let cornerStart = false;
  let cornerEnd = false;
  
  if (segment.isVertical) {
    cornerStart = hasPerpendicularAt(segment.startCol, segment.startRow, false);
    cornerEnd = hasPerpendicularAt(segment.startCol, segment.startRow + segment.length, false);
  } else {
    cornerStart = hasPerpendicularAt(segment.startCol, segment.startRow, true);
    cornerEnd = hasPerpendicularAt(segment.startCol + segment.length, segment.startRow, true);
  }
  
  const extendStart = cornerStart ? thickness / 2 : 0;
  const extendEnd = cornerEnd ? thickness / 2 : 0;
  const totalLength = segment.length + extendStart + extendEnd;
  
  // Make walls slightly taller and start slightly lower to ensure seamless floor connections
  const extraHeight = 0.1;
  const wallTop = yOffset + wallHeight + extraHeight;
  const actualHeight = clipY !== undefined && wallTop >= clipY 
    ? Math.max(0, clipY - (yOffset - extraHeight)) 
    : wallHeight + extraHeight * 2;
  
  if (actualHeight <= 0) return null;
  
  const worldStartX = segment.startCol - (gridWidth / 2);
  const worldStartZ = segment.startRow - (gridHeight / 2);
  
  const offsetAdjust = (extendEnd - extendStart) / 2;
  const posX = segment.isVertical 
    ? worldStartX 
    : worldStartX + segment.length / 2 + offsetAdjust;
  const posY = (yOffset - extraHeight) + actualHeight / 2;
  const posZ = segment.isVertical 
    ? worldStartZ + segment.length / 2 + offsetAdjust 
    : worldStartZ;
  
  const sizeX = segment.isVertical ? thickness : totalLength;
  const sizeY = actualHeight;
  const sizeZ = segment.isVertical ? totalLength : thickness;

  const texture = useMemo(() => {
    if (segment.texture) {
      const textureCache = TextureCache.getInstance();
      const tex = textureCache.loadTexture(segment.texture);
      // Clone texture to allow different repeat settings per wall segment
      const clonedTex = tex.clone();
      // Keep texture repeat constant - always 2 vertical repeats for normal wall height
      // The horizontal repeat scales with segment length
      clonedTex.repeat.set(segment.length, 2);
      clonedTex.needsUpdate = true;
      return clonedTex;
    }
    return null;
  }, [segment.texture, segment.length]);

  const materials = useMemo(() => {
    const texturedMat = texture 
      ? new THREE.MeshStandardMaterial({ map: texture, roughness: 0.9 })
      : new THREE.MeshStandardMaterial({ color: segment.color || '#8B4513', roughness: 0.9 });
    
    const transparentMat = new THREE.MeshStandardMaterial({ 
      transparent: true, 
      opacity: 0,
      depthWrite: false 
    });
    
    const topMat = new THREE.MeshStandardMaterial({ 
      color: '#9CA3AF',
      roughness: 0.6,
      metalness: 0.4
    });
    
    if (segment.isVertical) {
      return [
        texturedMat,
        texturedMat,
        topMat,
        texturedMat,
        cornerEnd ? transparentMat : texturedMat,
        cornerStart ? transparentMat : texturedMat,
      ];
    } else {
      return [
        cornerEnd ? transparentMat : texturedMat,
        cornerStart ? transparentMat : texturedMat,
        topMat,
        texturedMat,
        texturedMat,
        texturedMat,
      ];
    }
  }, [texture, segment.color, segment.isVertical, cornerStart, cornerEnd]);

  // Get the wall segment coordinates from a world position on the merged wall
  const getWallSegmentFromPosition = (worldX: number, worldZ: number): { col: number; row: number } => {
    // Convert world position back to grid coordinates
    const gridX = worldX + gridWidth / 2;
    const gridZ = worldZ + gridHeight / 2;
    
    let segmentIndex: number;
    if (segment.isVertical) {
      // For vertical walls, determine which row based on Z position
      segmentIndex = Math.floor(gridZ - segment.startRow + 0.5);
    } else {
      // For horizontal walls, determine which column based on X position
      segmentIndex = Math.floor(gridX - segment.startCol + 0.5);
    }
    
    // Clamp to valid range
    segmentIndex = Math.max(0, Math.min(segment.length - 1, segmentIndex));
    
    let col: number;
    let row: number;
    
    if (segment.isVertical) {
      col = segment.edge === 'right' ? segment.startCol - 1 : segment.startCol;
      row = segment.startRow + segmentIndex;
    } else {
      col = segment.startCol + segmentIndex;
      row = segment.edge === 'bottom' ? segment.startRow - 1 : segment.startRow;
    }
    
    return { col, row };
  };

  const selectWallSegments = () => {
    if (!onSelectWall) return;
    // Select all wall segments that make up this merged wall
    for (let i = 0; i < segment.length; i++) {
      let col: number;
      let row: number;
      
      if (segment.isVertical) {
        col = segment.edge === 'right' ? segment.startCol - 1 : segment.startCol;
        row = segment.startRow + i;
      } else {
        col = segment.startCol + i;
        row = segment.edge === 'bottom' ? segment.startRow - 1 : segment.startRow;
      }
      
      onSelectWall(col, row, segment.edge);
    }
  };

  const handlePointerOver = (e: { point: { x: number; z: number }; stopPropagation: () => void }) => {
    e.stopPropagation();
    const { col, row } = getWallSegmentFromPosition(e.point.x, e.point.z);
    
    if (isEraseMode) {
      setHoveredSegment({ col, row });
      onEraseHoverStart?.();
      // If dragging walls (not other types), select the specific wall segment under the pointer
      if (isDraggingErase && eraseTarget === 'wall' && onSelectWall) {
        onSelectWall(col, row, segment.edge);
      }
    } else {
      // In placement mode, notify about wall hover for preview
      onWallHover?.(col, row, segment.edge);
    }
  };

  const handlePointerMove = (e: { point: { x: number; z: number }; stopPropagation: () => void }) => {
    e.stopPropagation();
    const { col, row } = getWallSegmentFromPosition(e.point.x, e.point.z);
    
    if (isEraseMode) {
      setHoveredSegment({ col, row });
      // If dragging walls (not other types), select the specific wall segment under the pointer
      if (isDraggingErase && eraseTarget === 'wall' && onSelectWall) {
        onSelectWall(col, row, segment.edge);
      }
    } else {
      // In placement mode, notify about wall hover for preview
      onWallHover?.(col, row, segment.edge);
    }
  };

  const handlePointerOut = () => {
    setHoveredSegment(null);
    if (isEraseMode) {
      onEraseHoverEnd?.();
    } else {
      onWallHoverEnd?.();
    }
  };

  const handlePointerDown = (e: { button: number; stopPropagation: () => void; point: { x: number; z: number } }) => {
    if (e.button !== 0) return;
    e.stopPropagation();
    
    const { col, row } = getWallSegmentFromPosition(e.point.x, e.point.z);
    
    if (isEraseMode) {
      onEraseDragStart?.();
      // Select the specific wall segment under the pointer
      if (onSelectWall) {
        onSelectWall(col, row, segment.edge);
      }
    } else {
      // In placement mode, handle wall/door placement on the clicked wall
      onWallClick?.(col, row, segment.edge);
    }
  };

  const handlePointerUp = () => {
    if (isEraseMode) {
      onEraseDragEnd?.();
    }
  };

  // Calculate positions for individual segment highlights
  const getSegmentHighlightPosition = (segmentIndex: number): [number, number, number] => {
    if (segment.isVertical) {
      const segWorldZ = (segment.startRow + segmentIndex + 0.5) - (gridHeight / 2);
      return [worldStartX, posY, segWorldZ];
    } else {
      const segWorldX = (segment.startCol + segmentIndex + 0.5) - (gridWidth / 2);
      return [segWorldX, posY, worldStartZ];
    }
  };

  // Get list of segments to highlight (hovered or selected)
  // Hover highlight always shows, selection highlight only when eraseTarget matches
  const canShowSelection = eraseTarget === null || eraseTarget === 'wall';
  const highlightedSegments: number[] = [];
  if (isEraseMode) {
    for (let i = 0; i < segment.length; i++) {
      let col: number;
      let row: number;
      if (segment.isVertical) {
        col = segment.edge === 'right' ? segment.startCol - 1 : segment.startCol;
        row = segment.startRow + i;
      } else {
        col = segment.startCol + i;
        row = segment.edge === 'bottom' ? segment.startRow - 1 : segment.startRow;
      }
      
      const isThisSegmentHovered = hoveredSegment && hoveredSegment.col === col && hoveredSegment.row === row;
      const isThisSegmentSelected = selectedWallKeys.has(`${col}-${row}-${segment.edge}`);
      
      // Show highlight for hover (always) or selection (only if targeting walls)
      if (isThisSegmentHovered || (isThisSegmentSelected && canShowSelection)) {
        highlightedSegments.push(i);
      }
    }
  }

  return (
    <group>
      <Box
        args={[sizeX, sizeY, sizeZ]}
        position={[posX, posY, posZ]}
        material={materials}
        castShadow
        receiveShadow
        onPointerOver={handlePointerOver}
        onPointerMove={handlePointerMove}
        onPointerOut={handlePointerOut}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
      />
      {highlightedSegments.map((segIdx) => {
        const highlightPos = getSegmentHighlightPosition(segIdx);
        return (
          <Box
            key={`highlight-${segIdx}`}
            args={[
              segment.isVertical ? thickness + 0.1 : 1.1,
              actualHeight + 0.1,
              segment.isVertical ? 1.1 : thickness + 0.1
            ]}
            position={highlightPos}
          >
            <meshBasicMaterial transparent opacity={0.4} color="#ef4444" />
          </Box>
        );
      })}
    </group>
  );
};

export { MergedWall3D };
export default MergedWall3D;
