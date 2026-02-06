'use client';

import React from 'react';
import PhysicsDice from './PhysicsDice';
import type { PhysicsDiceProps } from '@/types/dice';

type D10Props = Omit<PhysicsDiceProps, 'diceType'>;

/**
 * D10 - Pentagonal Trapezohedron (10 kite-shaped faces)
 * Numbers 0-9 for standard d10
 */
const D10: React.FC<D10Props> = (props) => {
  return <PhysicsDice {...props} diceType="d10" />;
};

export default D10;
