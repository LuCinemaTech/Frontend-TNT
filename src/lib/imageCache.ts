/**
 * Global Image Cache Service
 * 
 * Integrates with the existing window.__preloadedImages and window.__failedImages
 * globals used throughout the codebase (CardStyle.tsx, AbilitiesPanel.tsx, etc.).
 * 
 * Also provides sessionStorage persistence so the cache survives page refreshes.
 */

// Declare the global types used across the codebase
declare global {
  interface Window {
    __preloadedImages?: Set<string>;
    __failedImages?: Set<string>;
  }
}

const CACHE_KEY = 'preloaded-images-cache';
const FAILED_CACHE_KEY = 'failed-images-cache';

let cacheInitialized = false;

// Initialize the global caches - restores from sessionStorage on page load
function initializeCache(): void {
  if (cacheInitialized || typeof window === 'undefined') return;
  
  // Initialize the global Sets if they don't exist
  window.__preloadedImages = window.__preloadedImages || new Set();
  window.__failedImages = window.__failedImages || new Set();
  
  // Restore from sessionStorage
  try {
    const storedPreloaded = sessionStorage.getItem(CACHE_KEY);
    if (storedPreloaded) {
      const urls = JSON.parse(storedPreloaded) as string[];
      urls.forEach(url => window.__preloadedImages!.add(url));
    }
    
    const storedFailed = sessionStorage.getItem(FAILED_CACHE_KEY);
    if (storedFailed) {
      const urls = JSON.parse(storedFailed) as string[];
      urls.forEach(url => window.__failedImages!.add(url));
    }
  } catch {
    // Ignore storage errors
  }
  
  cacheInitialized = true;
}

// Get the preloaded images cache
function getPreloadedCache(): Set<string> {
  if (typeof window === 'undefined') return new Set();
  initializeCache();
  return window.__preloadedImages!;
}

// Get the failed images cache
function getFailedCache(): Set<string> {
  if (typeof window === 'undefined') return new Set();
  initializeCache();
  return window.__failedImages!;
}

// Save caches to sessionStorage
function saveCacheToStorage(): void {
  if (typeof window === 'undefined') return;
  
  try {
    // Limit storage to prevent exceeding quota (keep last 500 images)
    if (window.__preloadedImages) {
      const arr = Array.from(window.__preloadedImages);
      const toStore = arr.length > 500 ? arr.slice(-500) : arr;
      sessionStorage.setItem(CACHE_KEY, JSON.stringify(toStore));
    }
    
    if (window.__failedImages) {
      const arr = Array.from(window.__failedImages);
      const toStore = arr.length > 200 ? arr.slice(-200) : arr;
      sessionStorage.setItem(FAILED_CACHE_KEY, JSON.stringify(toStore));
    }
  } catch {
    // Ignore storage errors (quota exceeded, etc.)
  }
}

const loadingImages = new Set<string>();
const imageElements = new Map<string, HTMLImageElement>();

/**
 * Check if an image URL has already been cached (loaded successfully)
 */
export function isImageCached(src: string): boolean {
  return getPreloadedCache().has(src);
}

/**
 * Check if an image failed to load (404, etc.)
 */
export function isImageFailed(src: string): boolean {
  return getFailedCache().has(src);
}

/**
 * Check if an image is currently being loaded
 */
export function isImageLoading(src: string): boolean {
  return loadingImages.has(src);
}

/**
 * Preload a single image and add it to the global cache
 * Returns a promise that resolves when the image is loaded
 */
export function preloadImage(src: string): Promise<void> {
  if (typeof window === 'undefined') return Promise.resolve();
  
  initializeCache();
  
  // Skip if already cached, failed, or currently loading
  if (!src || window.__preloadedImages!.has(src) || window.__failedImages!.has(src) || loadingImages.has(src)) {
    return Promise.resolve();
  }

  loadingImages.add(src);

  return new Promise((resolve) => {
    const img = new Image();
    
    img.onload = () => {
      window.__preloadedImages!.add(src);
      imageElements.set(src, img);
      loadingImages.delete(src);
      saveCacheToStorage();
      resolve();
    };
    
    img.onerror = () => {
      // Track as failed so we don't retry
      window.__failedImages!.add(src);
      loadingImages.delete(src);
      saveCacheToStorage();
      resolve();
    };
    
    // Start loading
    img.src = src;
  });
}

/**
 * Preload multiple images in parallel
 * Returns a promise that resolves when all images are loaded
 */
export function preloadImages(srcs: string[]): Promise<void[]> {
  const uniqueSrcs = [...new Set(srcs.filter(Boolean))];
  return Promise.all(uniqueSrcs.map(preloadImage));
}

/**
 * Get the cached image element if available
 */
export function getCachedImage(src: string): HTMLImageElement | undefined {
  return imageElements.get(src);
}

/**
 * Get statistics about the image cache
 */
export function getImageCacheStats(): { cached: number; failed: number; loading: number } {
  return {
    cached: getPreloadedCache().size,
    failed: getFailedCache().size,
    loading: loadingImages.size,
  };
}

/**
 * Clear the entire image cache (useful for development/testing)
 */
export function clearImageCache(): void {
  if (typeof window !== 'undefined') {
    if (window.__preloadedImages) window.__preloadedImages.clear();
    if (window.__failedImages) window.__failedImages.clear();
  }
  loadingImages.clear();
  imageElements.clear();
  cacheInitialized = false;
  if (typeof window !== 'undefined') {
    try {
      sessionStorage.removeItem(CACHE_KEY);
      sessionStorage.removeItem(FAILED_CACHE_KEY);
    } catch {
      // Ignore
    }
  }
}

/**
 * Preload images with priority - loads high priority images first
 * @param highPriority - Images to load immediately
 * @param lowPriority - Images to load after high priority completes
 */
export async function preloadImagesWithPriority(
  highPriority: string[],
  lowPriority: string[]
): Promise<void> {
  // Load high priority images first
  await preloadImages(highPriority);
  // Then load low priority images in the background
  preloadImages(lowPriority);
}
