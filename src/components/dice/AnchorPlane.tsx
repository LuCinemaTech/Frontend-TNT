'use client';

import React, { useMemo, useRef, useImperativeHandle, forwardRef } from 'react';
import * as THREE from 'three';
import type { AnchorPlaneRef } from '@/types/dice';

// Plane configuration - smaller plane closer to camera
const PLANE_POSITION: [number, number, number] = [0, 6.5, 6.66];
const PLANE_SIZE = { width: 0.75, height: 0.625 };
const PADDING = 0.02; // Small padding from edges

// Calculate anchor positions dynamically to fill the plane
// Each die gets an equal portion of the plane
const calculateAnchors = (totalDice: number): [number, number][] => {
  const halfWidth = (PLANE_SIZE.width / 2) - PADDING;
  const halfHeight = (PLANE_SIZE.height / 2) - PADDING;
  
  // Define grid layouts: [cols per row from top to bottom]
  const getGridLayout = (count: number): number[] => {
    switch (count) {
      case 1: return [1];
      case 2: return [2];
      case 3: return [2, 1];
      case 4: return [2, 2];
      case 5: return [2, 1, 2];
      case 6: return [3, 3];
      default: {
        const rows: number[] = [];
        let remaining = count;
        while (remaining > 0) {
          if (remaining >= 3) {
            rows.push(3);
            remaining -= 3;
          } else {
            rows.push(remaining);
            remaining = 0;
          }
        }
        return rows;
      }
    }
  };
  
  const layout = getGridLayout(totalDice);
  const numRows = layout.length;
  
  const anchors: [number, number][] = [];
  
  // Calculate cell height based on number of rows
  const cellHeight = (halfHeight * 2) / numRows;
  
  layout.forEach((colsInRow, rowIndex) => {
    // Calculate cell width for this row
    const cellWidth = (halfWidth * 2) / colsInRow;
    
    // Y position: start from top, go down
    // Top of grid is at +halfHeight, each row moves down by cellHeight
    const y = halfHeight - (rowIndex * cellHeight) - (cellHeight / 2);
    
    for (let col = 0; col < colsInRow; col++) {
      // X position: start from left, go right
      // Left edge is at -halfWidth, each col moves right by cellWidth
      const x = -halfWidth + (col * cellWidth) + (cellWidth / 2);
      anchors.push([x, y]);
    }
  });
  
  return anchors;
};

// Get local anchor positions for a given dice count
const getLocalAnchors = (totalDice: number): [number, number][] => {
  return calculateAnchors(totalDice);
};

interface AnchorPlaneProps {
  totalDice: number;
}

const AnchorPlane = forwardRef<AnchorPlaneRef, AnchorPlaneProps>(({ totalDice }, ref) => {
  const groupRef = useRef<THREE.Group>(null);
  const anchorRefs = useRef<THREE.Mesh[]>([]);
  
  // Calculate plane rotation to face the camera
  const planeRotation = useMemo(() => {
    const cameraPos = new THREE.Vector3(0, 8, 8);
    const planePos = new THREE.Vector3(...PLANE_POSITION);
    const lookDir = new THREE.Vector3().subVectors(cameraPos, planePos).normalize();
    
    const defaultNormal = new THREE.Vector3(0, 0, 1);
    const quaternion = new THREE.Quaternion().setFromUnitVectors(defaultNormal, lookDir);
    const euler = new THREE.Euler().setFromQuaternion(quaternion);
    
    return [euler.x, euler.y, euler.z] as [number, number, number];
  }, []);

  // Get local anchor positions
  const localAnchors = useMemo(() => getLocalAnchors(totalDice), [totalDice]);

  // Expose method to get world position of any anchor
  useImperativeHandle(ref, () => ({
    getAnchorWorldPosition: (index: number): THREE.Vector3 => {
      const worldPos = new THREE.Vector3();
      if (anchorRefs.current[index]) {
        anchorRefs.current[index].getWorldPosition(worldPos);
      }
      return worldPos;
    }
  }), []);

  // Store refs for anchor meshes
  const setAnchorRef = (index: number) => (mesh: THREE.Mesh | null) => {
    if (mesh) {
      anchorRefs.current[index] = mesh;
    }
  };

  return (
    <group ref={groupRef} position={PLANE_POSITION} rotation={planeRotation}>
      {/* Invisible plane - just for positioning */}
      <mesh visible={false}>
        <planeGeometry args={[PLANE_SIZE.width, PLANE_SIZE.height]} />
        <meshBasicMaterial 
          transparent={true} 
          opacity={0} 
          color="#0066ff"
          side={THREE.DoubleSide}
        />
      </mesh>
      
      {/* Anchor points as children of the plane - invisible but used for positioning */}
      {localAnchors.map((localPos, index) => (
        <mesh 
          key={index} 
          ref={setAnchorRef(index)}
          position={[localPos[0], localPos[1], 0.01]}
          visible={false}
        >
          <sphereGeometry args={[0.001]} />
          <meshBasicMaterial 
            transparent={true}
            opacity={0}
            color="#ff0000"
          />
        </mesh>
      ))}
    </group>
  );
});

AnchorPlane.displayName = 'AnchorPlane';

export default AnchorPlane;
