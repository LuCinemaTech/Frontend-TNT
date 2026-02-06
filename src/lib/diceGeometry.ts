import * as THREE from 'three';
import { PHI } from './diceConstants';

// ============================================
// D20 - ICOSAHEDRON (20 triangular faces)
// ============================================
export const createD20Vertices = (scale: number): THREE.Vector3[] => {
  const a = scale;
  const b = scale / PHI;
  
  return [
    new THREE.Vector3(-b, a, 0),
    new THREE.Vector3(b, a, 0),
    new THREE.Vector3(-b, -a, 0),
    new THREE.Vector3(b, -a, 0),
    new THREE.Vector3(0, -b, a),
    new THREE.Vector3(0, b, a),
    new THREE.Vector3(0, -b, -a),
    new THREE.Vector3(0, b, -a),
    new THREE.Vector3(a, 0, -b),
    new THREE.Vector3(a, 0, b),
    new THREE.Vector3(-a, 0, -b),
    new THREE.Vector3(-a, 0, b),
  ];
};

// ============================================
// D4 - TETRAHEDRON (4 triangular faces)
// ============================================
export const createD4Vertices = (scale: number): THREE.Vector3[] => {
  const s = scale * 1.2;
  return [
    new THREE.Vector3(s, s, s),
    new THREE.Vector3(s, -s, -s),
    new THREE.Vector3(-s, s, -s),
    new THREE.Vector3(-s, -s, s),
  ];
};

// ============================================
// D6 - CUBE (6 square faces)
// ============================================
export const createD6Vertices = (scale: number): THREE.Vector3[] => {
  const s = scale * 0.9;
  return [
    new THREE.Vector3(-s, -s, -s), // 0
    new THREE.Vector3(s, -s, -s),  // 1
    new THREE.Vector3(s, s, -s),   // 2
    new THREE.Vector3(-s, s, -s),  // 3
    new THREE.Vector3(-s, -s, s),  // 4
    new THREE.Vector3(s, -s, s),   // 5
    new THREE.Vector3(s, s, s),    // 6
    new THREE.Vector3(-s, s, s),   // 7
  ];
};

// ============================================
// D8 - OCTAHEDRON (8 triangular faces)
// ============================================
export const createD8Vertices = (scale: number): THREE.Vector3[] => {
  const s = scale * 1.1;
  return [
    new THREE.Vector3(0, s, 0),   // top
    new THREE.Vector3(0, -s, 0),  // bottom
    new THREE.Vector3(s, 0, 0),   // +x
    new THREE.Vector3(-s, 0, 0),  // -x
    new THREE.Vector3(0, 0, s),   // +z
    new THREE.Vector3(0, 0, -s),  // -z
  ];
};

// ============================================
// D10 - PENTAGONAL TRAPEZOHEDRON (10 kite faces)
// ============================================
export const createD10Vertices = (scale: number): THREE.Vector3[] => {
  const s = scale;
  const vertices: THREE.Vector3[] = [];
  
  // Top and bottom points
  vertices.push(new THREE.Vector3(0, s * 1.1, 0));  // 0 - top
  vertices.push(new THREE.Vector3(0, -s * 1.1, 0)); // 1 - bottom
  
  // Upper ring (5 vertices)
  for (let i = 0; i < 5; i++) {
    const angle = (i * 2 * Math.PI) / 5;
    vertices.push(new THREE.Vector3(
      Math.cos(angle) * s,
      s * 0.3,
      Math.sin(angle) * s
    ));
  }
  
  // Lower ring (5 vertices, offset by 36 degrees)
  for (let i = 0; i < 5; i++) {
    const angle = (i * 2 * Math.PI) / 5 + Math.PI / 5;
    vertices.push(new THREE.Vector3(
      Math.cos(angle) * s,
      -s * 0.3,
      Math.sin(angle) * s
    ));
  }
  
  return vertices;
};

// ============================================
// D12 - DODECAHEDRON (12 pentagonal faces)
// ============================================
export const createD12Vertices = (scale: number): THREE.Vector3[] => {
  const s = scale * 0.7;
  const phi = PHI;
  const invPhi = 1 / phi;
  
  return [
    // Cube vertices (8)
    new THREE.Vector3(s, s, s),
    new THREE.Vector3(s, s, -s),
    new THREE.Vector3(s, -s, s),
    new THREE.Vector3(s, -s, -s),
    new THREE.Vector3(-s, s, s),
    new THREE.Vector3(-s, s, -s),
    new THREE.Vector3(-s, -s, s),
    new THREE.Vector3(-s, -s, -s),
    // Rectangle vertices (12)
    new THREE.Vector3(0, invPhi * s, phi * s),
    new THREE.Vector3(0, invPhi * s, -phi * s),
    new THREE.Vector3(0, -invPhi * s, phi * s),
    new THREE.Vector3(0, -invPhi * s, -phi * s),
    new THREE.Vector3(invPhi * s, phi * s, 0),
    new THREE.Vector3(invPhi * s, -phi * s, 0),
    new THREE.Vector3(-invPhi * s, phi * s, 0),
    new THREE.Vector3(-invPhi * s, -phi * s, 0),
    new THREE.Vector3(phi * s, 0, invPhi * s),
    new THREE.Vector3(phi * s, 0, -invPhi * s),
    new THREE.Vector3(-phi * s, 0, invPhi * s),
    new THREE.Vector3(-phi * s, 0, -invPhi * s),
  ];
};
