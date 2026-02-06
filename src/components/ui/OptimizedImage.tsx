'use client';

import React, { useState, useEffect, useRef, CSSProperties } from 'react';
import Image from 'next/image';

interface OptimizedImageProps {
  src: string | null;
  alt?: string;
  style?: CSSProperties;
  className?: string;
  draggable?: boolean;
  onError?: () => void;
  fadeDuration?: number;
  placeholderColor?: string;
  priority?: boolean;
  quality?: number;
  fill?: boolean;
  width?: number;
  height?: number;
  sizes?: string;
  objectFit?: 'contain' | 'cover' | 'fill' | 'none' | 'scale-down';
  objectPosition?: string;
}

/**
 * Optimized Image component using Next.js Image for automatic:
 * - WebP/AVIF conversion (typically 30-50% smaller)
 * - Responsive image sizing
 * - Lazy loading with blur placeholder
 * - Automatic caching
 * 
 * Fades in smoothly when loaded.
 */
export default function OptimizedImage({
  src,
  alt = '',
  style,
  className,
  draggable = false,
  onError,
  fadeDuration = 300,
  placeholderColor = 'transparent',
  priority = false,
  quality = 75,
  fill = true,
  width,
  height,
  sizes = '(max-width: 768px) 350px, (max-width: 1200px) 400px, 600px',
  objectFit = 'cover',
  objectPosition = 'center 20%',
}: OptimizedImageProps) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);
  const previousSrcRef = useRef<string | null>(null);

  // Reset loading state when src changes
  useEffect(() => {
    if (src !== previousSrcRef.current) {
      setIsLoaded(false);
      setHasError(false);
      previousSrcRef.current = src;
    }
  }, [src]);

  const handleLoad = () => {
    setIsLoaded(true);
  };

  const handleError = () => {
    setHasError(true);
    onError?.();
  };

  if (!src || hasError) {
    return null;
  }

  // Combined styles for the image
  const imageStyle: CSSProperties = {
    objectFit,
    objectPosition,
    opacity: isLoaded ? 1 : 0,
    transition: `opacity ${fadeDuration}ms ease-in-out`,
    backgroundColor: placeholderColor,
    ...style,
  };

  return (
    <Image
      src={src}
      alt={alt}
      draggable={draggable}
      className={className}
      onLoad={handleLoad}
      onError={handleError}
      priority={priority}
      quality={quality}
      sizes={sizes}
      unoptimized={false}
      fill={fill}
      width={!fill ? width : undefined}
      height={!fill ? height : undefined}
      style={imageStyle}
    />
  );
}

/**
 * Props for ImageWithFade that can work with both optimized and regular images
 */
export interface ImageWithFadeOptimizedProps {
  src: string | null;
  alt?: string;
  style?: CSSProperties;
  className?: string;
  draggable?: boolean;
  onError?: (e?: React.SyntheticEvent<HTMLImageElement>) => void;
  fadeDuration?: number;
  placeholderColor?: string;
  priority?: boolean;
  useOptimized?: boolean;
  quality?: number;
  sizes?: string;
}

/**
 * Wrapper that selects between optimized (Next.js Image) and regular img tag.
 * Use this when you need flexibility to switch between optimized and unoptimized.
 */
export function ImageWithFadeOptimized({
  src,
  alt = '',
  style,
  className,
  draggable = false,
  onError,
  fadeDuration = 300,
  placeholderColor = 'transparent',
  priority = false,
  useOptimized = true,
  quality = 75,
  sizes,
}: ImageWithFadeOptimizedProps) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);
  const previousSrcRef = useRef<string | null>(null);

  useEffect(() => {
    if (src !== previousSrcRef.current) {
      setIsLoaded(false);
      setHasError(false);
      previousSrcRef.current = src;
    }
  }, [src]);

  useEffect(() => {
    if (!useOptimized && imgRef.current?.complete && imgRef.current?.naturalHeight > 0) {
      setIsLoaded(true);
    }
  }, [src, useOptimized]);

  const handleLoad = () => {
    setIsLoaded(true);
  };

  const handleError = (e?: React.SyntheticEvent<HTMLImageElement>) => {
    setHasError(true);
    onError?.(e);
  };

  if (!src || hasError) {
    return null;
  }

  const baseStyle: CSSProperties = {
    ...style,
    opacity: isLoaded ? 1 : 0,
    transition: `opacity ${fadeDuration}ms ease-in-out`,
    backgroundColor: placeholderColor,
  };

  if (useOptimized) {
    return (
      <Image
        src={src}
        alt={alt}
        draggable={draggable}
        className={className}
        onLoad={handleLoad}
        onError={handleError}
        priority={priority}
        quality={quality}
        sizes={sizes || '(max-width: 768px) 350px, (max-width: 1200px) 400px, 600px'}
        fill
        style={{
          objectFit: style?.objectFit as 'cover' | 'contain' || 'cover',
          objectPosition: style?.objectPosition as string || 'center 20%',
          ...baseStyle,
        }}
      />
    );
  }

  return (
    <img
      ref={imgRef}
      src={src}
      alt={alt}
      draggable={draggable}
      className={className}
      onLoad={handleLoad}
      onError={(e) => handleError(e)}
      style={baseStyle}
    />
  );
}
