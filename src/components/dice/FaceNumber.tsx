'use client';

import React from 'react';
import { Text3D, Center } from '@react-three/drei';
import * as THREE from 'three';
import type { FaceNumberProps } from '@/types/dice';
import { getFontScale } from '@/utils/diceUtils';

const FaceNumber: React.FC<FaceNumberProps> = ({ 
  vertices, 
  faceIndices, 
  number, 
  scale, 
  diceType = 'd20' 
}) => {
  // Calculate face center from all vertices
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

  // Calculate normal from first 3 vertices
  const v0 = vertices[faceIndices[0]];
  const v1 = vertices[faceIndices[1]];
  const v2 = vertices[faceIndices[2]];

  const edge1 = new THREE.Vector3().subVectors(v1, v0);
  const edge2 = new THREE.Vector3().subVectors(v2, v0);
  const normal = new THREE.Vector3().crossVectors(edge1, edge2).normalize();

  if (center.dot(normal) < 0) {
    normal.negate();
  }

  // Position flush with the face (text extrudes outward from face)
  const position = center.clone();

  // Calculate "down" direction based on face shape
  let bottomEdgeMid: THREE.Vector3;
  if (faceIndices.length === 3) {
    bottomEdgeMid = new THREE.Vector3().addVectors(v1, v2).multiplyScalar(0.5);
  } else {
    bottomEdgeMid = new THREE.Vector3().addVectors(v0, v1).multiplyScalar(0.5);
  }
  
  const downDir = new THREE.Vector3().subVectors(bottomEdgeMid, center).normalize();
  const upDir = downDir.clone().negate();
  
  const rightDir = new THREE.Vector3().crossVectors(upDir, normal).normalize();
  const correctedUp = new THREE.Vector3().crossVectors(normal, rightDir).normalize();
  
  const rotationMatrix = new THREE.Matrix4();
  rotationMatrix.makeBasis(rightDir, correctedUp, normal);
  
  const quaternion = new THREE.Quaternion().setFromRotationMatrix(rotationMatrix);

  const needsUnderline = number === 6 || number === 9;
  const fontScale = getFontScale(diceType);
  const fontSize = scale * fontScale;
  const textDepth = scale * 0.04;

  return (
    <group position={[position.x, position.y, position.z]} quaternion={quaternion}>
      {/* Black border/outline layer */}
      <Center>
        <Text3D
          font="/fonts/helvetiker_bold.typeface.json"
          size={fontSize * 1.06}
          height={textDepth * 0.3}
          curveSegments={4}
          bevelEnabled={false}
        >
          {String(number)}
          <meshBasicMaterial color="#000000" />
        </Text3D>
      </Center>
      
      {/* Outer glow layer */}
      <Center>
        <Text3D
          font="/fonts/helvetiker_bold.typeface.json"
          size={fontSize * 1.12}
          height={textDepth * 0.5}
          curveSegments={4}
          bevelEnabled={false}
        >
          {String(number)}
          <meshBasicMaterial 
            color="#00bfff" 
            transparent={true}
            opacity={0.4}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </Text3D>
      </Center>
      
      {/* Mid glow layer */}
      <Center>
        <Text3D
          font="/fonts/helvetiker_bold.typeface.json"
          size={fontSize * 1.06}
          height={textDepth * 0.7}
          curveSegments={4}
          bevelEnabled={false}
        >
          {String(number)}
          <meshBasicMaterial 
            color="#00dfff" 
            transparent={true}
            opacity={0.6}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </Text3D>
      </Center>
      
      {/* Core text - main electric blue */}
      <Center>
        <Text3D
          font="/fonts/helvetiker_bold.typeface.json"
          size={fontSize}
          height={textDepth}
          curveSegments={4}
          bevelEnabled={true}
          bevelThickness={scale * 0.004}
          bevelSize={scale * 0.002}
          bevelSegments={2}
        >
          {String(number)}
          <meshStandardMaterial 
            color="#7df9ff"
            emissive="#00bfff"
            emissiveIntensity={0.8}
            metalness={0.3}
            roughness={0.4}
          />
        </Text3D>
      </Center>
      
      {needsUnderline && (
        <>
          {/* Underline black border */}
          <mesh position={[0, -fontSize * 0.6, textDepth * 0.2]}>
            <boxGeometry args={[fontSize * 0.78, scale * 0.028, textDepth * 0.3]} />
            <meshBasicMaterial color="#000000" />
          </mesh>
          {/* Underline glow */}
          <mesh position={[0, -fontSize * 0.6, textDepth / 2]}>
            <boxGeometry args={[fontSize * 0.8, scale * 0.026, textDepth * 0.6]} />
            <meshBasicMaterial 
              color="#00bfff" 
              transparent={true} 
              opacity={0.4} 
              depthWrite={false} 
              blending={THREE.AdditiveBlending} 
            />
          </mesh>
          {/* Underline core */}
          <mesh position={[0, -fontSize * 0.6, textDepth / 2]}>
            <boxGeometry args={[fontSize * 0.7, scale * 0.02, textDepth]} />
            <meshStandardMaterial 
              color="#7df9ff" 
              emissive="#00bfff" 
              emissiveIntensity={0.8} 
              metalness={0.3} 
              roughness={0.4} 
            />
          </mesh>
        </>
      )}
    </group>
  );
};

export default FaceNumber;
