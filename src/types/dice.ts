import * as THREE from 'three';
import type { RefObject } from 'react';

// Dice types available for selection
export const DICE_TYPES = ['d4', 'd6', 'd8', 'd10', 'd12', 'd20', '%'] as const;
export type DiceType = typeof DICE_TYPES[number];

// Anchor plane ref interface
export interface AnchorPlaneRef {
  getAnchorWorldPosition: (index: number) => THREE.Vector3;
}

// Dice configuration interface
export interface DiceConfig {
  vertices: THREE.Vector3[];
  faces: number[][];
  faceNumbers: number[];
  isTriangular: boolean;
}

// Props interfaces
export interface FaceNumberProps {
  vertices: THREE.Vector3[];
  faceIndices: number[];
  number: number;
  scale: number;
  diceType?: DiceType;
}

export interface GenericDiceMeshProps {
  vertices: THREE.Vector3[];
  faces: number[][];
  scale: number;
  diceType: DiceType;
}

export interface GenericEdgeGlowProps {
  vertices: THREE.Vector3[];
  faces: number[][];
  scale: number;
}

export interface PhysicsDiceProps {
  scale: number;
  isRolling: boolean;
  rollKey: number;
  onRollComplete?: (result: number) => void;
  index?: number;
  totalDice?: number;
  startPosition?: [number, number, number];
  diceType?: DiceType;
  anchorPlaneRef?: RefObject<AnchorPlaneRef | null>;
  // Reroll support
  canReroll?: boolean;
  onRerollClick?: (index: number) => void;
}

export interface DiceSelectorProps {
  selectedDice: Record<DiceType, number>;
  onDiceChange: (diceType: DiceType, count: number) => void;
}

export interface DiceRollerProps {
  isRolling?: boolean;
  result?: number | null;
  onRollComplete?: (result: number) => void;
  onAllDiceComplete?: (results: number[]) => void;
  // Reroll support
  rerollEnabled?: boolean;
  onPendingResults?: (results: number[]) => void;
  onRerollTriggered?: () => void;
  // External reroll trigger
  rerollDieIndex?: number | null;
  onRerollHandled?: () => void;
}

export interface ContainerProps {
  size: number;
}

// Dice instance for tracking multiple dice
export interface DiceInstance {
  id: string;
  type: DiceType;
  index: number;
}
