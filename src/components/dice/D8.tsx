'use client';

import React from 'react';
import PhysicsDice from './PhysicsDice';
import type { PhysicsDiceProps } from '@/types/dice';

type D8Props = Omit<PhysicsDiceProps, 'diceType'>;

/**
 * D8 - Octahedron (8 triangular faces)
 * Standard d8 number arrangement where opposite faces sum to 9
 */
const D8: React.FC<D8Props> = (props) => {
  return <PhysicsDice {...props} diceType="d8" />;
};

export default D8;
