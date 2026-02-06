import * as THREE from 'three';
import type { DiceType, DiceConfig } from '@/types/dice';
import {
  D4_FACES, D4_FACE_NUMBERS,
  D6_FACES, D6_FACE_NUMBERS,
  D8_FACES, D8_FACE_NUMBERS,
  D10_FACES, D10_FACE_NUMBERS,
  D12_FACES, D12_FACE_NUMBERS,
  D20_FACES, D20_FACE_NUMBERS,
} from '@/lib/diceConstants';
import {
  createD4Vertices,
  createD6Vertices,
  createD8Vertices,
  createD10Vertices,
  createD12Vertices,
  createD20Vertices,
} from '@/lib/diceGeometry';

/**
 * Calculate face normal for a given face (works with any polygon)
 */
export const calculateFaceNormal = (vertices: THREE.Vector3[], faceIndices: number[]): THREE.Vector3 => {
  const v0 = vertices[faceIndices[0]];
  const v1 = vertices[faceIndices[1]];
  const v2 = vertices[faceIndices[2]];

  // Calculate center for all vertices in face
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

  const edge1 = new THREE.Vector3().subVectors(v1, v0);
  const edge2 = new THREE.Vector3().subVectors(v2, v0);
  const normal = new THREE.Vector3().crossVectors(edge1, edge2).normalize();

  if (center.dot(normal) < 0) {
    normal.negate();
  }

  return normal;
};

/**
 * Get the top face number based on dice rotation
 */
export const getTopFaceNumber = (
  quaternion: THREE.Quaternion,
  vertices: THREE.Vector3[],
  faces: number[][],
  faceNumbers: number[]
): number => {
  const worldUp = new THREE.Vector3(0, 1, 0);
  let maxDot = -Infinity;
  let topFaceIndex = 0;

  faces.forEach((faceIndices, index) => {
    const normal = calculateFaceNormal(vertices, faceIndices);
    // Transform the normal by the quaternion
    normal.applyQuaternion(quaternion);
    const dot = normal.dot(worldUp);
    if (dot > maxDot) {
      maxDot = dot;
      topFaceIndex = index;
    }
  });

  return faceNumbers[topFaceIndex];
};

/**
 * Get dice configuration based on type
 */
export const getDiceConfig = (diceType: DiceType, scale: number): DiceConfig => {
  switch (diceType) {
    case 'd4':
      return {
        vertices: createD4Vertices(scale),
        faces: D4_FACES,
        faceNumbers: D4_FACE_NUMBERS,
        isTriangular: true,
      };
    case 'd6':
      return {
        vertices: createD6Vertices(scale),
        faces: D6_FACES,
        faceNumbers: D6_FACE_NUMBERS,
        isTriangular: false, // quads
      };
    case 'd8':
      return {
        vertices: createD8Vertices(scale),
        faces: D8_FACES,
        faceNumbers: D8_FACE_NUMBERS,
        isTriangular: true,
      };
    case 'd10':
    case '%':
      return {
        vertices: createD10Vertices(scale),
        faces: D10_FACES,
        faceNumbers: diceType === '%' ? D10_FACE_NUMBERS.map(n => n * 10) : D10_FACE_NUMBERS,
        isTriangular: false, // kites (4 vertices)
      };
    case 'd12':
      return {
        vertices: createD12Vertices(scale),
        faces: D12_FACES,
        faceNumbers: D12_FACE_NUMBERS,
        isTriangular: false, // pentagons
      };
    case 'd20':
    default:
      return {
        vertices: createD20Vertices(scale),
        faces: D20_FACES,
        faceNumbers: D20_FACE_NUMBERS,
        isTriangular: true,
      };
  }
};

/**
 * Calculate dice scale based on number of dice
 */
export const getDiceScale = (totalDice: number): number => {
  if (totalDice <= 1) return 0.2;
  if (totalDice <= 2) return 0.17;
  if (totalDice <= 4) return 0.14;
  if (totalDice <= 6) return 0.12;
  if (totalDice <= 10) return 0.1;
  return 0.08;
};

/**
 * Get font scale based on dice type
 */
export const getFontScale = (diceType: DiceType): number => {
  switch (diceType) {
    case 'd4': return 0.35;
    case 'd6': return 0.28;
    case 'd8': return 0.26;
    case 'd10':
    case '%': return 0.20;
    case 'd12': return 0.18;
    default: return 0.22;
  }
};
