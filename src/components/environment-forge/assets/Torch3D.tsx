'use client';

import React, { useRef, useMemo, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Torch3DProps } from './types';
import { Light, WallEdge, MAP_SIZE } from '@/types/battleMap';

const Torch3D: React.FC<Torch3DProps> = ({ 
  light, 
  cellSize, 
  gridWidth, 
  gridHeight, 
  walls, 
  yOffset = 0,
  isEraseMode = false,
  onErase,
  onEraseHoverStart,
  onEraseHoverEnd
}) => {
  const flameRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);
  
  // Check if this light has a wall attachment (free placement on wall)
  const hasWallAttachment = light.wallAttachment !== undefined;
  
  // light.x and light.y are normalized (0-1), convert to world coords
  const pixelX = light.x * MAP_SIZE;
  const pixelY = light.y * MAP_SIZE;
  
  // Reverse getCellCenter: col = (pixelX - cellSize/2) / cellSize
  const col = Math.round((pixelX - cellSize / 2) / cellSize);
  const row = Math.round((pixelY - cellSize / 2) / cellSize);
  
  // Convert to world coordinates (centered around origin, +0.5 to center in cell)
  const worldX = col - (gridWidth / 2) + 0.5;
  const worldZ = row - (gridHeight / 2) + 0.5;

  // Check for adjacent walls to determine torch orientation (only for grid-based placement)
  const adjacentWall = useMemo(() => {
    if (hasWallAttachment) return light.wallAttachment!.edge;
    
    // Check if there's a wall on any edge of this cell
    const leftWall = walls.find(w => w.col === col && w.row === row && w.edge === 'left');
    const rightWall = walls.find(w => w.col === col && w.row === row && w.edge === 'right');
    const topWall = walls.find(w => w.col === col && w.row === row && w.edge === 'top');
    const bottomWall = walls.find(w => w.col === col && w.row === row && w.edge === 'bottom');
    
    // Also check adjacent cells
    const rightCellLeftWall = walls.find(w => w.col === col + 1 && w.row === row && w.edge === 'left');
    const bottomCellTopWall = walls.find(w => w.col === col && w.row === row + 1 && w.edge === 'top');
    
    if (leftWall) return 'left';
    if (rightWall || rightCellLeftWall) return 'right';
    if (topWall) return 'top';
    if (bottomWall || bottomCellTopWall) return 'bottom';
    return null;
  }, [walls, col, row, hasWallAttachment, light.wallAttachment]);

  // Animate flame flicker
  useFrame((state) => {
    if (flameRef.current) {
      const frameCount = Math.floor(state.clock.elapsedTime * 60);
      if (frameCount % 3 !== 0) return;
      const time = state.clock.elapsedTime;
      flameRef.current.scale.y = 1 + Math.sin(time * 10) * 0.1 + Math.sin(time * 15) * 0.05;
      flameRef.current.scale.x = 1 + Math.cos(time * 12) * 0.05;
      flameRef.current.scale.z = 1 + Math.sin(time * 8) * 0.05;
    }
  });

  // Get group position and rotation based on wall
  const getGroupTransform = () => {
    const tiltAngle = Math.PI / 4; // 45 degrees
    const wallHeight = 2; // Wall height in world units
    
    // Free placement with wall attachment
    if (hasWallAttachment) {
      const attachment = light.wallAttachment!;
      const attachHeight = yOffset + 0.3 + attachment.height * (wallHeight - 0.6); // Map 0-1 to valid height range
      
      // For free placement, calculate exact world position from normalized coords
      const freeWorldX = (light.x * gridWidth) - (gridWidth / 2);
      const freeWorldZ = (light.y * gridHeight) - (gridHeight / 2);
      
      let posX = freeWorldX;
      let posZ = freeWorldZ;
      let rotX = 0;
      let rotZ = 0;
      
      // Offset to position torch on the wall surface, not inside it
      const wallOffset = 0.15;
      
      switch (attachment.edge) {
        case 'left':
          posX += wallOffset;
          rotZ = -tiltAngle;
          break;
        case 'right':
          posX -= wallOffset;
          rotZ = tiltAngle;
          break;
        case 'top':
          posZ += wallOffset;
          rotX = tiltAngle;
          break;
        case 'bottom':
          posZ -= wallOffset;
          rotX = -tiltAngle;
          break;
      }
      
      return {
        position: [posX, attachHeight, posZ] as [number, number, number],
        rotation: [rotX, 0, rotZ] as [number, number, number],
      };
    }
    
    if (!adjacentWall) {
      // Ground torch - centered in cell, pointing up
      return {
        position: [worldX, yOffset, worldZ] as [number, number, number],
        rotation: [0, 0, 0] as [number, number, number],
      };
    }
    
    // Wall-mounted torch (grid mode)
    let posX = worldX;
    let posZ = worldZ;
    let rotX = 0;
    let rotZ = 0;
    
    switch (adjacentWall) {
      case 'left':
        posX = worldX - 0.4;
        rotZ = -tiltAngle;
        break;
      case 'right':
        posX = worldX + 0.4;
        rotZ = tiltAngle;
        break;
      case 'top':
        posZ = worldZ - 0.4;
        rotX = tiltAngle;
        break;
      case 'bottom':
        posZ = worldZ + 0.4;
        rotX = -tiltAngle;
        break;
    }
    
    return {
      position: [posX, yOffset + 1.0, posZ] as [number, number, number],
      rotation: [rotX, 0, rotZ] as [number, number, number],
    };
  };

  const groupTransform = getGroupTransform();
  const isOnWall = adjacentWall !== null || hasWallAttachment;
  
  // Calculate flame offset based on stick tilt - along the stick direction
  const rotX = groupTransform.rotation[0];
  const rotZ = groupTransform.rotation[2];
  const stickLength = 0.15;
  const flameOffsetX = Math.sin(rotZ) * stickLength;
  const flameOffsetZ = -Math.sin(rotX) * stickLength;
  
  // Additional offset to move flame away from wall (perpendicular to wall)
  const wallOffset = 0.1;
  let wallOffsetX = 0;
  let wallOffsetZ = 0;
  if (isOnWall) {
    wallOffsetX = -Math.sin(rotZ) * wallOffset;
    wallOffsetZ = Math.sin(rotX) * wallOffset;
  }

  return (
    <group position={groupTransform.position} rotation={groupTransform.rotation}>
      {/* Wooden stick - same size for all torches */}
      <mesh position={[0, 0.2, 0]}>
        <cylinderGeometry args={[0.04, 0.06, 0.4, 8]} />
        <meshStandardMaterial color="#4a3728" />
      </mesh>
      
      {/* Flame cone - counter-rotated to always point up, positioned at stick tip plus wall offset */}
      <mesh
        ref={flameRef}
        position={[flameOffsetX + wallOffsetX, 0.45, flameOffsetZ + wallOffsetZ]}
        rotation={[-rotX, 0, -rotZ]}
      >
        <coneGeometry args={[0.08, 0.2, 8]} />
        <meshBasicMaterial
          color={light.color || '#ffaa00'}
          transparent
          opacity={0.95}
          toneMapped={false}
        />
      </mesh>
      
      {/* Point light for actual lighting - OPTIMIZED: reduced intensity */}
      <pointLight
        position={[0, isOnWall ? 0.5 : 0.7, 0]}
        intensity={1.5}
        distance={light.radius || 4}
        decay={2}
        color={light.color || '#ffaa00'}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-near={0.1}
        shadow-camera-far={light.radius || 4}
        shadow-bias={-0.0005}
        shadow-normalBias={0.02}
      />
      
      {/* Erase mode hover highlight */}
      {isEraseMode && (
        <mesh
          position={[0, isOnWall ? 0.3 : 0.4, 0]}
          onPointerOver={() => {
            setHovered(true);
            onEraseHoverStart?.();
          }}
          onPointerOut={() => {
            setHovered(false);
            onEraseHoverEnd?.();
          }}
          onClick={(e) => {
            if (e.button !== 0) return;
            e.stopPropagation();
            if (onErase) onErase();
          }}
        >
          <sphereGeometry args={[0.4, 6, 6]} />
          <meshBasicMaterial 
            transparent 
            opacity={hovered ? 0.4 : 0} 
            color="#ef4444"
          />
        </mesh>
      )}
    </group>
  );
};

// Light source component (legacy, kept for compatibility)
export interface Light3DProps {
  light: Light;
  cellSize: number;
  gridWidth: number;
  gridHeight: number;
  walls: WallEdge[];
  yOffset?: number;
  isEraseMode?: boolean;
  onErase?: () => void;
  onEraseHoverStart?: () => void;
  onEraseHoverEnd?: () => void;
}

export const Light3D: React.FC<Light3DProps> = (props) => {
  return <Torch3D {...props} />;
};

export default Torch3D;
