'use client';

import { useState } from 'react';
import { PlayerCharacter, AnimationState } from '@/components/game';

export default function SpriteTestPage() {
  const [currentAnimation, setCurrentAnimation] = useState<AnimationState>('idle');
  const [scale, setScale] = useState(3);

  const animations: AnimationState[] = ['idle', 'walk', 'run', 'hurt', 'death'];

  return (
    <div className="min-h-screen bg-gray-900 flex flex-col items-center justify-center p-8">
      <h1 className="text-3xl font-bold text-white mb-8">Sprite Animation Test</h1>
      
      {/* Animation Display */}
      <div className="bg-gray-800 rounded-lg p-8 mb-8 flex items-center justify-center">
        <PlayerCharacter animation={currentAnimation} scale={scale} />
      </div>

      {/* Animation Controls */}
      <div className="flex flex-wrap gap-4 mb-8">
        {animations.map((anim) => (
          <button
            key={anim}
            onClick={() => setCurrentAnimation(anim)}
            className={`px-6 py-3 rounded-lg font-semibold transition-all ${
              currentAnimation === anim
                ? 'bg-purple-600 text-white'
                : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
            }`}
          >
            {anim.charAt(0).toUpperCase() + anim.slice(1)}
          </button>
        ))}
      </div>

      {/* Scale Control */}
      <div className="flex items-center gap-4 text-white">
        <label htmlFor="scale">Scale: {scale}x</label>
        <input
          id="scale"
          type="range"
          min="1"
          max="6"
          value={scale}
          onChange={(e) => setScale(Number(e.target.value))}
          className="w-48"
        />
      </div>

      {/* Instructions */}
      <div className="mt-8 text-gray-400 text-center max-w-md">
        <p className="mb-2">
          <strong>Note:</strong> If the animation looks wrong, you may need to adjust 
          the frame dimensions in <code className="bg-gray-800 px-2 py-1 rounded">PlayerCharacter.tsx</code>
        </p>
        <p>
          Current settings: 64x64 pixels per frame, 11 columns, 4 rows
        </p>
      </div>
    </div>
  );
}
