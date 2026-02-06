'use client';

import React from 'react';
import Image from 'next/image';

interface ImageWithFadeProps {
  src: string | null;
  alt?: string;
  style?: React.CSSProperties;
  className?: string;
  draggable?: boolean;
  onError?: (e?: React.SyntheticEvent<HTMLImageElement>) => void;
  fadeDuration?: number;
  placeholderColor?: string;
  optimized?: boolean;
  priority?: boolean;
  quality?: number;
  sizes?: string;
}

/**
 * Simple image component - always visible, no fade delay.
 * Browser handles caching automatically.
 */
export default function ImageWithFade({
  src,
  alt = '',
  style,
  className,
  draggable = false,
  onError,
  placeholderColor = 'transparent',
  optimized = false,
  priority = false,
  quality = 75,
  sizes = '(max-width: 768px) 350px, (max-width: 1200px) 450px, 600px',
}: ImageWithFadeProps) {
  if (!src) return null;

  // Extract objectFit and objectPosition from style
  const objectFit = (style?.objectFit as 'cover' | 'contain' | 'fill' | 'none') || 'cover';
  const objectPosition = (style?.objectPosition as string) || 'center 20%';
  const { objectFit: _, objectPosition: __, ...filteredStyle } = style || {};

  const baseStyle: React.CSSProperties = {
    ...filteredStyle,
    backgroundColor: placeholderColor,
  };

  if (optimized) {
    return (
      <Image
        src={src}
        alt={alt}
        draggable={draggable}
        className={className}
        onError={() => onError?.()}
        priority={priority}
        loading={priority ? "eager" : "lazy"}
        quality={quality}
        sizes={sizes}
        fill
        style={{
          objectFit,
          objectPosition,
          ...baseStyle,
        }}
      />
    );
  }

  // Regular img tag - browser handles caching
  // Use lazy loading to avoid loading all images at once
  return (
    <img
      src={src}
      alt={alt}
      draggable={draggable}
      className={className}
      loading={priority ? "eager" : "lazy"}
      onError={(e) => onError?.(e)}
      style={{
        width: '100%',
        height: '100%',
        objectFit,
        objectPosition,
        ...baseStyle,
      }}
    />
  );
}
