'use client';

import React, { useRef } from 'react';
import { useThree, useFrame } from '@react-three/fiber';
import { PerformanceStats } from './types';

interface PerformanceMonitorProps {
  onStats: (stats: PerformanceStats) => void;
}

const PerformanceMonitor: React.FC<PerformanceMonitorProps> = ({ onStats }) => {
  const { gl } = useThree();
  const frameCount = useRef(0);
  const lastTime = useRef(performance.now());
  const statsRef = useRef<PerformanceStats>({
    fps: 0,
    drawCalls: 0,
    triangles: 0,
    jsHeapUsed: 0,
    jsHeapTotal: 0,
    gpuMemory: 0
  });

  useFrame(() => {
    frameCount.current++;
    const now = performance.now();
    const delta = now - lastTime.current;

    // Update stats every 500ms
    if (delta >= 500) {
      const fps = Math.round((frameCount.current / delta) * 1000);
      frameCount.current = 0;
      lastTime.current = now;

      // Get renderer info
      const info = gl.info;
      const drawCalls = info.render.calls;
      const triangles = info.render.triangles;

      // Get JS heap memory (Chrome only)
      let jsHeapUsed = 0;
      let jsHeapTotal = 0;
      if ((performance as unknown as { memory?: { usedJSHeapSize: number; totalJSHeapSize: number } }).memory) {
        const mem = (performance as unknown as { memory: { usedJSHeapSize: number; totalJSHeapSize: number } }).memory;
        jsHeapUsed = Math.round(mem.usedJSHeapSize / (1024 * 1024));
        jsHeapTotal = Math.round(mem.totalJSHeapSize / (1024 * 1024));
      }

      // Estimate GPU memory from textures and geometries
      let gpuMemory = 0;
      if (info.memory) {
        gpuMemory = (info.memory.textures || 0) + (info.memory.geometries || 0);
      }

      statsRef.current = {
        fps,
        drawCalls,
        triangles,
        jsHeapUsed,
        jsHeapTotal,
        gpuMemory
      };

      onStats(statsRef.current);
    }
  });

  return null;
};

export default PerformanceMonitor;
