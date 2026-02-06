'use client';

import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Player3DProps } from './types';

const Player3D: React.FC<Player3DProps> = ({ 
  player, 
  gridWidth, 
  gridHeight, 
  wallHeight,
  isMoving = false,
  isRunning = false,
  facingAngle = 0,
  elevation = 0,
  worldPosition = null,
  worldPositionRef = null,
  cellSize = 1,
  skinColor = '#FDBF6F',
  hornType = 'none',
  hornColor = '#1a1a1a',
  hairType = 'none',
  hairColor = '#3d2817'
}) => {
  const groupRef = useRef<THREE.Group>(null);
  const bodyLeanRef = useRef<THREE.Group>(null); // Inner group for leaning body/head/arms
  const bobOffset = useRef(Math.random() * Math.PI * 2);
  const isAtRest = useRef(true);
  const currentRotation = useRef(0); // Smooth rotation tracking
  
  // Animation refs for floating parts
  const leftHandRef = useRef<THREE.Group>(null);
  const rightHandRef = useRef<THREE.Group>(null);
  const leftFootRef = useRef<THREE.Group>(null);
  const rightFootRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  
  // Use ref for real-time position if available, otherwise fall back to prop or grid position
  const getWorldX = () => {
    const pos = worldPositionRef?.current || worldPosition;
    return pos 
      ? (pos.x / cellSize) - (gridWidth / 2)
      : player.col - (gridWidth / 2) + 0.5;
  };
  const getWorldZ = () => {
    const pos = worldPositionRef?.current || worldPosition;
    return pos
      ? (pos.y / cellSize) - (gridHeight / 2)
      : player.row - (gridHeight / 2) + 0.5;
  };
  // Base Y includes floor level
  const baseY = (player.floor ? player.floor * wallHeight : 0) + elevation;
  
  useFrame((state, delta) => {
    // Update position every frame for smooth movement
    if (groupRef.current) {
      groupRef.current.position.x = getWorldX();
      groupRef.current.position.z = getWorldZ();
    }
    
    // Smoothly rotate toward facing angle
    if (groupRef.current) {
      const angleDiff = facingAngle - currentRotation.current;
      // Normalize angle difference to -PI to PI
      let normalizedDiff = angleDiff;
      while (normalizedDiff > Math.PI) normalizedDiff -= Math.PI * 2;
      while (normalizedDiff < -Math.PI) normalizedDiff += Math.PI * 2;
      
      // Smooth rotation (lerp)
      const rotSpeed = 12; // Higher = faster rotation
      currentRotation.current += normalizedDiff * Math.min(1, delta * rotSpeed);
      groupRef.current.rotation.y = currentRotation.current;
    }
    
    // Skip animation entirely if at rest and not moving
    if (!isMoving && isAtRest.current) return;
    
    if (isMoving) {
      isAtRest.current = false;
      const time = state.clock.elapsedTime;
      
      // Running is faster and more exaggerated
      const animSpeed = isRunning ? 12 : 6;
      const bobAmount = isRunning ? 0.1 : 0.05;
      const armSwingAmount = isRunning ? 0.5 : 0.2;
      const legSwingAmount = isRunning ? 0.35 : 0.15;
      const liftAmount = isRunning ? 0.2 : 0.1;
      const armLift = isRunning ? 0.12 : 0.05;
      const forwardLean = isRunning ? 0.4 : 0.15; // Lean into movement direction
      const headLean = isRunning ? 0.3 : 0.1;
      const armTilt = isRunning ? 0.6 : 0.2;
      
      const walkTime = time * animSpeed + bobOffset.current;
      
      // Body bob and lean into movement direction
      // Lean is applied to inner bodyLeanRef so it leans relative to facing direction
      if (groupRef.current) {
        groupRef.current.position.y = baseY + 0.5 + Math.abs(Math.sin(walkTime)) * bobAmount;
      }
      if (bodyLeanRef.current) {
        bodyLeanRef.current.rotation.x = forwardLean;
      }
      
      // Head bob and lean forward more than body for urgency
      if (headRef.current) {
        headRef.current.position.y = 0.4 + Math.abs(Math.sin(walkTime)) * (isRunning ? 0.06 : 0.03);
        headRef.current.rotation.x = headLean;
      }
      
      // Arms swing - pumping motion when running
      const armSwing = Math.sin(walkTime) * armSwingAmount;
      if (leftHandRef.current) {
        leftHandRef.current.position.z = -armSwing;
        leftHandRef.current.position.y = -0.12 + Math.abs(Math.cos(walkTime)) * armLift;
        // Arms bend forward when running
        leftHandRef.current.rotation.x = armTilt;
      }
      if (rightHandRef.current) {
        rightHandRef.current.position.z = armSwing;
        rightHandRef.current.position.y = -0.12 + Math.abs(Math.cos(walkTime + Math.PI)) * armLift;
        rightHandRef.current.rotation.x = armTilt;
      }
      
      // Feet walk - bigger strides when running
      const legSwing = Math.sin(walkTime) * legSwingAmount;
      if (leftFootRef.current) {
        leftFootRef.current.position.z = legSwing;
        leftFootRef.current.position.y = -0.4 + Math.max(0, Math.sin(walkTime)) * liftAmount;
      }
      if (rightFootRef.current) {
        rightFootRef.current.position.z = -legSwing;
        rightFootRef.current.position.y = -0.4 + Math.max(0, Math.sin(walkTime + Math.PI)) * liftAmount;
      }
    } else {
      // Return to rest - quick snap back
      const t = Math.min(1, delta * 10);
      let atRest = true;
      
      if (groupRef.current) {
        if (Math.abs(groupRef.current.position.y - (baseY + 0.5)) > 0.001) {
          groupRef.current.position.y = THREE.MathUtils.lerp(groupRef.current.position.y, baseY + 0.5, t);
          atRest = false;
        }
      }
      // Reset body lean
      if (bodyLeanRef.current) {
        if (Math.abs(bodyLeanRef.current.rotation.x) > 0.001) {
          bodyLeanRef.current.rotation.x = THREE.MathUtils.lerp(bodyLeanRef.current.rotation.x, 0, t);
          atRest = false;
        }
      }
      if (headRef.current) {
        if (Math.abs(headRef.current.position.y - 0.4) > 0.001) {
          headRef.current.position.y = THREE.MathUtils.lerp(headRef.current.position.y, 0.4, t);
          atRest = false;
        }
        // Reset head lean
        if (Math.abs(headRef.current.rotation.x) > 0.001) {
          headRef.current.rotation.x = THREE.MathUtils.lerp(headRef.current.rotation.x, 0, t);
          atRest = false;
        }
      }
      if (leftHandRef.current) {
        if (Math.abs(leftHandRef.current.position.z) > 0.001 || Math.abs(leftHandRef.current.position.y - (-0.12)) > 0.001) {
          leftHandRef.current.position.z = THREE.MathUtils.lerp(leftHandRef.current.position.z, 0, t);
          leftHandRef.current.position.y = THREE.MathUtils.lerp(leftHandRef.current.position.y, -0.12, t);
          atRest = false;
        }
        // Reset arm tilt
        if (Math.abs(leftHandRef.current.rotation.x) > 0.001) {
          leftHandRef.current.rotation.x = THREE.MathUtils.lerp(leftHandRef.current.rotation.x, 0, t);
          atRest = false;
        }
      }
      if (rightHandRef.current) {
        if (Math.abs(rightHandRef.current.position.z) > 0.001 || Math.abs(rightHandRef.current.position.y - (-0.12)) > 0.001) {
          rightHandRef.current.position.z = THREE.MathUtils.lerp(rightHandRef.current.position.z, 0, t);
          rightHandRef.current.position.y = THREE.MathUtils.lerp(rightHandRef.current.position.y, -0.12, t);
          atRest = false;
        }
        // Reset arm tilt
        if (Math.abs(rightHandRef.current.rotation.x) > 0.001) {
          rightHandRef.current.rotation.x = THREE.MathUtils.lerp(rightHandRef.current.rotation.x, 0, t);
          atRest = false;
        }
      }
      if (leftFootRef.current) {
        if (Math.abs(leftFootRef.current.position.z) > 0.001 || Math.abs(leftFootRef.current.position.y + 0.4) > 0.001) {
          leftFootRef.current.position.z = THREE.MathUtils.lerp(leftFootRef.current.position.z, 0, t);
          leftFootRef.current.position.y = THREE.MathUtils.lerp(leftFootRef.current.position.y, -0.4, t);
          atRest = false;
        }
      }
      if (rightFootRef.current) {
        if (Math.abs(rightFootRef.current.position.z) > 0.001 || Math.abs(rightFootRef.current.position.y + 0.4) > 0.001) {
          rightFootRef.current.position.z = THREE.MathUtils.lerp(rightFootRef.current.position.z, 0, t);
          rightFootRef.current.position.y = THREE.MathUtils.lerp(rightFootRef.current.position.y, -0.4, t);
          atRest = false;
        }
      }
      
      isAtRest.current = atRest;
    }
  });
  
  const bodyMaterial = useMemo(() => {
    return new THREE.MeshStandardMaterial({
      color: player.color || '#4A90D9',
      roughness: 0.5,
      metalness: 0.1,
    });
  }, [player.color]);
  
  const skinMaterial = useMemo(() => {
    return new THREE.MeshStandardMaterial({
      color: skinColor,
      roughness: 0.6,
      metalness: 0.0,
    });
  }, [skinColor]);
  
  const shoeMaterial = useMemo(() => {
    return new THREE.MeshStandardMaterial({
      color: '#2C3E50',
      roughness: 0.7,
      metalness: 0.1,
    });
  }, []);
  
  const hornMaterial = useMemo(() => {
    return new THREE.MeshStandardMaterial({
      color: hornColor,
      roughness: 0.4,
      metalness: 0.2,
    });
  }, [hornColor]);
  
  const hairMaterial = useMemo(() => {
    return new THREE.MeshStandardMaterial({
      color: hairColor,
      roughness: 0.8,
      metalness: 0.1,
    });
  }, [hairColor]);
  
  // Horn geometry components
  const CurvedHorns = () => (
    <>
      {/* Left curved horn - sweeps back and up */}
      <group position={[-0.12, 0.12, -0.02]} rotation={[0.3, 0.4, 0.6]}>
        <mesh material={hornMaterial}>
          <coneGeometry args={[0.04, 0.18, 4]} />
        </mesh>
        <group position={[0, 0.1, 0.02]} rotation={[-0.3, 0, 0]}>
          <mesh material={hornMaterial}>
            <coneGeometry args={[0.03, 0.12, 4]} />
          </mesh>
        </group>
      </group>
      {/* Right curved horn */}
      <group position={[0.12, 0.12, -0.02]} rotation={[0.3, -0.4, -0.6]}>
        <mesh material={hornMaterial}>
          <coneGeometry args={[0.04, 0.18, 4]} />
        </mesh>
        <group position={[0, 0.1, 0.02]} rotation={[-0.3, 0, 0]}>
          <mesh material={hornMaterial}>
            <coneGeometry args={[0.03, 0.12, 4]} />
          </mesh>
        </group>
      </group>
    </>
  );

  const RamHorns = () => (
    <>
      {/* Left ram horn - curls around the side of head */}
      <group position={[-0.14, 0.08, 0]} rotation={[0, 0, 0.8]}>
        <mesh material={hornMaterial}>
          <torusGeometry args={[0.08, 0.025, 4, 8, Math.PI * 1.3]} />
        </mesh>
      </group>
      {/* Right ram horn */}
      <group position={[0.14, 0.08, 0]} rotation={[0, Math.PI, -0.8]}>
        <mesh material={hornMaterial}>
          <torusGeometry args={[0.08, 0.025, 4, 8, Math.PI * 1.3]} />
        </mesh>
      </group>
    </>
  );

  const StraightHorns = () => (
    <>
      {/* Left straight horn - points up */}
      <group position={[-0.1, 0.14, -0.02]} rotation={[0.2, 0.15, 0.3]}>
        <mesh material={hornMaterial}>
          <coneGeometry args={[0.035, 0.22, 4]} />
        </mesh>
      </group>
      {/* Right straight horn */}
      <group position={[0.1, 0.14, -0.02]} rotation={[0.2, -0.15, -0.3]}>
        <mesh material={hornMaterial}>
          <coneGeometry args={[0.035, 0.22, 4]} />
        </mesh>
      </group>
    </>
  );

  const TwistedHorns = () => (
    <>
      {/* Left twisted horn - spirals up */}
      <group position={[-0.11, 0.12, -0.02]} rotation={[0.2, 0.3, 0.5]}>
        <mesh material={hornMaterial}>
          <coneGeometry args={[0.04, 0.1, 4]} />
        </mesh>
        <group position={[0.02, 0.08, 0]} rotation={[-0.2, 0.4, 0.1]}>
          <mesh material={hornMaterial}>
            <coneGeometry args={[0.032, 0.09, 4]} />
          </mesh>
          <group position={[0.015, 0.07, 0]} rotation={[-0.2, 0.4, 0.1]}>
            <mesh material={hornMaterial}>
              <coneGeometry args={[0.024, 0.08, 4]} />
            </mesh>
          </group>
        </group>
      </group>
      {/* Right twisted horn */}
      <group position={[0.11, 0.12, -0.02]} rotation={[0.2, -0.3, -0.5]}>
        <mesh material={hornMaterial}>
          <coneGeometry args={[0.04, 0.1, 4]} />
        </mesh>
        <group position={[-0.02, 0.08, 0]} rotation={[-0.2, -0.4, -0.1]}>
          <mesh material={hornMaterial}>
            <coneGeometry args={[0.032, 0.09, 4]} />
          </mesh>
          <group position={[-0.015, 0.07, 0]} rotation={[-0.2, -0.4, -0.1]}>
            <mesh material={hornMaterial}>
              <coneGeometry args={[0.024, 0.08, 4]} />
            </mesh>
          </group>
        </group>
      </group>
    </>
  );
  
  // Hair style components
  const ShortHair = () => (
    <>
      {/* Short hair - simple cap shape */}
      <mesh position={[0, 0.08, 0]} material={hairMaterial}>
        <sphereGeometry args={[0.19, 6, 6, 0, Math.PI * 2, 0, Math.PI * 0.6]} />
      </mesh>
    </>
  );
  
  const LongHair = () => (
    <>
      {/* Long hair - cap with back flow */}
      <mesh position={[0, 0.08, 0]} material={hairMaterial}>
        <sphereGeometry args={[0.19, 6, 6, 0, Math.PI * 2, 0, Math.PI * 0.6]} />
      </mesh>
      {/* Hair flowing down back */}
      <mesh position={[0, -0.05, -0.15]} rotation={[0.3, 0, 0]} material={hairMaterial}>
        <boxGeometry args={[0.24, 0.35, 0.08]} />
      </mesh>
    </>
  );
  
  const MohawkHair = () => (
    <>
      {/* Mohawk - ridge on top */}
      <mesh position={[0, 0.2, -0.05]} rotation={[0.2, 0, 0]} material={hairMaterial}>
        <boxGeometry args={[0.08, 0.25, 0.25]} />
      </mesh>
    </>
  );
  
  const PonytailHair = () => (
    <>
      {/* Base hair cap */}
      <mesh position={[0, 0.08, 0]} material={hairMaterial}>
        <sphereGeometry args={[0.19, 6, 6, 0, Math.PI * 2, 0, Math.PI * 0.6]} />
      </mesh>
      {/* Ponytail at back */}
      <mesh position={[0, 0.05, -0.22]} rotation={[0.6, 0, 0]} material={hairMaterial}>
        <capsuleGeometry args={[0.05, 0.25, 3, 4]} />
      </mesh>
    </>
  );
  
  return (
    <group ref={groupRef} position={[getWorldX(), baseY + 0.5, getWorldZ()]}>
      {/* Inner group for body lean - contains head, torso, hands but NOT feet */}
      <group ref={bodyLeanRef}>
        {/* Floating Head */}
        <group ref={headRef} position={[0, 0.4, 0]}>
        <mesh material={skinMaterial}>
          <sphereGeometry args={[0.18, 6, 6]} />
        </mesh>
        
        {/* Eyes */}
        <mesh position={[-0.06, 0.02, 0.15]} castShadow>
          <sphereGeometry args={[0.04, 4, 4]} />
          <meshBasicMaterial color="#FFFFFF" />
        </mesh>
        <mesh position={[0.06, 0.02, 0.15]} castShadow>
          <sphereGeometry args={[0.04, 4, 4]} />
          <meshBasicMaterial color="#FFFFFF" />
        </mesh>
        {/* Pupils */}
        <mesh position={[-0.06, 0.02, 0.18]} castShadow>
          <sphereGeometry args={[0.02, 4, 4]} />
          <meshBasicMaterial color="#1a1a1a" />
        </mesh>
        <mesh position={[0.06, 0.02, 0.18]} castShadow>
          <sphereGeometry args={[0.02, 4, 4]} />
          <meshBasicMaterial color="#1a1a1a" />
        </mesh>
        
        {/* Horns (for Tieflings and other horned races) */}
        {hornType === 'curved' && <CurvedHorns />}
        {hornType === 'ram' && <RamHorns />}
        {hornType === 'straight' && <StraightHorns />}
        {hornType === 'twisted' && <TwistedHorns />}
        
        {/* Hair (for most races except dragonborn) */}
        {hairType === 'short' && <ShortHair />}
        {hairType === 'long' && <LongHair />}
        {hairType === 'mohawk' && <MohawkHair />}
        {hairType === 'ponytail' && <PonytailHair />}
      </group>
      
      {/* Floating Body/Torso - Stylized cartoon torso */}
      <StylizedTorso material={skinMaterial} />
      
      {/* Floating Left Hand - Simplified sphere style */}
      <group ref={leftHandRef} position={[-0.25, -0.12, 0.05]} rotation={[0.2, Math.PI * 0.6, Math.PI - 0.4]} scale={[1.4, 1.4, 1.4]}>
        {/* Simple hand shape - single sphere */}
        <mesh material={skinMaterial} castShadow>
          <sphereGeometry args={[0.08, 6, 6]} />
        </mesh>
      </group>
      
      {/* Floating Right Hand - Simplified sphere style */}
      <group ref={rightHandRef} position={[0.25, -0.12, 0.05]} rotation={[0.2, -Math.PI * 0.6, Math.PI + 0.4]} scale={[1.4, 1.4, 1.4]}>
        {/* Simple hand shape - single sphere */}
        <mesh material={skinMaterial} castShadow>
          <sphereGeometry args={[0.08, 6, 6]} />
        </mesh>
      </group>
      </group>
      {/* End of bodyLeanRef group - feet stay outside so they don't lean */}
      
      {/* Floating Left Shoe - Rayman style boot */}
      <group ref={leftFootRef} position={[-0.18, -0.42, 0.02]} rotation={[0, -0.3, 0]} scale={[1.4, 1.4, 1.4]}>
        <RaymanShoe material={skinMaterial} />
      </group>
      
      {/* Floating Right Shoe - Rayman style boot */}
      <group ref={rightFootRef} position={[0.18, -0.42, 0.02]} rotation={[0, 0.3, 0]} scale={[1.4, 1.4, 1.4]}>
        <RaymanShoe material={skinMaterial} />
      </group>
    </group>
  );
};

