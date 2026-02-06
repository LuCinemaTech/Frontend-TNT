'use client';

import React from 'react';
import PhysicsDice from './PhysicsDice';
import type { PhysicsDiceProps } from '@/types/dice';

type D20Props = Omit<PhysicsDiceProps, 'diceType'>;

/**
 * D20 - Icosahedron (20 triangular faces)
 * Standard d20 number arrangement where opposite faces sum to 21
 */
const D20: React.FC<D20Props> = (props) => {
  return <PhysicsDice {...props} diceType="d20" />;
};

export default D20;
