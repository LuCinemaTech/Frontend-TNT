'use client';

import React, { useMemo } from 'react';
import * as THREE from 'three';
import type { GenericEdgeGlowProps } from '@/types/dice';

const GenericEdgeGlow: React.FC<GenericEdgeGlowProps> = ({ vertices, faces, scale }) => {
  // Get unique edges from all faces
  const edges = useMemo(() => {
    const edgeSet = new Set<string>();
    const edgeList: [THREE.Vector3, THREE.Vector3][] = [];
    
    faces.forEach((faceIndices) => {
      // Create edges from consecutive vertices in the face
      for (let i = 0; i < faceIndices.length; i++) {
        const idx1 = faceIndices[i];
        const idx2 = faceIndices[(i + 1) % faceIndices.length];
        
        const key = idx1 < idx2 ? `${idx1}-${idx2}` : `${idx2}-${idx1}`;
        if (!edgeSet.has(key)) {
          edgeSet.add(key);
          edgeList.push([vertices[idx1].clone(), vertices[idx2].clone()]);
        }
      }
    });
    
    return edgeList;
  }, [vertices, faces]);
  
  return (
    <group>
      {edges.map((edge, index) => {
        const [start, end] = edge;
        const mid = new THREE.Vector3().addVectors(start, end).multiplyScalar(0.5);
        const direction = new THREE.Vector3().subVectors(end, start);
        const length = direction.length();
        direction.normalize();
        
        // Create rotation to align cylinder with edge
        const quaternion = new THREE.Quaternion();
        quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction);
        
        return (
          <group key={index} position={[mid.x, mid.y, mid.z]} quaternion={quaternion}>
            {/* Outer glow */}
            <mesh>
              <cylinderGeometry args={[scale * 0.025, scale * 0.025, length, 8]} />
              <meshBasicMaterial
                color="#00bfff"
                transparent={true}
                opacity={0.2}
                depthWrite={false}
                blending={THREE.AdditiveBlending}
              />
            </mesh>
            {/* Mid glow */}
            <mesh>
              <cylinderGeometry args={[scale * 0.015, scale * 0.015, length, 8]} />
              <meshBasicMaterial
                color="#00dfff"
                transparent={true}
                opacity={0.4}
                depthWrite={false}
                blending={THREE.AdditiveBlending}
              />
            </mesh>
            {/* Inner core */}
            <mesh>
              <cylinderGeometry args={[scale * 0.008, scale * 0.008, length, 8]} />
              <meshBasicMaterial
                color="#7df9ff"
                transparent={true}
                opacity={0.9}
                depthWrite={false}
                blending={THREE.AdditiveBlending}
              />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};

export default GenericEdgeGlow;
