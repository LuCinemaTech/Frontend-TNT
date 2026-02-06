"use client";

import React from 'react';

export default function DevImageReloader() {
  // Only render in development to avoid affecting production
  // Next exposes NODE_ENV at runtime during the build; check window as well
  const isDev = typeof process !== 'undefined' && (process.env as any).NODE_ENV === 'development';
  if (!isDev) return null;

  const handleReload = () => {
    try {
      // Bump runtime image version
      const newVer = String(Date.now());
      (window as any).__imageVersion = newVer;
      // Clear any preload caches
      if ((window as any).__preloadedImages) (window as any).__preloadedImages.clear();
      if ((window as any).__failedImages) (window as any).__failedImages.clear();

      // Actively refresh all images under /images/ by fetching with cache:'reload'
      try {
        const imgs = Array.from(document.querySelectorAll<HTMLImageElement>('img[src*="/images/"]'));
        imgs.forEach(async (img) => {
          try {
            const url = new URL(img.src, window.location.origin);
            url.searchParams.set('v', newVer);
            // Try to re-fetch from network bypassing normal cache
            await fetch(url.toString(), { cache: 'reload', credentials: 'same-origin' });
            // Update DOM src to new versioned URL so ImageWithFade and CardStyle pick it up
            img.src = url.toString();
          } catch (e) {
            // ignore individual failures
          }
        });

        // Also refresh elements using CSS background-image
        const bgEls = Array.from(document.querySelectorAll<HTMLElement>('[style*="/images/"]'));
        bgEls.forEach(async (el) => {
          try {
            const bg = el.style.backgroundImage || '';
            const match = bg.match(/url\(([^)]+)\)/);
            if (!match) return;
            // Strip quotes
            let bgUrl = match[1].replace(/(^\s*['"]|['"]\s*$)/g, '');
            const url = new URL(bgUrl, window.location.origin);
            url.searchParams.set('v', newVer);
            await fetch(url.toString(), { cache: 'reload', credentials: 'same-origin' });
            el.style.backgroundImage = `url('${url.toString()}')`;
          } catch (e) {
            // ignore
          }
        });
      } catch (e) {
        // ignore global failure
      }

      // Dispatch event for components to respond
      window.dispatchEvent(new Event('images:reload'));
      console.info('[DevImageReloader] bumped __imageVersion to', (window as any).__imageVersion);
    } catch (e) {
      console.error('DevImageReloader failed', e);
    }
  };

  return (
    <div style={{ position: 'fixed', right: 12, bottom: 12, zIndex: 999999 }}>
      <button
        onClick={handleReload}
        title="Force reload card images (dev only)"
        style={{
          padding: '8px 12px',
          borderRadius: 8,
          backgroundColor: '#ef4444',
          color: '#fff',
          border: 'none',
          boxShadow: '0 6px 18px rgba(0,0,0,0.6)',
          cursor: 'pointer',
        }}
      >
        Reload Card Images
      </button>
    </div>
  );
}
