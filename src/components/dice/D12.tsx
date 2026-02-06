'use client';

import React from 'react';
import PhysicsDice from './PhysicsDice';
import type { PhysicsDiceProps } from '@/types/dice';

type D12Props = Omit<PhysicsDiceProps, 'diceType'>;

/**
 * D12 - Dodecahedron (12 pentagonal faces)
 * Standard d12 number arrangement where opposite faces sum to 13
 */
const D12: React.FC<D12Props> = (props) => {
  return <PhysicsDice {...props} diceType="d12" />;
};

export default D12;
