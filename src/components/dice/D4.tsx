'use client';

import React from 'react';
import PhysicsDice from './PhysicsDice';
import type { PhysicsDiceProps } from '@/types/dice';

type D4Props = Omit<PhysicsDiceProps, 'diceType'>;

/**
 * D4 - Tetrahedron (4 triangular faces)
 * Numbers 1-4
 */
const D4: React.FC<D4Props> = (props) => {
  return <PhysicsDice {...props} diceType="d4" />;
};

export default D4;
