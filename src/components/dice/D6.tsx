'use client';

import React from 'react';
import PhysicsDice from './PhysicsDice';
import type { PhysicsDiceProps } from '@/types/dice';

type D6Props = Omit<PhysicsDiceProps, 'diceType'>;

/**
 * D6 - Cube (6 square faces)
 * Standard d6 number arrangement where opposite faces sum to 7
 */
const D6: React.FC<D6Props> = (props) => {
  return <PhysicsDice {...props} diceType="d6" />;
};

export default D6;
