'use client';

import { useState } from 'react';
import Link from 'next/link';
import Sidebar from '@/components/layout/Sidebar';

interface MenuItem {
  label: string;
  href?: string;
  onClick?: () => void;
}

export default function DungeonCrawlPage() {
  const [hoveredItem, setHoveredItem] = useState<string | null>(null);

  const menuItems: MenuItem[] = [
    { label: 'New Game', href: '/mode/dungeon-crawl/new' },
    { label: 'Load Game', href: '/mode/dungeon-crawl/load' },
    { label: 'Settings', href: '/mode/dungeon-crawl/settings' },
  ];

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <Sidebar />
      <div
        style={{
          flex: 1,
          minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(180deg, rgba(20, 15, 25, 1) 0%, rgba(35, 25, 40, 1) 50%, rgba(20, 15, 25, 1) 100%)',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Background atmospheric effects */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'radial-gradient(ellipse at center, rgba(255, 107, 53, 0.08) 0%, transparent 70%)',
          pointerEvents: 'none',
        }}
      />
      
      {/* Torch flicker effect on sides */}
      <div
        style={{
          position: 'absolute',
          left: '10%',
          top: '30%',
          width: '100px',
          height: '100px',
          background: 'radial-gradient(circle, rgba(255, 150, 50, 0.3) 0%, transparent 70%)',
          filter: 'blur(30px)',
          animation: 'flicker 3s ease-in-out infinite',
          pointerEvents: 'none',
        }}
      />
      <div
        style={{
          position: 'absolute',
          right: '10%',
          top: '30%',
          width: '100px',
          height: '100px',
          background: 'radial-gradient(circle, rgba(255, 150, 50, 0.3) 0%, transparent 70%)',
          filter: 'blur(30px)',
          animation: 'flicker 3s ease-in-out infinite 1.5s',
          pointerEvents: 'none',
        }}
      />

      {/* Title */}
      <div
        style={{
          marginBottom: '60px',
          textAlign: 'center',
        }}
      >
        <h1
          style={{
            fontSize: '64px',
            fontWeight: '700',
            color: '#fff',
            textShadow: '0 0 40px rgba(255, 107, 53, 0.5), 0 4px 8px rgba(0, 0, 0, 0.8)',
            letterSpacing: '4px',
            margin: 0,
          }}
        >
          DUNGEON CRAWL
        </h1>
        <div
          style={{
            width: '200px',
            height: '2px',
            background: 'linear-gradient(90deg, transparent, #ff6b35, transparent)',
            margin: '20px auto 0',
          }}
        />
      </div>

      {/* Menu Container */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '16px',
          width: '320px',
        }}
      >
        {menuItems.map((item) => (
          <Link
            key={item.label}
            href={item.href || '#'}
            style={{ textDecoration: 'none' }}
          >
            <button
              onMouseEnter={() => setHoveredItem(item.label)}
              onMouseLeave={() => setHoveredItem(null)}
              style={{
                width: '100%',
                padding: '18px 32px',
                fontSize: '20px',
                fontWeight: '600',
                letterSpacing: '2px',
                textTransform: 'uppercase',
                color: hoveredItem === item.label ? '#fff' : 'rgba(255, 255, 255, 0.85)',
                background: hoveredItem === item.label
                  ? 'linear-gradient(135deg, rgba(255, 107, 53, 0.3) 0%, rgba(255, 70, 30, 0.2) 100%)'
                  : 'rgba(255, 255, 255, 0.05)',
                border: hoveredItem === item.label
                  ? '2px solid rgba(255, 107, 53, 0.8)'
                  : '2px solid rgba(255, 255, 255, 0.15)',
                borderRadius: '8px',
                cursor: 'pointer',
                transition: 'all 0.3s ease',
                boxShadow: hoveredItem === item.label
                  ? '0 0 30px rgba(255, 107, 53, 0.4), inset 0 0 20px rgba(255, 107, 53, 0.1)'
                  : '0 4px 12px rgba(0, 0, 0, 0.3)',
                transform: hoveredItem === item.label ? 'scale(1.02)' : 'scale(1)',
              }}
            >
              {item.label}
            </button>
          </Link>
        ))}
      </div>

      {/* Back link */}
      <Link
        href="/"
        style={{
          marginTop: '60px',
          color: 'rgba(255, 255, 255, 0.5)',
          fontSize: '14px',
          textDecoration: 'none',
          transition: 'color 0.2s',
        }}
        onMouseEnter={(e) => (e.currentTarget.style.color = '#ff6b35')}
        onMouseLeave={(e) => (e.currentTarget.style.color = 'rgba(255, 255, 255, 0.5)')}
      >
        ← Back to Home
      </Link>

      {/* CSS Animation */}
      <style jsx>{`
        @keyframes flicker {
          0%, 100% { opacity: 0.8; }
          50% { opacity: 1; }
          25%, 75% { opacity: 0.6; }
        }
      `}</style>
      </div>
    </div>
  );
}
