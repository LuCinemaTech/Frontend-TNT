'use client';

import React from 'react';
import { useThree } from '@react-three/fiber';
import { 
  EffectComposer, 
  Bloom, 
  N8AO,
  ToneMapping,
} from '@react-three/postprocessing';
import { ToneMappingMode } from 'postprocessing';

interface LightingEffectsProps {
  enabled?: boolean;
  quality?: 'low' | 'medium' | 'high' | 'ultra';
  bloom?: boolean;
  bloomIntensity?: number;
  ao?: boolean;
  aoIntensity?: number;
}

/**
 * LightingEffects - Lumen-inspired lighting for Three.js
 * 
 * Uses screen-space techniques to approximate global illumination:
 * - N8AO: High-quality ambient occlusion (realistic contact shadows)
 * - Bloom: Light glow/bleed effect
 * - SMAA: Anti-aliasing
 * - Tone Mapping: HDR to LDR conversion
 * 
 * This creates soft, realistic lighting similar to Unreal's Lumen
 * without the massive performance cost of ray-traced GI.
 */
const LightingEffects: React.FC<LightingEffectsProps> = ({
  enabled = true,
  quality = 'medium',
  bloom = true,
  bloomIntensity = 0.5,
  ao = true,
  aoIntensity = 1.0,
}) => {
  if (!enabled) return null;

  // Quality presets for N8AO - optimized for performance
  const aoSettings = {
    low: {
      samples: 2,
      distanceFalloff: 1.0,
      intensity: aoIntensity * 1.5,
      aoRadius: 0.5,
      denoiseSamples: 2,
      denoiseRadius: 4,
    },
    medium: {
      samples: 4,
      distanceFalloff: 0.9,
      intensity: aoIntensity * 2,
      aoRadius: 0.8,
      denoiseSamples: 2,
      denoiseRadius: 6,
    },
    high: {
      samples: 6,
      distanceFalloff: 0.8,
      intensity: aoIntensity * 2.5,
      aoRadius: 1.0,
      denoiseSamples: 4,
      denoiseRadius: 8,
    },
    ultra: {
      samples: 8,
      distanceFalloff: 0.7,
      intensity: aoIntensity * 3,
      aoRadius: 1.5,
      denoiseSamples: 4,
      denoiseRadius: 10,
    },
  };

  const currentAoSettings = aoSettings[quality];

  // Render different combinations based on what's enabled
  if (ao && bloom) {
    return (
      <EffectComposer multisampling={0}>
        <N8AO
          halfRes
          color="black"
          aoRadius={currentAoSettings.aoRadius}
          intensity={currentAoSettings.intensity}
          distanceFalloff={currentAoSettings.distanceFalloff}
          aoSamples={currentAoSettings.samples}
          denoiseSamples={currentAoSettings.denoiseSamples}
          denoiseRadius={currentAoSettings.denoiseRadius}
          screenSpaceRadius
        />
        <Bloom
          intensity={bloomIntensity}
          luminanceThreshold={0.8}
          luminanceSmoothing={0.9}
          mipmapBlur
          levels={4}
        />
        <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
      </EffectComposer>
    );
  }

  if (ao && !bloom) {
    return (
      <EffectComposer multisampling={0}>
        <N8AO
          halfRes
          color="black"
          aoRadius={currentAoSettings.aoRadius}
          intensity={currentAoSettings.intensity}
          distanceFalloff={currentAoSettings.distanceFalloff}
          aoSamples={currentAoSettings.samples}
          denoiseSamples={currentAoSettings.denoiseSamples}
          denoiseRadius={currentAoSettings.denoiseRadius}
          screenSpaceRadius
        />
        <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
      </EffectComposer>
    );
  }

  if (!ao && bloom) {
    return (
      <EffectComposer multisampling={0}>
        <Bloom
          intensity={bloomIntensity}
          luminanceThreshold={0.8}
          luminanceSmoothing={0.9}
          mipmapBlur
          levels={4}
        />
        <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
      </EffectComposer>
    );
  }

  // Just tone mapping
  return (
    <EffectComposer multisampling={0}>
      <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
    </EffectComposer>
  );
};

export default LightingEffects;
