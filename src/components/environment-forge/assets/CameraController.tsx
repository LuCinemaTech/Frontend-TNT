'use client';

import React, { useRef, useEffect } from 'react';
import { useThree, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { CameraControllerProps } from './types';

const CameraController: React.FC<CameraControllerProps> = ({ 
  playerPosition,
  playerPositionRef,
  cellSize, 
  gridWidth, 
  gridHeight, 
  isTestMode,
  cameraAngleRef
}) => {
  const { camera, gl } = useThree();
  const keysPressed = useRef<Set<string>>(new Set());
  const isMiddleMouseDown = useRef(false);
  const lastMousePos = useRef({ x: 0, y: 0 });
  const spherical = useRef(new THREE.Spherical(20, Math.PI / 3, 0));
  const target = useRef(new THREE.Vector3(0, 0, 0));
  const smoothCameraTarget = useRef(new THREE.Vector3(0, 0, 0));
  const testModeDistance = useRef(12); // distance behind player in test mode
  const testModeHeight = useRef(10);
  const testModeAngle = useRef(Math.PI); // Rotation angle around player
  
  // Initialize camera position from spherical coordinates
  useEffect(() => {
    const updateCameraFromSpherical = () => {
      const pos = new THREE.Vector3().setFromSpherical(spherical.current);
      camera.position.copy(target.current).add(pos);
      camera.lookAt(target.current);
    };
    updateCameraFromSpherical();
  }, [camera]);
  
  // Keyboard event handlers
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      keysPressed.current.add(e.key.toLowerCase());
    };
    const handleKeyUp = (e: KeyboardEvent) => {
      keysPressed.current.delete(e.key.toLowerCase());
    };
    
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);
  
  // Mouse event handlers for rotation and zoom
  useEffect(() => {
    const canvas = gl.domElement;
    
    const handleMouseDown = (e: MouseEvent) => {
      if (e.button === 1 || e.button === 2) { // Middle or right mouse button
        e.preventDefault();
        isMiddleMouseDown.current = true;
        lastMousePos.current = { x: e.clientX, y: e.clientY };
      }
    };
    
    const handleMouseUp = (e: MouseEvent) => {
      if (e.button === 1 || e.button === 2) {
        isMiddleMouseDown.current = false;
      }
    };
    
    const handleMouseMove = (e: MouseEvent) => {
      if (isMiddleMouseDown.current) {
        const deltaX = e.clientX - lastMousePos.current.x;
        const deltaY = e.clientY - lastMousePos.current.y;
        
        if (isTestMode) {
          // In test mode, rotate around player (inverted Y)
          testModeAngle.current -= deltaX * 0.01;
          testModeHeight.current = Math.max(3, Math.min(15, testModeHeight.current - deltaY * 0.05));
        } else {
          // In edit mode, rotate camera around target (inverted Y)
          spherical.current.theta -= deltaX * 0.01;
          spherical.current.phi = Math.max(0.1, Math.min(Math.PI / 2.1, spherical.current.phi - deltaY * 0.01));
        }
        
        lastMousePos.current = { x: e.clientX, y: e.clientY };
      }
    };
    
    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      // Zoom in/out
      if (isTestMode) {
        testModeDistance.current = Math.max(5, Math.min(60, testModeDistance.current + e.deltaY * 0.02));
        testModeHeight.current = Math.max(3, Math.min(30, testModeHeight.current + e.deltaY * 0.01));
      } else {
        spherical.current.radius = Math.max(5, Math.min(80, spherical.current.radius + e.deltaY * 0.02));
      }
    };
    
    const handleContextMenu = (e: MouseEvent) => {
      e.preventDefault(); // Prevent context menu on right click
    };
    
    canvas.addEventListener('mousedown', handleMouseDown);
    canvas.addEventListener('mouseup', handleMouseUp);
    canvas.addEventListener('mousemove', handleMouseMove);
    canvas.addEventListener('wheel', handleWheel, { passive: false });
    canvas.addEventListener('contextmenu', handleContextMenu);
    window.addEventListener('mouseup', handleMouseUp); // Catch mouse up outside canvas
    
    return () => {
      canvas.removeEventListener('mousedown', handleMouseDown);
      canvas.removeEventListener('mouseup', handleMouseUp);
      canvas.removeEventListener('mousemove', handleMouseMove);
      canvas.removeEventListener('wheel', handleWheel);
      canvas.removeEventListener('contextmenu', handleContextMenu);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [gl, isTestMode]);
  
  useFrame((_, delta) => {
    // Get real-time player position from ref or prop
    const currentPlayerPos = playerPositionRef?.current || playerPosition;
    
    if (isTestMode && currentPlayerPos) {
      const worldX = (currentPlayerPos.x / cellSize) - (gridWidth / 2);
      const worldZ = (currentPlayerPos.y / cellSize) - (gridHeight / 2);
      
      // Smooth camera target following
      const lerpFactor = Math.min(1, delta * 8); // Smooth follow
      smoothCameraTarget.current.x += (worldX - smoothCameraTarget.current.x) * lerpFactor;
      smoothCameraTarget.current.z += (worldZ - smoothCameraTarget.current.z) * lerpFactor;
      
      // Position camera around player with rotation angle
      const cameraDistance = testModeDistance.current;
      const cameraHeight = testModeHeight.current;
      const offsetX = Math.sin(testModeAngle.current) * cameraDistance;
      const offsetZ = Math.cos(testModeAngle.current) * cameraDistance;
      
      camera.position.x = smoothCameraTarget.current.x + offsetX;
      camera.position.y = cameraHeight;
      camera.position.z = smoothCameraTarget.current.z + offsetZ;
      camera.lookAt(smoothCameraTarget.current.x, 0, smoothCameraTarget.current.z);
      
      // Update camera angle ref for camera-relative movement
      if (cameraAngleRef) {
        (cameraAngleRef as React.MutableRefObject<number>).current = testModeAngle.current;
      }
    } else {
      // WASD movement
      const moveSpeed = 0.3;
      const forward = new THREE.Vector3();
      camera.getWorldDirection(forward);
      forward.y = 0;
      forward.normalize();
      
      const right = new THREE.Vector3();
      right.crossVectors(forward, new THREE.Vector3(0, 1, 0)).normalize();
      
      if (keysPressed.current.has('w')) {
        target.current.addScaledVector(forward, moveSpeed);
      }
      if (keysPressed.current.has('s')) {
        target.current.addScaledVector(forward, -moveSpeed);
      }
      if (keysPressed.current.has('a')) {
        target.current.addScaledVector(right, -moveSpeed);
      }
      if (keysPressed.current.has('d')) {
        target.current.addScaledVector(right, moveSpeed);
      }
      
      // Update camera position from spherical coordinates relative to target
      const pos = new THREE.Vector3().setFromSpherical(spherical.current);
      camera.position.copy(target.current).add(pos);
      camera.lookAt(target.current);
    }
  });

  return null;
};

export default CameraController;
