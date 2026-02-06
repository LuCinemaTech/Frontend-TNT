import * as THREE from 'three';

// Golden ratio for geometric calculations
export const PHI = (1 + Math.sqrt(5)) / 2;

// ============================================
// D20 - ICOSAHEDRON (20 triangular faces)
// ============================================
export const D20_FACE_NUMBERS = [20, 1, 18, 3, 16, 5, 14, 7, 12, 9, 10, 11, 8, 13, 6, 15, 4, 17, 2, 19];

export const D20_FACES = [
  [0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11],
  [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8],
  [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9],
  [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1],
];

// ============================================
// D4 - TETRAHEDRON (4 triangular faces)
// ============================================
export const D4_FACE_NUMBERS = [1, 2, 3, 4];

export const D4_FACES = [
  [0, 1, 2],
  [0, 3, 1],
  [0, 2, 3],
  [1, 3, 2],
];

// ============================================
// D6 - CUBE (6 square faces)
// ============================================
export const D6_FACE_NUMBERS = [1, 6, 2, 5, 3, 4]; // Opposite faces sum to 7

export const D6_FACES = [
  [0, 1, 2, 3], // back (-z)
  [4, 7, 6, 5], // front (+z)
  [0, 4, 5, 1], // bottom (-y)
  [2, 6, 7, 3], // top (+y)
  [0, 3, 7, 4], // left (-x)
  [1, 5, 6, 2], // right (+x)
];

// ============================================
// D8 - OCTAHEDRON (8 triangular faces)
// ============================================
export const D8_FACE_NUMBERS = [1, 8, 2, 7, 3, 6, 4, 5]; // Opposite faces sum to 9

export const D8_FACES = [
  [0, 4, 2], // top front right
  [0, 2, 5], // top back right
  [0, 5, 3], // top back left
  [0, 3, 4], // top front left
  [1, 2, 4], // bottom front right
  [1, 5, 2], // bottom back right
  [1, 3, 5], // bottom back left
  [1, 4, 3], // bottom front left
];

// ============================================
// D10 - PENTAGONAL TRAPEZOHEDRON (10 kite faces)
// ============================================
export const D10_FACE_NUMBERS = [0, 9, 1, 8, 2, 7, 3, 6, 4, 5]; // 0-9

export const D10_FACES = [
  // Upper kites (connected to top)
  [0, 2, 7, 3],
  [0, 3, 8, 4],
  [0, 4, 9, 5],
  [0, 5, 10, 6],
  [0, 6, 11, 2],
  // Lower kites (connected to bottom)
  [1, 7, 2, 11],
  [1, 8, 3, 7],
  [1, 9, 4, 8],
  [1, 10, 5, 9],
  [1, 11, 6, 10],
];

// ============================================
// D12 - DODECAHEDRON (12 pentagonal faces)
// ============================================
export const D12_FACE_NUMBERS = [1, 12, 2, 11, 3, 10, 4, 9, 5, 8, 6, 7]; // Opposite faces sum to 13

export const D12_FACES = [
  [0, 8, 10, 2, 16],
  [0, 16, 17, 1, 12],
  [0, 12, 14, 4, 8],
  [1, 17, 3, 11, 9],
  [1, 9, 5, 14, 12],
  [2, 10, 6, 15, 13],
  [2, 13, 3, 17, 16],
  [3, 13, 15, 7, 11],
  [4, 14, 5, 19, 18],
  [4, 18, 6, 10, 8],
  [5, 9, 11, 7, 19],
  [6, 18, 19, 7, 15],
];
