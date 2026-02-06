import type { NextConfig } from 'next'

const isDev = process.env.NODE_ENV === 'development'

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'qlwnvnanlfieqnwizsxg.supabase.co',
        pathname: '/storage/v1/object/public/**',
      },
    ],
    // Increase cache time for optimized images (31 days)
    minimumCacheTTL: 2678400,
    // Disable image optimization in development for faster builds
    // Images will still be served but without on-the-fly optimization
    unoptimized: isDev,
  },
  // Add caching headers for static assets
  async headers() {
    return [
      {
        // Cache all images for 1 year (immutable since they have hashed filenames)
        source: '/_next/image(.*)',
        headers: [
          {
            key: 'Cache-Control',
            // In development, use short cache or no-cache to allow image updates
            // In production, cache for 1 year with immutable
            value: isDev 
              ? 'public, max-age=0, must-revalidate'
              : 'public, max-age=31536000, immutable',
          },
        ],
      },
      {
        // Cache static images in public folder
        source: '/images/(.*)',
        headers: [
          {
            key: 'Cache-Control',
            // In development, use short cache or no-cache to allow image updates
            // In production, cache for 1 year with immutable
            value: isDev 
              ? 'public, max-age=0, must-revalidate'
              : 'public, max-age=31536000, immutable',
          },
        ],
      },
    ]
  },
}

export default nextConfig
