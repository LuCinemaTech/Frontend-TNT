'use client';

import React, { useMemo } from 'react';
import { Box } from '@react-three/drei';
import * as THREE from 'three';

export type StaircaseDirection = 'north' | 'south' | 'east' | 'west';
export type StaircaseType = 'straight' | 'spiral' | 'wide';

export interface Staircase3DProps {
  col: number;
  row: number;
  gridWidth: number;
  gridHeight: number;
  direction?: StaircaseDirection;
  type?: StaircaseType;
  stepCount?: number;
  stepHeight?: number;
  yOffset?: number;
  color?: string;
  texture?: string;
  isEraseMode?: boolean;
  isHovered?: boolean;
  isSelected?: boolean;
  onPointerOver?: (e: any) => void;
  onPointerOut?: (e: any) => void;
  onPointerDown?: (e: any) => void;
  onPointerUp?: (e: any) => void;
}

const Staircase3D: React.FC<Staircase3DProps> = ({
  col,
  row,
  gridWidth,
  gridHeight,
  direction = 'north',
  type = 'straight',
  stepCount = 8,
  stepHeight = 0.25,
  yOffset = 0,
  color = '#8B7355',
  texture,
  isEraseMode = false,
  isHovered = false,
  isSelected = false,
  onPointerOver,
  onPointerOut,
  onPointerDown,
  onPointerUp,
}) => {
  // Convert grid coordinates to world coordinates
  const worldX = col - (gridWidth / 2) + 0.5;
  const worldZ = row - (gridHeight / 2) + 0.5;
  
  // Material for stairs
  const material = useMemo(() => {
    return new THREE.MeshStandardMaterial({
      color: color,
      roughness: 0.8,
      metalness: 0.1,
    });
  }, [color]);

  // Get rotation based on direction
  const getRotation = (): [number, number, number] => {
    switch (direction) {
      case 'north': return [0, 0, 0];
      case 'south': return [0, Math.PI, 0];
      case 'east': return [0, Math.PI / 2, 0];
      case 'west': return [0, -Math.PI / 2, 0];
      default: return [0, 0, 0];
    }
  };

  // Render straight staircase
  const renderStraightStairs = () => {
    const steps = [];
    const stepDepth = 1.0 / stepCount;
    const stepWidth = type === 'wide' ? 2.0 : 1.0;
    
    for (let i = 0; i < stepCount; i++) {
      const stepY = yOffset + (i + 0.5) * stepHeight;
      const stepZ = (i / stepCount) - 0.5 + (stepDepth / 2);
      const currentStepHeight = (i + 1) * stepHeight;
      
      steps.push(
        <Box
          key={`step-${i}`}
          args={[stepWidth, currentStepHeight, stepDepth]}
          position={[0, stepY - currentStepHeight / 2, stepZ]}
          material={material}
          castShadow
          receiveShadow
        />
      );
    }
    
    return steps;
  };

  // Render spiral staircase
  const renderSpiralStairs = () => {
    const steps = [];
    const radius = 0.4;
    const anglePerStep = (Math.PI * 2) / stepCount;
    const stepWidth = 0.3;
    const stepDepth = 0.4;
    
    for (let i = 0; i < stepCount; i++) {
      const angle = i * anglePerStep;
      const stepY = yOffset + (i + 0.5) * stepHeight;
      const stepX = Math.cos(angle) * radius;
      const stepZ = Math.sin(angle) * radius;
      const rotation = angle + Math.PI / 2;
      
      steps.push(
        <Box
          key={`spiral-step-${i}`}
          args={[stepWidth, stepHeight, stepDepth]}
          position={[stepX, stepY, stepZ]}
          rotation={[0, rotation, 0]}
          material={material}
          castShadow
          receiveShadow
        />
      );
    }
    
    // Central pillar
    const pillarHeight = stepCount * stepHeight;
    steps.push(
      <mesh
        key="pillar"
        position={[0, yOffset + pillarHeight / 2, 0]}
        castShadow
        receiveShadow
      >
        <cylinderGeometry args={[0.15, 0.15, pillarHeight, 8]} />
        <meshStandardMaterial color="#6B5D4F" roughness={0.9} />
      </mesh>
    );
    
    return steps;
  };

  // Highlight box for erase mode
  const renderHighlight = () => {
    if (!isEraseMode || (!isHovered && !isSelected)) return null;
    
    const highlightColor = isSelected ? '#ef4444' : '#fbbf24';
    const highlightOpacity = isSelected ? 0.5 : 0.3;
    
    return (
      <Box
        args={[
          type === 'wide' ? 2.2 : 1.2,
          stepCount * stepHeight + 0.2,
          1.2
        ]}
        position={[0, yOffset + (stepCount * stepHeight) / 2, 0]}
      >
        <meshBasicMaterial
          transparent
          opacity={highlightOpacity}
          color={highlightColor}
        />
      </Box>
    );
  };

  return (
    <group
      position={[worldX, 0, worldZ]}
      rotation={getRotation()}
      onPointerOver={onPointerOver}
      onPointerOut={onPointerOut}
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
    >
      {type === 'spiral' ? renderSpiralStairs() : renderStraightStairs()}
      {renderHighlight()}
    </group>
  );
};

export default Staircase3D;
