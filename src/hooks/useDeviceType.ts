'use client';

import { useState, useEffect } from 'react';

export type DeviceType = 'mobile' | 'tablet' | 'desktop';

interface DeviceInfo {
  deviceType: DeviceType;
  isMobile: boolean;
  isTablet: boolean;
  isDesktop: boolean;
  width: number;
  hasMounted: boolean;
}

// Breakpoints (in pixels)
const BREAKPOINTS = {
  mobile: 768,    // 0 - 767px
  tablet: 1024,   // 768 - 1023px
  desktop: 1024   // 1024px+
} as const;

// Default device info for SSR and initial client render (prevents hydration mismatch)
const DEFAULT_DEVICE_INFO: DeviceInfo = {
  deviceType: 'desktop',
  isMobile: false,
  isTablet: false,
  isDesktop: true,
  width: 1920,
  hasMounted: false
};

/**
 * Hook to detect device type based on screen width.
 * Returns device type and boolean flags for easy conditional rendering.
 * 
 * IMPORTANT: Always returns desktop on initial render to prevent hydration mismatch.
 * Use `hasMounted` to conditionally render device-specific UI after hydration.
 */
export function useDeviceType(): DeviceInfo {
  // Always start with default (desktop) to match SSR - prevents hydration mismatch
  const [deviceInfo, setDeviceInfo] = useState<DeviceInfo>(DEFAULT_DEVICE_INFO);

  useEffect(() => {
    // After mount, update with actual device info
    const handleResize = () => {
      setDeviceInfo({
        ...getDeviceInfo(window.innerWidth),
        hasMounted: true
      });
    };

    // Set initial value on mount
    handleResize();

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return deviceInfo;
}

/**
 * Calculate device info from width
 */
function getDeviceInfo(width: number): DeviceInfo {
  if (width < BREAKPOINTS.mobile) {
    return {
      deviceType: 'mobile',
      isMobile: true,
      isTablet: false,
      isDesktop: false,
      width,
      hasMounted: false
    };
  }
  
  if (width < BREAKPOINTS.tablet) {
    return {
      deviceType: 'tablet',
      isMobile: false,
      isTablet: true,
      isDesktop: false,
      width,
      hasMounted: false
    };
  }
  
  return {
    deviceType: 'desktop',
    isMobile: false,
    isTablet: false,
    isDesktop: true,
    width,
    hasMounted: false
  };
}

/**
 * Simple hook that just returns if device is mobile
 */
export function useIsMobile(): boolean {
  const { isMobile } = useDeviceType();
  return isMobile;
}

export default useDeviceType;
