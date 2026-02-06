'use client';

import React, { useMemo, useState, useRef } from 'react';
import { Box } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { MergedWall3DProps } from './types';
import TextureCache from './TextureCache';

/**
 * LOD (Level of Detail) Wall Component
 * Renders walls with different detail levels based on camera distance
 */
const LODWall3D: React.FC<MergedWall3DProps> = ({ 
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
  onEraseDragEnd
}) => {
  const groupRef = useRef<THREE.Group>(null);
  const [lodLevel, setLodLevel] = useState<'high' | 'medium' | 'low'>('high');
  const [hoveredSegment, setHoveredSegment] = useState<{ col: number; row: number } | null>(null);
  const thickness = 0.2;
  
  // Update LOD level based on camera distance
  useFrame(({ camera }) => {
    if (!groupRef.current) return;
    
    const distance = camera.position.distanceTo(groupRef.current.position);
    
    if (distance < 20) {
      setLodLevel('high');
    } else if (distance < 40) {
      setLodLevel('medium');
    } else {
      setLodLevel('low');
    }
  });
  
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
    if (segment.texture && lodLevel !== 'low') {
      const textureCache = TextureCache.getInstance();
      const tex = textureCache.loadTexture(segment.texture);
      const clonedTex = tex.clone();
      clonedTex.repeat.set(segment.length, 2);
      clonedTex.needsUpdate = true;
      return clonedTex;
    }
    return null;
  }, [segment.texture, segment.length, lodLevel]);

  const materials = useMemo(() => {
    // Use simpler materials for distant walls
    if (lodLevel === 'low') {
      const simpleMat = new THREE.MeshBasicMaterial({ 
        color: segment.color || '#8B4513'
      });
      return [simpleMat, simpleMat, simpleMat, simpleMat, simpleMat, simpleMat];
    }
    
    const texturedMat = texture 
      ? new THREE.MeshStandardMaterial({ 
          map: texture, 
          roughness: lodLevel === 'high' ? 0.9 : 0.7 
        })
      : new THREE.MeshStandardMaterial({ 
          color: segment.color || '#8B4513', 
          roughness: lodLevel === 'high' ? 0.9 : 0.7 
        });
    
    const transparentMat = new THREE.MeshStandardMaterial({ 
      transparent: true, 
      opacity: 0,
      depthWrite: false 
    });
    
    const topMat = lodLevel === 'high' 
      ? new THREE.MeshStandardMaterial({ 
          color: '#9CA3AF',
          roughness: 0.6,
          metalness: 0.4
        })
      : texturedMat; // Use same material for top in medium LOD
    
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
  }, [texture, segment.color, segment.isVertical, cornerStart, cornerEnd, lodLevel]);

  const getWallCoordsFromPosition = (worldPos: THREE.Vector3): { col: number; row: number } | null => {
    const localX = worldPos.x + (gridWidth / 2);
    const localZ = worldPos.z + (gridHeight / 2);
    
    if (segment.isVertical) {
      const col = segment.startCol;
      const startZ = worldStartZ;
      const endZ = startZ + segment.length;
      
      if (localZ >= segment.startRow && localZ < segment.startRow + segment.length) {
        const row = Math.floor(localZ);
        return { col, row };
      }
    } else {
      const row = segment.startRow;
      const startX = worldStartX;
      const endX = startX + segment.length;
      
      if (localX >= segment.startCol && localX < segment.startCol + segment.length) {
        const col = Math.floor(localX);
        return { col, row };
      }
    }
    return null;
  };

  const handlePointerMove = (e: any) => {
    if (!isEraseMode || !isDraggingErase || eraseTarget !== 'wall') return;
    
    const coords = getWallCoordsFromPosition(e.point);
    if (coords && onSelectWall) {
      if (!hoveredSegment || hoveredSegment.col !== coords.col || hoveredSegment.row !== coords.row) {
        setHoveredSegment(coords);
      }
      onSelectWall(coords.col, coords.row, segment.edge);
    }
  };

  const isSegmentSelected = useMemo(() => {
    if (!isEraseMode || selectedWallKeys.size === 0) return false;
    
    for (let i = 0; i < segment.length; i++) {
      const col = segment.isVertical ? segment.startCol : segment.startCol + i;
      const row = segment.isVertical ? segment.startRow + i : segment.startRow;
      const key = `${col}-${row}-${segment.edge}`;
      if (selectedWallKeys.has(key)) return true;
    }
    return false;
  }, [isEraseMode, selectedWallKeys, segment]);

  const highlightColor = isEraseMode && (isSegmentSelected || hoveredSegment) ? "#ef4444" : undefined;

  // Reduce geometry detail for distant walls
  const boxSegments = lodLevel === 'high' ? 1 : lodLevel === 'medium' ? 1 : 1;

  return (
    <group ref={groupRef} position={[posX, posY, posZ]}>
      <Box
        args={[sizeX, sizeY, sizeZ, boxSegments, boxSegments, boxSegments]}
        material={materials}
        castShadow={lodLevel === 'high'}
        receiveShadow={lodLevel === 'high'}
        onPointerOver={() => {
          if (isEraseMode) {
            onEraseHoverStart?.();
          }
        }}
        onPointerOut={() => {
          setHoveredSegment(null);
          if (isEraseMode) {
            onEraseHoverEnd?.();
          }
        }}
        onPointerDown={(e) => {
          if (isEraseMode && e.button === 0) {
            e.stopPropagation();
            onEraseDragStart?.();
            const coords = getWallCoordsFromPosition(e.point);
            if (coords && onSelectWall) {
              setHoveredSegment(coords);
              onSelectWall(coords.col, coords.row, segment.edge);
            }
          }
        }}
        onPointerMove={handlePointerMove}
        onPointerUp={() => {
          if (isEraseMode) {
            onEraseDragEnd?.();
          }
        }}
      >
        {highlightColor && lodLevel !== 'low' && (
          <meshBasicMaterial color={highlightColor} transparent opacity={0.5} />
        )}
      </Box>
    </group>
  );
};

export default LODWall3D;
