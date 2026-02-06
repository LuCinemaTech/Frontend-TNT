'use client';

import { useState } from 'react';
import SpriteAnimator, { SpriteConfig } from './SpriteAnimator';

export type AnimationState = 'idle' | 'walk' | 'run' | 'hurt' | 'death';

interface PlayerCharacterProps {
  animation?: AnimationState;
  scale?: number;
  className?: string;
}

// Sprite sheet configuration for the unarmed character
// Based on the sprite sheet: 11 columns, 4 rows visible
// Each frame appears to be approximately 64x64 pixels (adjust as needed)
const SPRITE_CONFIGS: Record<AnimationState, Omit<SpriteConfig, 'scale'>> = {
  idle: {
    src: '/images/sprite/character/Unarmed_Idle_with_shadow.png',
    frameWidth: 64,
    frameHeight: 64,
    frameCount: 44, // 11 columns x 4 rows
    columns: 11,
    rows: 4,
    fps: 10,
    loop: true,
  },
  walk: {
    src: '/images/sprite/character/Unarmed_Walk_with_shadow.png',
    frameWidth: 64,
    frameHeight: 64,
    frameCount: 44,
    columns: 11,
    rows: 4,
    fps: 12,
    loop: true,
  },
  run: {
    src: '/images/sprite/character/Unarmed_Run_with_shadow.png',
    frameWidth: 64,
    frameHeight: 64,
    frameCount: 44,
    columns: 11,
    rows: 4,
    fps: 14,
    loop: true,
  },
  hurt: {
    src: '/images/sprite/character/Unarmed_Hurt_with_shadow.png',
    frameWidth: 64,
    frameHeight: 64,
    frameCount: 44,
    columns: 11,
    rows: 4,
    fps: 10,
    loop: false,
  },
  death: {
    src: '/images/sprite/character/Unarmed_Death_with_shadow.png',
    frameWidth: 64,
    frameHeight: 64,
    frameCount: 44,
    columns: 11,
    rows: 4,
    fps: 8,
    loop: false,
  },
};

export default function PlayerCharacter({
  animation = 'idle',
  scale = 2,
  className = '',
}: PlayerCharacterProps) {
  const [currentAnimation, setCurrentAnimation] = useState<AnimationState>(animation);

  const config: SpriteConfig = {
    ...SPRITE_CONFIGS[currentAnimation],
    scale,
  };

  const handleAnimationEnd = () => {
    // After hurt or death animation ends, you might want to handle state changes
    if (currentAnimation === 'hurt') {
      setCurrentAnimation('idle');
    }
  };

  return (
    <div className={`player-character ${className}`}>
      <SpriteAnimator
        config={config}
        isPlaying={true}
        onAnimationEnd={handleAnimationEnd}
      />
    </div>
  );
}
