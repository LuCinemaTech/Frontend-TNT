'use client';

import React, { useMemo } from 'react';
import { useTexture } from '@react-three/drei';
import * as THREE from 'three';
import type { GenericDiceMeshProps } from '@/types/dice';

const GenericDiceMesh: React.FC<GenericDiceMeshProps> = ({ vertices, faces, scale, diceType }) => {
  const texture = useTexture('/images/Dice/lightning-d20.png');
  
  const geometry = useMemo(() => {
    const positions: number[] = [];
    const uvs: number[] = [];
    const normals: number[] = [];
    
    faces.forEach((faceIndices) => {
      // Calculate face center for normal direction check
      let centerX = 0, centerY = 0, centerZ = 0;
      faceIndices.forEach(idx => {
        centerX += vertices[idx].x;
        centerY += vertices[idx].y;
        centerZ += vertices[idx].z;
      });
      const center = new THREE.Vector3(
        centerX / faceIndices.length,
        centerY / faceIndices.length,
        centerZ / faceIndices.length
      );
      
      // Calculate face normal from first 3 vertices
      const v0 = vertices[faceIndices[0]];
      const v1 = vertices[faceIndices[1]];
      const v2 = vertices[faceIndices[2]];
      
      const edge1 = new THREE.Vector3().subVectors(v1, v0);
      const edge2 = new THREE.Vector3().subVectors(v2, v0);
      const normal = new THREE.Vector3().crossVectors(edge1, edge2).normalize();
      
      if (center.dot(normal) < 0) {
        normal.negate();
      }
      
      // Triangulate the face (works for triangles, quads, pentagons, etc.)
      // Use fan triangulation from first vertex
      for (let i = 1; i < faceIndices.length - 1; i++) {
        const vA = vertices[faceIndices[0]];
        const vB = vertices[faceIndices[i]];
        const vC = vertices[faceIndices[i + 1]];
        
        positions.push(vA.x, vA.y, vA.z);
        positions.push(vB.x, vB.y, vB.z);
        positions.push(vC.x, vC.y, vC.z);
        
        normals.push(normal.x, normal.y, normal.z);
        normals.push(normal.x, normal.y, normal.z);
        normals.push(normal.x, normal.y, normal.z);
        
        // UV coordinates - simple triangle mapping
        uvs.push(0.5, 1.0);  // vA - top center
        uvs.push(0.0, 0.0);  // vB - bottom left
        uvs.push(1.0, 0.0);  // vC - bottom right
      }
    });
    
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
    
    return geo;
  }, [vertices, faces]);
  
  return (
    <mesh geometry={geometry}>
      <meshStandardMaterial
        map={texture}
        metalness={0.3}
        roughness={0.4}
        transparent={false}
        opacity={1}
        side={THREE.DoubleSide}
        depthWrite={true}
      />
    </mesh>
  );
};

export default GenericDiceMesh;
