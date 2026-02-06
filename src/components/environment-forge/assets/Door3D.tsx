'use client';

import React, { useRef, useMemo, useState, useEffect } from 'react';
import { Box } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Door3DProps } from './types';
import { EdgeDirection } from '@/types/battleMap';
import { getDoorKey } from '@/utils/battleMapUtils';
import TextureCache from './TextureCache';

// Re-export getDoorKey for consumers of this module
export { getDoorKey };

const Door3D: React.FC<Door3DProps> = ({ 
  door, 
  isOpen, 
  gridWidth, 
  gridHeight, 
  wallHeight, 
  yOffset = 0,
  wallTexture,
  wallColor,
  onInteract,
  isEraseMode = false,
  showCollisions = false,
  onErase,
  onEraseHoverStart,
  onEraseHoverEnd
}) => {
  const doorRef = useRef<THREE.Group>(null);
  const [animatedOpen, setAnimatedOpen] = useState(isOpen);
  const [hovered, setHovered] = useState(false);
  const targetRotation = useRef(0);
  const currentRotation = useRef(0);
  
  // Determine door size based on door.size property
  const isLarge = door.size === 'large';
  
  // Large doors span 2 grid cells and are proportionally bigger
  // Each grid cell = 1 unit, so large door spans ~2 units minus frame space
  const doorWidth = isLarge ? 1.9 : 0.7; // Large door nearly fills 2 cells
  const doorHeight = isLarge ? wallHeight * 0.95 : wallHeight * 0.85; // Large doors are taller
  const doorThickness = isLarge ? 0.12 : 0.08; // Thicker door for large doors
  const frameThickness = isLarge ? 0.05 : 0.15; // Thinner frame for large doors to maximize opening
  const wallThickness = 0.2;
  const jambDepth = wallThickness;
  
  const isVertical = door.edge === 'left' || door.edge === 'right';
  
  let cellX = door.col;
  let cellZ = door.row;
  if (door.edge === 'right') cellX += 1;
  if (door.edge === 'bottom') cellZ += 1;
  
  const worldX = cellX - (gridWidth / 2);
  const worldZ = cellZ - (gridHeight / 2);
  
  // For large doors, center them across 2 cells
  let posX: number;
  let posZ: number;
  
  if (isLarge) {
    // Large doors span 2 cells
    if (isVertical) {
      // Vertical door spans 2 rows (Z direction)
      posX = worldX;
      posZ = worldZ + 1; // Center between current row and next row
    } else {
      // Horizontal door spans 2 columns (X direction)
      posX = worldX + 1; // Center between current column and next column
      posZ = worldZ;
    }
  } else {
    // Normal door centered on single edge
    posX = isVertical ? worldX : worldX + 0.5;
    posZ = isVertical ? worldZ + 0.5 : worldZ;
  }
  
  // Handle size - scale handles proportionally for large doors
  const handleWidth = isLarge ? 0.06 : 0.04;
  const handleHeight = isLarge ? 0.22 : 0.15;
  const handleDepth = isLarge ? 0.09 : 0.06;
  const handleOffset = isLarge ? 0.15 : 0.1;
  
  useEffect(() => {
    targetRotation.current = isOpen ? -Math.PI / 2 : 0;
    setAnimatedOpen(isOpen);
  }, [isOpen]);
  
  useFrame((_, delta) => {
    if (doorRef.current) {
      const diff = targetRotation.current - currentRotation.current;
      if (Math.abs(diff) > 0.01) {
        currentRotation.current += diff * Math.min(delta * 5, 1);
        doorRef.current.rotation.y = currentRotation.current;
      }
    }
  });
  
  const woodTexture = useMemo(() => {
    if (door.texture) {
      try {
        const textureCache = TextureCache.getInstance();
        const tex = textureCache.loadTexture(door.texture);
        if (tex && tex.image) {
          // Clone to allow different repeat settings
          const clonedTex = tex.clone();
          clonedTex.repeat.set(isLarge ? 1.5 : 1, isLarge ? 3 : 2);
          clonedTex.needsUpdate = true;
          return clonedTex;
        }
      } catch (error) {
        console.warn('Failed to load door texture:', door.texture, error);
      }
    }
    return null;
  }, [door.texture, isLarge]);
  
  const doorMaterial = useMemo(() => {
    if (woodTexture) {
      return new THREE.MeshStandardMaterial({ map: woodTexture, roughness: 0.7 });
    }
    // Strip alpha channel if present (8-char hex) and validate
    let validColor = '#8B4513'; // Default brown
    if (door.color) {
      const color = door.color.startsWith('#') ? door.color.slice(1) : door.color;
      // Take only first 6 characters (RGB), ignore alpha
      const rgbOnly = color.slice(0, 6);
      if (/^[0-9A-F]{6}$/i.test(rgbOnly)) {
        validColor = '#' + rgbOnly;
      }
    }
    return new THREE.MeshStandardMaterial({ 
      color: validColor, 
      roughness: 0.7 
    });
  }, [woodTexture, door.color]);
  
  const frameMaterial = useMemo(() => {
    return new THREE.MeshStandardMaterial({ 
      color: '#5C4033',
      roughness: 0.8 
    });
  }, []);
  
  const handleMaterial = useMemo(() => {
    return new THREE.MeshStandardMaterial({ 
      color: '#B8860B',
      roughness: 0.3,
      metalness: 0.8
    });
  }, []);
  
  // Wall material for the side jambs (should match surrounding walls)
  // Walls use repeat(length, 2) for geometry that is length units wide and wallHeight tall
  // Jambs are frameThickness wide and doorHeight tall, so we need to scale proportionally
  const wallMaterial = useMemo(() => {
    if (wallTexture) {
      const loader = new THREE.TextureLoader();
      const tex = loader.load(
        wallTexture,
        (texture) => {
          texture.wrapS = THREE.RepeatWrapping;
          texture.wrapT = THREE.RepeatWrapping;
          texture.repeat.set(frameThickness, 2 * (doorHeight / wallHeight));
          texture.needsUpdate = true;
        },
        undefined,
        (error) => {
          console.warn('Failed to load wall texture for door:', wallTexture, error);
        }
      );
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(frameThickness, 2 * (doorHeight / wallHeight));
      return new THREE.MeshStandardMaterial({ 
        map: tex,
        roughness: 0.9 
      });
    }
    return new THREE.MeshStandardMaterial({ 
      color: wallColor || '#8B4513',
      roughness: 0.9 
    });
  }, [wallTexture, wallColor, frameThickness, doorHeight, wallHeight]);
  
  // Original jamb material for the door frame trim (darker wood frame around the door)
  const jambMaterial = useMemo(() => {
    return new THREE.MeshStandardMaterial({ 
      color: '#5C4033',
      roughness: 0.9 
    });
  }, []);
  
  const topCapMaterial = useMemo(() => {
    return new THREE.MeshStandardMaterial({ 
      color: '#9CA3AF',
      roughness: 0.6,
      metalness: 0.4
    });
  }, []);
  
  const assemblyRotation: [number, number, number] = isVertical ? [0, Math.PI / 2, 0] : [0, 0, 0];
  
  // Extra height for seamless floor connections (same as walls)
  const extraHeight = 0.1;
  const wallAboveHeight = Math.max(0, wallHeight - doorHeight - frameThickness);
  const wallAboveY = yOffset + doorHeight + frameThickness + wallAboveHeight / 2;
  const openingWidth = doorWidth + frameThickness * 2;
  
  // Wall material for section above door
  const wallAboveMaterial = useMemo(() => {
    if (wallTexture) {
      const loader = new THREE.TextureLoader();
      const tex = loader.load(
        wallTexture,
        (texture) => {
          texture.wrapS = THREE.RepeatWrapping;
          texture.wrapT = THREE.RepeatWrapping;
          texture.repeat.set(openingWidth, 2 * (wallAboveHeight / wallHeight));
          texture.needsUpdate = true;
        },
        undefined,
        (error) => console.warn('Failed to load wall above texture:', error)
      );
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(openingWidth, 2 * (wallAboveHeight / wallHeight));
      return new THREE.MeshStandardMaterial({ 
        map: tex,
        roughness: 0.9 
      });
    }
    return new THREE.MeshStandardMaterial({ 
      color: wallColor || '#8B4513',
      roughness: 0.9 
    });
  }, [wallTexture, wallColor, openingWidth, wallAboveHeight, wallHeight]);
  
  // Create a separate material for the right jamb (needs its own texture instance)
  const wallMaterialRight = useMemo(() => {
    if (wallTexture) {
      const loader = new THREE.TextureLoader();
      const tex = loader.load(
        wallTexture,
        (texture) => {
          texture.wrapS = THREE.RepeatWrapping;
          texture.wrapT = THREE.RepeatWrapping;
          texture.repeat.set(frameThickness, 2 * (doorHeight / wallHeight));
          texture.needsUpdate = true;
        },
        undefined,
        (error) => console.warn('Failed to load right jamb texture:', error)
      );
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(frameThickness, 2 * (doorHeight / wallHeight));
      return new THREE.MeshStandardMaterial({ 
        map: tex,
        roughness: 0.9 
      });
    }
    return new THREE.MeshStandardMaterial({ 
      color: wallColor || '#8B4513',
      roughness: 0.9 
    });
  }, [wallTexture, wallColor, frameThickness, doorHeight, wallHeight]);
  
  return (
    <group position={[posX, 0, posZ]} rotation={assemblyRotation}>
      {/* Left side wall/jamb - uses wall texture */}
      <Box
        args={[frameThickness, doorHeight, jambDepth]}
        position={[-(doorWidth / 2 + frameThickness / 2), yOffset + doorHeight / 2, 0]} material={wallMaterial}
      />
      
      {/* Right side wall/jamb - uses wall texture (separate material instance) */}
      <Box
        args={[frameThickness, doorHeight, jambDepth]}
        position={[doorWidth / 2 + frameThickness / 2, yOffset + doorHeight / 2, 0]} material={wallMaterialRight}
      />
      
      {/* Header/lintel above door opening - uses frame material */}
      <Box
        args={[openingWidth, frameThickness, jambDepth]}
        position={[0, yOffset + doorHeight + frameThickness / 2, 0]} material={jambMaterial}
      />
      
      {/* Wall section above the door - uses wall texture */}
      {wallAboveHeight > 0 && (
        <Box
          args={[openingWidth, wallAboveHeight + extraHeight, jambDepth]}
          position={[0, wallAboveY + extraHeight / 2, 0]} material={[wallAboveMaterial, wallAboveMaterial, topCapMaterial, wallAboveMaterial, wallAboveMaterial, wallAboveMaterial]}
        />
      )}
      
      {/* Frame trim - front side */}
      <Box
        args={[frameThickness * 0.5, doorHeight, 0.02]}
        position={[-(doorWidth / 2 + frameThickness * 0.25), yOffset + doorHeight / 2, jambDepth / 2 + 0.01]}
        material={frameMaterial}
      />
      <Box
        args={[frameThickness * 0.5, doorHeight, 0.02]}
        position={[doorWidth / 2 + frameThickness * 0.25, yOffset + doorHeight / 2, jambDepth / 2 + 0.01]}
        material={frameMaterial}
      />
      <Box
        args={[openingWidth, frameThickness * 0.5, 0.02]}
        position={[0, yOffset + doorHeight + frameThickness * 0.25, jambDepth / 2 + 0.01]}
        material={frameMaterial}
      />
      
      {/* Frame trim - back side */}
      <Box
        args={[frameThickness * 0.5, doorHeight, 0.02]}
        position={[-(doorWidth / 2 + frameThickness * 0.25), yOffset + doorHeight / 2, -(jambDepth / 2 + 0.01)]}
        material={frameMaterial}
      />
      <Box
        args={[frameThickness * 0.5, doorHeight, 0.02]}
        position={[doorWidth / 2 + frameThickness * 0.25, yOffset + doorHeight / 2, -(jambDepth / 2 + 0.01)]}
        material={frameMaterial}
      />
      <Box
        args={[openingWidth, frameThickness * 0.5, 0.02]}
        position={[0, yOffset + doorHeight + frameThickness * 0.25, -(jambDepth / 2 + 0.01)]}
        material={frameMaterial}
      />
      
      <group 
        ref={doorRef}
        position={[-(doorWidth / 2), yOffset, 0]}
      >
        <Box
          args={[doorWidth, doorHeight, doorThickness]}
          position={[doorWidth / 2, doorHeight / 2, 0]} material={doorMaterial}
        />
        
        <Box
          args={[handleWidth, handleHeight, handleDepth]}
          position={[doorWidth - handleOffset, doorHeight * 0.45, doorThickness / 2 + handleDepth / 2]}
          material={handleMaterial}
        />
        
        <Box
          args={[handleWidth, handleHeight, handleDepth]}
          position={[doorWidth - handleOffset, doorHeight * 0.45, -(doorThickness / 2 + handleDepth / 2)]}
          material={handleMaterial}
        />
        
        {/* Interaction zone - covers door panel with thick depth for easy clicking */}
        {onInteract && (
          <mesh
            position={[doorWidth / 2, doorHeight / 2, 0]}
            onClick={(e) => {
              e.stopPropagation();
              onInteract();
            }}
            onPointerDown={(e) => {
              e.stopPropagation();
              onInteract();
            }}
          >
            <boxGeometry args={[doorWidth + 0.2, doorHeight + 0.2, 2.0]} />
            <meshBasicMaterial transparent opacity={0} />
          </mesh>
        )}
      </group>
      
      {/* Erase mode hover highlight */}
      {isEraseMode && (
        <mesh
          position={[0, yOffset + doorHeight / 2, 0]}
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
          <boxGeometry args={[openingWidth + 0.1, wallHeight + 0.1, jambDepth + 0.1]} />
          <meshBasicMaterial 
            transparent 
            opacity={hovered ? 0.3 : 0} 
            color="#ef4444"
          />
        </mesh>
      )}
    </group>
  );
};

export default Door3D;
