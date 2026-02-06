'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function Home() {
  const router = useRouter();
  const [hoveredColumn, setHoveredColumn] = useState<string | null>(null);

  const columns = [
    {
      id: 'learn',
      title: 'Learn About T&T',
      subtitle: 'Discover our story',
      href: '/about',
      image: '/images/backgrounds/home-bg.png',
    },
    {
      id: 'service',
      title: 'Service',
      subtitle: 'Access your dashboard',
      href: '/dashboard',
      image: '/images/backgrounds/character-forge-bg.png',
    },
    {
      id: 'dungeon',
      title: 'Dungeon Crawler',
      subtitle: 'Enter the depths',
      href: '/mode/dungeon-crawl',
      image: '/images/backgrounds/creature-forge-bg.png',
    },
  ];

  return (
    <div style={{
      display: 'flex',
      width: '100%',
      height: 'calc(100vh - 120px)',
      overflow: 'hidden',
    }}>
      {columns.map((column) => {
        const isHovered = hoveredColumn === column.id;
        
        return (
          <div
            key={column.id}
            onClick={() => router.push(column.href)}
            onMouseEnter={() => setHoveredColumn(column.id)}
            onMouseLeave={() => setHoveredColumn(null)}
            style={{
              flex: 1,
              position: 'relative',
              cursor: 'pointer',
              overflow: 'hidden',
              transition: 'flex 0.4s ease',
              ...(hoveredColumn && !isHovered ? { flex: 0.8 } : {}),
              ...(isHovered ? { flex: 1.4 } : {}),
            }}
          >
            {/* Background Image */}
            <div
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                backgroundImage: `url(${column.image})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                filter: isHovered ? 'brightness(1.1)' : 'brightness(0.5)',
                transform: isHovered ? 'scale(1.05)' : 'scale(1)',
                transition: 'filter 0.4s ease, transform 0.4s ease',
              }}
            />
            
            {/* Overlay */}
            <div
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                background: isHovered 
                  ? 'linear-gradient(to bottom, rgba(0,0,0,0.2), rgba(0,0,0,0.6))'
                  : 'linear-gradient(to bottom, rgba(0,0,0,0.4), rgba(0,0,0,0.8))',
                transition: 'background 0.4s ease',
              }}
            />
            
            {/* Border between columns */}
            <div
              style={{
                position: 'absolute',
                top: 0,
                right: 0,
                bottom: 0,
                width: '1px',
                background: 'rgba(255, 255, 255, 0.1)',
              }}
            />
            
            {/* Content */}
            <div
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '40px',
                textAlign: 'center',
              }}
            >
              <h2
                style={{
                  fontSize: isHovered ? '48px' : '36px',
                  fontWeight: '700',
                  color: '#fff',
                  marginBottom: '16px',
                  textShadow: '0 4px 20px rgba(0,0,0,0.5)',
                  transition: 'font-size 0.4s ease, transform 0.4s ease',
                  transform: isHovered ? 'translateY(-10px)' : 'translateY(0)',
                }}
              >
                {column.title}
              </h2>
              
              <p
                style={{
                  fontSize: '18px',
                  color: 'rgba(255, 255, 255, 0.8)',
                  opacity: isHovered ? 1 : 0,
                  transform: isHovered ? 'translateY(0)' : 'translateY(20px)',
                  transition: 'opacity 0.4s ease, transform 0.4s ease',
                }}
              >
                {column.subtitle}
              </p>
              
              {/* Arrow indicator on hover */}
              <div
                style={{
                  marginTop: '30px',
                  opacity: isHovered ? 1 : 0,
                  transform: isHovered ? 'translateY(0)' : 'translateY(20px)',
                  transition: 'opacity 0.4s ease, transform 0.4s ease',
                }}
              >
                <div
                  style={{
                    width: '60px',
                    height: '60px',
                    borderRadius: '50%',
                    border: '2px solid rgba(255, 255, 255, 0.5)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '24px',
                    color: '#fff',
                  }}
                >
                  →
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
