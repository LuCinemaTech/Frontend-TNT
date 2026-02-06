'use client';

import { useCallback, useEffect } from 'react';
import {
  preloadImage as globalPreloadImage,
  preloadImages as globalPreloadImages,
  isImageCached,
  isImageLoading,
} from '@/lib/imageCache';

/**
 * Hook for preloading images using the global persistent cache.
 * Images are cached across component re-mounts and page navigation.
 */
export function useImagePreloader() {
  const preloadImage = useCallback((src: string): Promise<void> => {
    return globalPreloadImage(src);
  }, []);

  const preloadImages = useCallback((srcs: string[]): Promise<void[]> => {
    return globalPreloadImages(srcs);
  }, []);

  const isPreloaded = useCallback((src: string): boolean => {
    return isImageCached(src);
  }, []);

  const isLoading = useCallback((src: string): boolean => {
    return isImageLoading(src);
  }, []);

  return { preloadImage, preloadImages, isPreloaded, isLoading };
}

/**
 * Hook that automatically preloads images for adjacent carousel items.
 * Call this in your carousel component to preload nearby images.
 * 
 * @param getImageUrls - Function that returns an array of image URLs for a given index
 * @param activeIndex - Current active carousel index
 * @param totalItems - Total number of items in the carousel
 * @param preloadRadius - Number of items to preload on each side (default: 2)
 */
export function useCarouselImagePreloader(
  getImageUrls: (index: number) => string[],
  activeIndex: number,
  totalItems: number,
  preloadRadius: number = 2
) {
  const { preloadImages } = useImagePreloader();

  useEffect(() => {
    if (totalItems === 0) return;

    // Collect all image URLs to preload
    const urlsToPreload: string[] = [];

    // Preload images for items within the radius
    for (let offset = -preloadRadius; offset <= preloadRadius; offset++) {
      const index = ((activeIndex + offset) % totalItems + totalItems) % totalItems;
      const urls = getImageUrls(index);
      urlsToPreload.push(...urls);
    }

    // Preload in the background (don't await)
    if (urlsToPreload.length > 0) {
      preloadImages(urlsToPreload);
    }
  }, [activeIndex, totalItems, preloadRadius, getImageUrls, preloadImages]);
}

export default useImagePreloader;
