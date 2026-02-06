'use client';

import { useEffect, useState, useRef } from 'react';

export interface SpriteConfig {
  src: string;
  frameWidth: number;
  frameHeight: number;
  frameCount: number;
  columns: number;
  rows: number;
  fps?: number;
  scale?: number;
  loop?: boolean;
  startRow?: number;
  endRow?: number;
}

interface SpriteAnimatorProps {
  config: SpriteConfig;
  isPlaying?: boolean;
  onAnimationEnd?: () => void;
  className?: string;
}

export default function SpriteAnimator({
  config,
  isPlaying = true,
  onAnimationEnd,
  className = '',
}: SpriteAnimatorProps) {
  const [currentFrame, setCurrentFrame] = useState(0);
  const animationRef = useRef<number | null>(null);
  const lastFrameTimeRef = useRef<number>(0);

  const {
    src,
    frameWidth,
    frameHeight,
    frameCount,
    columns,
    fps = 12,
    scale = 1,
    loop = true,
    startRow = 0,
  } = config;

  const frameDuration = 1000 / fps;

  useEffect(() => {
    if (!isPlaying) {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
      return;
    }

    const animate = (timestamp: number) => {
      if (!lastFrameTimeRef.current) {
        lastFrameTimeRef.current = timestamp;
      }

      const elapsed = timestamp - lastFrameTimeRef.current;

      if (elapsed >= frameDuration) {
        setCurrentFrame((prevFrame) => {
          const nextFrame = prevFrame + 1;
          
          if (nextFrame >= frameCount) {
            if (loop) {
              return 0;
            } else {
              onAnimationEnd?.();
              return prevFrame;
            }
          }
          
          return nextFrame;
        });
        lastFrameTimeRef.current = timestamp;
      }

      animationRef.current = requestAnimationFrame(animate);
    };

    animationRef.current = requestAnimationFrame(animate);

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [isPlaying, frameCount, frameDuration, loop, onAnimationEnd]);

  // Calculate the background position based on current frame
  const col = currentFrame % columns;
  const row = startRow + Math.floor(currentFrame / columns);
  
  const backgroundX = -col * frameWidth;
  const backgroundY = -row * frameHeight;

  return (
    <div
      className={`sprite-animator ${className}`}
      style={{
        width: frameWidth * scale,
        height: frameHeight * scale,
        backgroundImage: `url(${src})`,
        backgroundPosition: `${backgroundX * scale}px ${backgroundY * scale}px`,
        backgroundSize: `${columns * frameWidth * scale}px auto`,
        backgroundRepeat: 'no-repeat',
        imageRendering: 'pixelated',
      }}
    />
  );
}
