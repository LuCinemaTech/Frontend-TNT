import * as THREE from 'three';

/**
 * Singleton class for caching and reusing materials to reduce memory usage and draw calls
 */
class MaterialCache {
  private static instance: MaterialCache;
  private materials: Map<string, THREE.Material> = new Map();

  private constructor() {}

  public static getInstance(): MaterialCache {
    if (!MaterialCache.instance) {
      MaterialCache.instance = new MaterialCache();
    }
    return MaterialCache.instance;
  }

  /**
   * Get or create a MeshStandardMaterial with the given parameters
   */
  public getMaterial(params: {
    color?: string | number;
    map?: THREE.Texture | null;
    roughness?: number;
    metalness?: number;
    transparent?: boolean;
    opacity?: number;
  }): THREE.MeshStandardMaterial {
    // Create a cache key based on material properties
    const key = this.getMaterialKey(params);

    if (!this.materials.has(key)) {
      const material = new THREE.MeshStandardMaterial({
        color: params.color,
        map: params.map || undefined,
        roughness: params.roughness ?? 0.8,
        metalness: params.metalness ?? 0,
        transparent: params.transparent ?? false,
        opacity: params.opacity ?? 1,
      });
      this.materials.set(key, material);
    }

    return this.materials.get(key) as THREE.MeshStandardMaterial;
  }

  /**
   * Get or create a MeshBasicMaterial with the given parameters
   */
  public getBasicMaterial(params: {
    color?: string | number;
    transparent?: boolean;
    opacity?: number;
  }): THREE.MeshBasicMaterial {
    const key = `basic-${params.color}-${params.transparent ?? false}-${params.opacity ?? 1}`;

    if (!this.materials.has(key)) {
      const material = new THREE.MeshBasicMaterial({
        color: params.color,
        transparent: params.transparent ?? false,
        opacity: params.opacity ?? 1,
      });
      this.materials.set(key, material);
    }

    return this.materials.get(key) as THREE.MeshBasicMaterial;
  }

  private getMaterialKey(params: {
    color?: string | number;
    map?: THREE.Texture | null;
    roughness?: number;
    metalness?: number;
    transparent?: boolean;
    opacity?: number;
  }): string {
    const colorKey = params.color ?? 'none';
    const mapKey = params.map ? params.map.uuid : 'none';
    const roughness = params.roughness ?? 0.8;
    const metalness = params.metalness ?? 0;
    const transparent = params.transparent ?? false;
    const opacity = params.opacity ?? 1;
    
    return `${colorKey}-${mapKey}-${roughness}-${metalness}-${transparent}-${opacity}`;
  }

  /**
   * Clear all cached materials and dispose of them
   */
  public clearCache(): void {
    this.materials.forEach(material => {
      material.dispose();
    });
    this.materials.clear();
  }

  /**
   * Dispose of a specific material by its key
   */
  public disposeMaterial(key: string): void {
    const material = this.materials.get(key);
    if (material) {
      material.dispose();
      this.materials.delete(key);
    }
  }

  /**
   * Get the number of cached materials
   */
  public getCacheSize(): number {
    return this.materials.size;
  }
}

export default MaterialCache;
