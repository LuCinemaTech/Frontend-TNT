'use client';

import React from 'react';
import { PerformanceStats } from './types';

interface StatsOverlayProps {
  stats: PerformanceStats;
}

const StatsOverlay: React.FC<StatsOverlayProps> = ({ stats }) => {
  const cpuLoad = Math.min(100, Math.max(0, Math.round((1 - stats.fps / 60) * 100)));
  const gpuLoad = Math.min(100, Math.max(0, Math.round((stats.drawCalls / 500) * 100)));
  
  return (
    <div style={{
      position: 'absolute',
      top: '10px',
      right: '10px',
      background: 'rgba(0, 0, 0, 0.75)',
      color: '#fff',
      padding: '10px 14px',
      borderRadius: '8px',
      fontFamily: 'monospace',
      fontSize: '11px',
      lineHeight: '1.6',
      zIndex: 1000,
      pointerEvents: 'none',
      minWidth: '180px',
      backdropFilter: 'blur(4px)',
      border: '1px solid rgba(255,255,255,0.1)'
    }}>
      <div style={{ marginBottom: '6px', fontWeight: 'bold', color: '#4ade80', fontSize: '12px' }}>
        ⚡ Performance
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
        <span>FPS:</span>
        <span style={{ color: stats.fps >= 50 ? '#4ade80' : stats.fps >= 30 ? '#facc15' : '#f87171' }}>
          {stats.fps}
        </span>
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
        <span>GPU Load:</span>
        <span style={{ color: gpuLoad <= 50 ? '#4ade80' : gpuLoad <= 80 ? '#facc15' : '#f87171' }}>
          ~{gpuLoad}%
        </span>
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
        <span>CPU Load:</span>
        <span style={{ color: cpuLoad <= 50 ? '#4ade80' : cpuLoad <= 80 ? '#facc15' : '#f87171' }}>
          ~{cpuLoad}%
        </span>
      </div>
      <div style={{ borderTop: '1px solid rgba(255,255,255,0.2)', marginTop: '6px', paddingTop: '6px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>Draw Calls:</span>
          <span>{stats.drawCalls}</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>Triangles:</span>
          <span>{(stats.triangles / 1000).toFixed(1)}k</span>
        </div>
      </div>
      <div style={{ borderTop: '1px solid rgba(255,255,255,0.2)', marginTop: '6px', paddingTop: '6px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>GPU Mem:</span>
          <span>{stats.gpuMemory} objs</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>JS Heap:</span>
          <span>{stats.jsHeapUsed}/{stats.jsHeapTotal} MB</span>
        </div>
      </div>
    </div>
  );
};

export default StatsOverlay;