// Simple box-based torso - optimized with tapered shape
const StylizedTorso: React.FC<{ material: THREE.MeshStandardMaterial }> = ({ material }) => {
  return (
    <group position={[0, 0, 0]} scale={[0.65, 0.65, 0.65]}>
      {/* Upper torso - wider for shoulders, positioned higher */}
      <mesh position={[0, 0.2, 0]} material={material} castShadow>
        <boxGeometry args={[0.42, 0.25, 0.22]} />
      </mesh>
      {/* Lower torso - narrower for waist */}
      <mesh position={[0, -0.1, 0]} material={material} castShadow>
        <boxGeometry args={[0.32, 0.35, 0.22]} />
      </mesh>
      {/* Belt - at waist */}
      <mesh position={[0, -0.28, 0.11]} castShadow>
        <boxGeometry args={[0.34, 0.04, 0.02]} />
        <meshStandardMaterial color="#1a1a1a" roughness={0.7} metalness={0.3} />
      </mesh>
    </group>
  );
};

// Simple box-based shoe - replaces complex ExtrudeGeometry
const RaymanShoe: React.FC<{ material: THREE.MeshStandardMaterial }> = ({ material }) => {
  return (
    <group rotation={[0, Math.PI / 2, 0]}>
      {/* Main shoe body */}
      <mesh material={material} castShadow>
        <boxGeometry args={[0.18, 0.08, 0.12]} />
      </mesh>
      {/* Toe curl */}
      <mesh position={[0.08, 0.02, 0]} rotation={[0, 0, 0.3]} material={material} castShadow>
        <boxGeometry args={[0.06, 0.06, 0.1]} />
      </mesh>
    </group>
  );
};

export default Player3D;
