'use client';

import React from 'react';
import { RigidBody, CuboidCollider } from '@react-three/rapier';
import type { ContainerProps } from '@/types/dice';

const Container: React.FC<ContainerProps> = ({ size }) => {
  const halfSize = size / 2;
  const wallHeight = 1.5; // Full collision height
  const visualWallHeight = wallHeight * 0.1; // 10% visible height
  const wallThickness = 0.15;
  const floorY = -wallHeight / 2;
  
  return (
    <>
      {/* Lighting inside the tray */}
      <pointLight position={[0, 2, 0]} intensity={3} color="#ffffff" distance={10} />
      <pointLight position={[0, floorY + 0.5, 0]} intensity={1.5} color="#a855f7" distance={6} />
      
      {/* Floor of the tray */}
      <RigidBody type="fixed" position={[0, floorY, 0]} restitution={0.2} friction={0.3}>
        <CuboidCollider args={[halfSize, 0.1, halfSize]} />
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[size, 0.2, size]} />
          <meshStandardMaterial color="#1a0a2e" />
        </mesh>
      </RigidBody>
      
      {/* Left wall */}
      <RigidBody type="fixed" position={[-halfSize, floorY + wallHeight / 2, 0]} restitution={0.25} friction={0.3}>
        <CuboidCollider args={[wallThickness / 2, wallHeight / 2, halfSize]} />
        <mesh position={[0, -wallHeight / 2 + visualWallHeight / 2, 0]}>
          <boxGeometry args={[wallThickness, visualWallHeight, size]} />
          <meshStandardMaterial color="#2d1f4e" />
        </mesh>
      </RigidBody>
      
      {/* Right wall */}
      <RigidBody type="fixed" position={[halfSize, floorY + wallHeight / 2, 0]} restitution={0.25} friction={0.3}>
        <CuboidCollider args={[wallThickness / 2, wallHeight / 2, halfSize]} />
        <mesh position={[0, -wallHeight / 2 + visualWallHeight / 2, 0]}>
          <boxGeometry args={[wallThickness, visualWallHeight, size]} />
          <meshStandardMaterial color="#2d1f4e" />
        </mesh>
      </RigidBody>
      
      {/* Back wall (far from camera) */}
      <RigidBody type="fixed" position={[0, floorY + wallHeight / 2, -halfSize]} restitution={0.25} friction={0.3}>
        <CuboidCollider args={[halfSize, wallHeight / 2, wallThickness / 2]} />
        <mesh position={[0, -wallHeight / 2 + visualWallHeight / 2, 0]}>
          <boxGeometry args={[size, visualWallHeight, wallThickness]} />
          <meshStandardMaterial color="#2d1f4e" />
        </mesh>
      </RigidBody>
      
      {/* Front wall (close to camera) */}
      <RigidBody type="fixed" position={[0, floorY + wallHeight / 2, halfSize]} restitution={0.25} friction={0.3}>
        <CuboidCollider args={[halfSize, wallHeight / 2, wallThickness / 2]} />
        <mesh position={[0, -wallHeight / 2 + visualWallHeight / 2, 0]}>
          <boxGeometry args={[size, visualWallHeight, wallThickness]} />
          <meshStandardMaterial color="#2d1f4e" />
        </mesh>
      </RigidBody>

      {/* Top rim glow */}
      <mesh position={[-halfSize, floorY + visualWallHeight, 0]}>
        <boxGeometry args={[0.1, 0.1, size + 0.2]} />
        <meshBasicMaterial color="#a855f7" />
      </mesh>
      <mesh position={[halfSize, floorY + visualWallHeight, 0]}>
        <boxGeometry args={[0.1, 0.1, size + 0.2]} />
        <meshBasicMaterial color="#a855f7" />
      </mesh>
      <mesh position={[0, floorY + visualWallHeight, -halfSize]}>
        <boxGeometry args={[size + 0.2, 0.1, 0.1]} />
        <meshBasicMaterial color="#a855f7" />
      </mesh>
      <mesh position={[0, floorY + visualWallHeight, halfSize]}>
        <boxGeometry args={[size + 0.2, 0.1, 0.1]} />
        <meshBasicMaterial color="#a855f7" />
      </mesh>
    </>
  );
};

export default Container;
