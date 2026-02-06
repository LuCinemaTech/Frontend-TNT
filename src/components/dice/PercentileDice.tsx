'use client';

import React from 'react';
import PhysicsDice from './PhysicsDice';
import type { PhysicsDiceProps } from '@/types/dice';

type PercentileDiceProps = Omit<PhysicsDiceProps, 'diceType'>;

/**
 * Percentile Dice (d10 with 00, 10, 20, ... 90)
 * Used with regular d10 for percentile rolls
 */
const PercentileDice: React.FC<PercentileDiceProps> = (props) => {
  return <PhysicsDice {...props} diceType="%" />;
};

export default PercentileDice;
