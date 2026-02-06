/**
 * Image Optimization Script
 * 
 * This script compresses all PNG images in the public/images folder
 * to significantly reduce file sizes while maintaining visual quality.
 * 
 * Run with: node scripts/optimize-images.mjs
 * 
 * Requirements: npm install sharp
 */

import sharp from 'sharp';
import { readdir, stat, mkdir } from 'fs/promises';
import { join, dirname, extname, basename } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = join(__dirname, '..', 'public');
const IMAGES_DIR = join(PUBLIC_DIR, 'images');

// Configuration
const CONFIG = {
  // Target quality (0-100)
  quality: 80,
  // Max width for card images
  maxWidth: 800,
  // Max height for card images  
  maxHeight: 1200,
  // Compression level (0-9, higher = smaller file but slower)
  compressionLevel: 9,
  // Whether to create WebP versions alongside PNG
  createWebP: true,
};

async function getAllPngFiles(dir) {
  const files = [];
  
  async function scan(currentDir) {
    const entries = await readdir(currentDir, { withFileTypes: true });
    
    for (const entry of entries) {
      const fullPath = join(currentDir, entry.name);
      
      if (entry.isDirectory()) {
        await scan(fullPath);
      } else if (entry.isFile() && extname(entry.name).toLowerCase() === '.png') {
        files.push(fullPath);
      }
    }
  }
  
  await scan(dir);
  return files;
}

async function optimizeImage(inputPath) {
  const stats = await stat(inputPath);
  const originalSize = stats.size;
  
  try {
    const image = sharp(inputPath);
    const metadata = await image.metadata();
    
    // Resize if too large
    let resizeOptions = {};
    if (metadata.width > CONFIG.maxWidth || metadata.height > CONFIG.maxHeight) {
      resizeOptions = {
        width: CONFIG.maxWidth,
        height: CONFIG.maxHeight,
        fit: 'inside',
        withoutEnlargement: true,
      };
    }
    
    // Optimize PNG
    const optimizedBuffer = await image
      .resize(resizeOptions)
      .png({
        quality: CONFIG.quality,
        compressionLevel: CONFIG.compressionLevel,
        palette: true, // Use palette-based compression for smaller files
      })
      .toBuffer();
    
    // Only save if smaller
    if (optimizedBuffer.length < originalSize) {
      await sharp(optimizedBuffer).toFile(inputPath);
      
      const savings = ((originalSize - optimizedBuffer.length) / originalSize * 100).toFixed(1);
      console.log(`✓ ${basename(inputPath)}: ${(originalSize / 1024 / 1024).toFixed(2)}MB → ${(optimizedBuffer.length / 1024 / 1024).toFixed(2)}MB (${savings}% saved)`);
      
      return { original: originalSize, optimized: optimizedBuffer.length };
    } else {
      console.log(`- ${basename(inputPath)}: Already optimized`);
      return { original: originalSize, optimized: originalSize };
    }
    
  } catch (error) {
    console.error(`✗ ${basename(inputPath)}: ${error.message}`);
    return { original: originalSize, optimized: originalSize };
  }
}

async function main() {
  console.log('🖼️  Image Optimization Script\n');
  console.log(`Settings: quality=${CONFIG.quality}, maxSize=${CONFIG.maxWidth}x${CONFIG.maxHeight}\n`);
  
  const files = await getAllPngFiles(IMAGES_DIR);
  console.log(`Found ${files.length} PNG files to process\n`);
  
  let totalOriginal = 0;
  let totalOptimized = 0;
  
  for (const file of files) {
    const result = await optimizeImage(file);
    totalOriginal += result.original;
    totalOptimized += result.optimized;
  }
  
  console.log('\n📊 Summary:');
  console.log(`   Original total: ${(totalOriginal / 1024 / 1024).toFixed(2)} MB`);
  console.log(`   Optimized total: ${(totalOptimized / 1024 / 1024).toFixed(2)} MB`);
  console.log(`   Total saved: ${((totalOriginal - totalOptimized) / 1024 / 1024).toFixed(2)} MB (${((totalOriginal - totalOptimized) / totalOriginal * 100).toFixed(1)}%)`);
}

main().catch(console.error);
