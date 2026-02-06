'use client';

import React, { useRef, useEffect, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { RigidBody, ConvexHullCollider, RapierRigidBody } from '@react-three/rapier';
import * as THREE from 'three';
import type { PhysicsDiceProps } from '@/types/dice';
import { getDiceConfig, getTopFaceNumber, calculateFaceNormal } from '@/utils/diceUtils';
import FaceNumber from './FaceNumber';
import GenericDiceMesh from './GenericDiceMesh';
import GenericEdgeGlow from './GenericEdgeGlow';

const PhysicsDice: React.FC<PhysicsDiceProps> = ({ 
  scale, 
  isRolling, 
  rollKey, 
  onRollComplete, 
  index = 0, 
  totalDice = 1, 
  startPosition, 
  diceType = 'd20',
  anchorPlaneRef,
  canReroll = false,
  onRerollClick
}) => {
  const rigidBodyRef = useRef<RapierRigidBody>(null);
  const meshRef = useRef<THREE.Group>(null);
  
  const diceConfig = useMemo(() => getDiceConfig(diceType, scale), [diceType, scale]);
  const { vertices, faces, faceNumbers } = diceConfig;
  
  const hasAppliedForce = useRef(false);
  const isSettled = useRef(false);
  const settleStartTime = useRef<number | null>(null);
  const isAnimatingToFront = useRef(false);
  const animationProgress = useRef(0);
  const animationStartPos = useRef<THREE.Vector3>(new THREE.Vector3());
  const animationStartRot = useRef<THREE.Quaternion>(new THREE.Quaternion());

  // Create flat array of vertices for ConvexHullCollider
  const hullPoints = useMemo(() => {
    const points: number[] = [];
    vertices.forEach(v => {
      points.push(v.x, v.y, v.z);
    });
    return new Float32Array(points);
  }, [vertices]);

  useEffect(() => {
    if (isRolling && rigidBodyRef.current) {
      hasAppliedForce.current = false;
      isSettled.current = false;
      settleStartTime.current = null;
      isAnimatingToFront.current = false;
      animationProgress.current = 0;
      // Reset to dynamic body for physics simulation
      rigidBodyRef.current.setBodyType(0, true); // 0 = Dynamic
    }
  }, [isRolling, rollKey]);

  useFrame((state) => {
    if (isRolling && rigidBodyRef.current && !hasAppliedForce.current) {
      hasAppliedForce.current = true;
      
      // Spread start positions based on index to avoid overlap
      const angle = (index / Math.max(totalDice, 1)) * Math.PI * 2 + Math.random() * 0.5;
      const radius = 0.8 + Math.random() * 0.3;
      const startX = Math.cos(angle) * radius;
      const startZ = Math.sin(angle) * radius;
      const startY = 2.5 + (index * 0.3);
      
      rigidBodyRef.current.setTranslation({ 
        x: startX, 
        y: startY, 
        z: startZ 
      }, true);
      
      // Random rotation
      const randomQuat = new THREE.Quaternion().setFromEuler(
        new THREE.Euler(
          Math.random() * Math.PI * 2,
          Math.random() * Math.PI * 2,
          Math.random() * Math.PI * 2
        )
      );
      rigidBodyRef.current.setRotation(randomQuat, true);
      
      // Throw toward center with some randomness
      rigidBodyRef.current.setLinvel({ 
        x: -startX * 3 + (Math.random() - 0.5) * 2,
        y: -2 - Math.random() * 2,
        z: -startZ * 3 + (Math.random() - 0.5) * 2
      }, true);
      
      // Strong spin to make it tumble
      rigidBodyRef.current.setAngvel({
        x: (Math.random() - 0.5) * 60,
        y: (Math.random() - 0.5) * 30,
        z: (Math.random() - 0.5) * 60,
      }, true);
    }

    // Check if dice has settled
    if (hasAppliedForce.current && rigidBodyRef.current && !isSettled.current && !isAnimatingToFront.current) {
      const linvel = rigidBodyRef.current.linvel();
      const angvel = rigidBodyRef.current.angvel();
      
      const linearSpeed = Math.sqrt(linvel.x ** 2 + linvel.y ** 2 + linvel.z ** 2);
      const angularSpeed = Math.sqrt(angvel.x ** 2 + angvel.y ** 2 + angvel.z ** 2);
      
      if (linearSpeed < 0.1 && angularSpeed < 0.2) {
        if (settleStartTime.current === null) {
          settleStartTime.current = state.clock.elapsedTime;
        } else if (state.clock.elapsedTime - settleStartTime.current > 0.3) {
          isSettled.current = true;
          
          // Get the result
          const rotation = rigidBodyRef.current.rotation();
          const quat = new THREE.Quaternion(rotation.x, rotation.y, rotation.z, rotation.w);
          const topNumber = getTopFaceNumber(quat, vertices, faces, faceNumbers);
          
          // Start animation to front
          isAnimatingToFront.current = true;
          animationProgress.current = 0;
          
          const pos = rigidBodyRef.current.translation();
          animationStartPos.current.set(pos.x, pos.y, pos.z);
          animationStartRot.current.copy(quat);
          
          // Disable physics - make kinematic
          rigidBodyRef.current.setBodyType(2, true);
          
          if (onRollComplete) {
            onRollComplete(topNumber);
          }
        }
      } else {
        settleStartTime.current = null;
      }
    }

    // Animate dice to anchor points on plane in front of camera
    if (isAnimatingToFront.current && rigidBodyRef.current) {
      animationProgress.current += 0.02;
      const t = Math.min(animationProgress.current, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      
      // Get anchor point from the actual plane - this reads the world position of the anchor mesh
      let targetPos = new THREE.Vector3(0, 4, 5); // fallback
      if (anchorPlaneRef?.current) {
        targetPos = anchorPlaneRef.current.getAnchorWorldPosition(index);
      }
      
      // Lerp position
      const newPos = new THREE.Vector3().lerpVectors(animationStartPos.current, targetPos, eased);
      rigidBodyRef.current.setTranslation({ x: newPos.x, y: newPos.y, z: newPos.z }, true);
      
      // Orient the dice so the TOP face points at camera
      if (t > 0) {
        const currentRot = animationStartRot.current;
        const worldUp = new THREE.Vector3(0, 1, 0);
        let maxDot = -Infinity;
        let topFaceIndex = 0;
        
        faces.forEach((faceIndices, idx) => {
          const normal = calculateFaceNormal(vertices, faceIndices);
          normal.applyQuaternion(currentRot);
          const dot = normal.dot(worldUp);
          if (dot > maxDot) {
            maxDot = dot;
            topFaceIndex = idx;
          }
        });
        
        const topFaceIndices = faces[topFaceIndex];
        const v0 = vertices[topFaceIndices[0]];
        const v1 = vertices[topFaceIndices[1]];
        const v2 = vertices[topFaceIndices[2]];
        
        let centerX = 0, centerY = 0, centerZ = 0;
        topFaceIndices.forEach(idx => {
          centerX += vertices[idx].x;
          centerY += vertices[idx].y;
          centerZ += vertices[idx].z;
        });
        const faceCenter = new THREE.Vector3(
          centerX / topFaceIndices.length,
          centerY / topFaceIndices.length,
          centerZ / topFaceIndices.length
        );
        
        const faceNormal = calculateFaceNormal(vertices, topFaceIndices);
        
        let bottomEdgeMid: THREE.Vector3;
        if (topFaceIndices.length === 3) {
          bottomEdgeMid = new THREE.Vector3().addVectors(v1, v2).multiplyScalar(0.5);
        } else {
          bottomEdgeMid = new THREE.Vector3().addVectors(v0, v1).multiplyScalar(0.5);
        }
        const textUp = new THREE.Vector3().subVectors(faceCenter, bottomEdgeMid).normalize();
        
        const cameraPos = new THREE.Vector3(0, 8, 8);
        const toCamera = cameraPos.clone().sub(targetPos).normalize();
        
        const cameraLookDir = new THREE.Vector3(0, -0.5, 1.5).sub(cameraPos).normalize();
        const cameraRight = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), cameraLookDir).normalize();
        const screenUp = new THREE.Vector3().crossVectors(cameraLookDir, cameraRight).normalize();
        
        const targetZ_axis = toCamera.clone();
        const targetY_axis = screenUp.clone();
        const targetX_axis = new THREE.Vector3().crossVectors(targetY_axis, targetZ_axis).normalize();
        targetY_axis.crossVectors(targetZ_axis, targetX_axis).normalize();
        
        const sourceZ = faceNormal.clone();
        const sourceY = textUp.clone();
        const sourceX = new THREE.Vector3().crossVectors(sourceY, sourceZ).normalize();
        sourceY.crossVectors(sourceZ, sourceX).normalize();
        
        const sourceMatrix = new THREE.Matrix4().makeBasis(sourceX, sourceY, sourceZ);
        const targetMatrix = new THREE.Matrix4().makeBasis(targetX_axis, targetY_axis, targetZ_axis);
        
        const sourceMatrixInv = sourceMatrix.clone().invert();
        const finalMatrix = targetMatrix.clone().multiply(sourceMatrixInv);
        const finalQuat = new THREE.Quaternion().setFromRotationMatrix(finalMatrix);
        
        const lerpedQuat = animationStartRot.current.clone().slerp(finalQuat, eased);
        rigidBodyRef.current.setRotation({ x: lerpedQuat.x, y: lerpedQuat.y, z: lerpedQuat.z, w: lerpedQuat.w }, true);
      }
      
      if (t >= 1) {
        isAnimatingToFront.current = false;
      }
    }
  });

  // Handle click for reroll
  const handleClick = () => {
    if (canReroll && onRerollClick) {
      onRerollClick(index);
    }
  };

  return (
    <RigidBody
      ref={rigidBodyRef}
      colliders={false}
      restitution={0.4}
      friction={0.2}
      linearDamping={0.2}
      angularDamping={0.1}
      position={[0, 2, 0]}
      mass={0.005}
    >
      <ConvexHullCollider args={[hullPoints]} />
      <group onClick={handleClick}>
        <GenericDiceMesh vertices={vertices} faces={faces} scale={scale} diceType={diceType} />
        <GenericEdgeGlow vertices={vertices} faces={faces} scale={scale} />
        {/* Reroll glow indicator */}
        {canReroll && (
          <mesh>
            <sphereGeometry args={[scale * 0.7, 16, 16]} />
            <meshBasicMaterial color="#ff6b6b" transparent opacity={0.3} />
          </mesh>
        )}
        {faces.map((face, idx) => (
          <FaceNumber
            key={idx}
            vertices={vertices}
            faceIndices={face}
            number={faceNumbers[idx]}
            scale={scale}
            diceType={diceType}
          />
        ))}
      </group>
    </RigidBody>
  );
};

export default PhysicsDice;
