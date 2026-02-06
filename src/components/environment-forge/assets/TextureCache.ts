import * as THREE from 'three';

/**
 * Global texture cache to prevent loading the same texture multiple times
 * This significantly improves performance by reusing texture instances
 */
class TextureCache {
  private static instance: TextureCache;
  private cache: Map<string, THREE.Texture>;
  private loader: THREE.TextureLoader;

  private constructor() {
    this.cache = new Map();
    this.loader = new THREE.TextureLoader();
  }

  static getInstance(): TextureCache {
    if (!TextureCache.instance) {
      TextureCache.instance = new TextureCache();
    }
    return TextureCache.instance;
  }

  loadTexture(url: string, forceReload: boolean = false): THREE.Texture {
    // If force reload, dispose and delete cached texture
    if (forceReload && this.cache.has(url)) {
      const oldTexture = this.cache.get(url)!;
      oldTexture.dispose();
      this.cache.delete(url);
    }
    
    // Check if texture is already cached
    if (this.cache.has(url)) {
      return this.cache.get(url)!;
    }

    // Always use cache busting to prevent browser caching stale images
    const cacheBustUrl = `${url}?v=${Date.now()}`;
    const texture = this.loader.load(cacheBustUrl);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    
    // Cache it with original URL as key
    this.cache.set(url, texture);
    
    return texture;
  }
  
  clearCache() {
    this.cache.forEach(texture => texture.dispose());
    this.cache.clear();
  }

  dispose(url?: string) {
    if (url) {
      const texture = this.cache.get(url);
      if (texture) {
        texture.dispose();
        this.cache.delete(url);
      }
    } else {
      // Dispose all textures
      this.cache.forEach(texture => texture.dispose());
      this.cache.clear();
    }
  }

  getCacheSize(): number {
    return this.cache.size;
  }
}

export default TextureCache;
