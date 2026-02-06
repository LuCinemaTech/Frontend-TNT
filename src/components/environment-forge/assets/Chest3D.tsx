'use client';

import React, { useRef, useMemo, useState, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Chest3DProps } from './types';

const Chest3D: React.FC<Chest3DProps> = ({ 
  chest, 
  gridWidth, 
  gridHeight, 
  wallHeight,
  yOffset = 0,
  isOpen = false,
  onInteract,
  isEraseMode = false,
  onErase,
  onEraseHoverStart,
  onEraseHoverEnd
}) => {
  const lidRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);
  const targetRotation = useRef(0);
  const currentRotation = useRef(0);
  
  // Chest dimensions (fits in 1x1 grid cell)
  const chestWidth = 0.8;
  const chestDepth = 0.6;
  const chestBodyHeight = 0.4;
  const chestLidHeight = 0.15;
  const totalChestHeight = chestBodyHeight + chestLidHeight;
  
  // Calculate world position from normalized coordinates (0-1 range)
  const worldX = (chest.x - 0.5) * gridWidth;
  const worldZ = (chest.y - 0.5) * gridHeight;
  
  // Rotation (convert degrees to radians)
  const rotation = ((chest.rotation || 0) * Math.PI) / 180;
  
  useEffect(() => {
    // When chest opens, lid rotates back by -100 degrees
    targetRotation.current = isOpen ? (-100 * Math.PI) / 180 : 0;
  }, [isOpen]);
  
  // Smooth animation for lid opening/closing
  useFrame((_, delta) => {
    if (lidRef.current) {
      const diff = targetRotation.current - currentRotation.current;
      if (Math.abs(diff) > 0.01) {
        currentRotation.current += diff * Math.min(delta * 4, 1);
        lidRef.current.rotation.x = currentRotation.current;
      }
    }
  });
  
  // Wood material for the chest
  const woodMaterial = useMemo(() => {
    const color = chest.color || '#8B4513'; // Default saddle brown
    return new THREE.MeshStandardMaterial({
      color: color,
      roughness: 0.8,
      metalness: 0.1,
    });
  }, [chest.color]);
  
  // Darker wood for details/trim
  const darkWoodMaterial = useMemo(() => {
    return new THREE.MeshStandardMaterial({
      color: '#5C3317',
      roughness: 0.9,
      metalness: 0.0,
    });
  }, []);
  
  // Metal material for lock/hinges
  const metalMaterial = useMemo(() => {
    return new THREE.MeshStandardMaterial({
      color: '#C0C0C0',
      roughness: 0.4,
      metalness: 0.8,
    });
  }, []);
  
  const handlePointerOver = () => {
    if (isEraseMode) {
      setHovered(true);
      onEraseHoverStart?.();
    }
  };

  const handlePointerOut = () => {
    setHovered(false);
    onEraseHoverEnd?.();
  };

  const handleClick = (e: { button: number; stopPropagation: () => void }) => {
    if (e.button !== 0) return;
    if (isEraseMode && onErase) {
      e.stopPropagation();
      onErase();
    }
  };
  
  return (
    <group 
      position={[worldX, yOffset, worldZ]} 
      rotation={[0, rotation, 0]}
    >
      {/* Chest body */}
      <mesh 
        position={[0, chestBodyHeight / 2, 0]}
        castShadow 
        receiveShadow
        onPointerOver={handlePointerOver}
        onPointerOut={handlePointerOut}
        onClick={handleClick}
      >
        <boxGeometry args={[chestWidth, chestBodyHeight, chestDepth]} />
        <primitive object={woodMaterial} />
      </mesh>
      
      {/* Chest trim/bands (dark wood straps) */}
      <mesh position={[0, chestBodyHeight / 2, chestDepth / 2 + 0.01]} castShadow>
        <boxGeometry args={[chestWidth + 0.02, chestBodyHeight * 0.15, 0.02]} />
        <primitive object={darkWoodMaterial} />
      </mesh>
      <mesh position={[0, chestBodyHeight / 2, -(chestDepth / 2 + 0.01)]} castShadow>
        <boxGeometry args={[chestWidth + 0.02, chestBodyHeight * 0.15, 0.02]} />
        <primitive object={darkWoodMaterial} />
      </mesh>
      
      {/* Chest lock (front center) */}
      <mesh position={[0, chestBodyHeight / 2, chestDepth / 2 + 0.02]} castShadow>
        <boxGeometry args={[0.08, 0.12, 0.03]} />
        <primitive object={metalMaterial} />
      </mesh>
      
      {/* Lid group (rotates around back edge) */}
      <group 
        ref={lidRef}
        position={[0, chestBodyHeight, -chestDepth / 2]}
      >
        {/* Lid top */}
        <mesh 
          position={[0, chestLidHeight / 2, chestDepth / 2]}
          castShadow 
          receiveShadow
        >
          <boxGeometry args={[chestWidth, chestLidHeight, chestDepth]} />
          <primitive object={woodMaterial} />
        </mesh>
        
        {/* Lid trim */}
        <mesh position={[0, chestLidHeight / 2, chestDepth + 0.01]} castShadow>
          <boxGeometry args={[chestWidth + 0.02, chestLidHeight * 0.6, 0.02]} />
          <primitive object={darkWoodMaterial} />
        </mesh>
      </group>
      
      {/* Invisible interaction hitbox (slightly larger for easier clicking) */}
      {onInteract && (
        <mesh
          position={[0, totalChestHeight / 2, 0]}
          onClick={(e) => {
            if (!isEraseMode) {
              e.stopPropagation();
              onInteract();
            }
          }}
        >
          <boxGeometry args={[chestWidth + 0.2, totalChestHeight + 0.2, chestDepth + 0.2]} />
          <meshBasicMaterial transparent opacity={0} />
        </mesh>
      )}
      
      {/* Erase mode highlight */}
      {isEraseMode && hovered && (
        <mesh position={[0, totalChestHeight / 2, 0]}>
          <boxGeometry args={[chestWidth + 0.1, totalChestHeight + 0.1, chestDepth + 0.1]} />
          <meshBasicMaterial transparent opacity={0.3} color="#ef4444" />
        </mesh>
      )}
    </group>
  );
};

export default Chest3D;
