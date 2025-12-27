'use client';

import React, { useState, useEffect } from 'react';
import { SubRace, Race } from '@/types/characterForge';
import { getLineageName, getLineageLore } from '@/utils/lineageUtils';

interface DetailsPanelProps {
  bloodline: SubRace;
  parentRace: Race;
  viewMode: 'bloodline' | 'lineage';
  showDetailsPanel: boolean;
}

// Responsive info panel dimensions - scales from 1080p to 4K
// Base: 1000px width at 1920px = 52vw
// Clamped between 900px (min) and 1400px (max for 4K)
const PANEL_WIDTH = 'clamp(900px, 52vw, 1400px)';
const PANEL_HEIGHT = 'clamp(600px, 36.5vw, 980px)';

export default function DetailsPanel({
  bloodline,
  parentRace,
  viewMode,
  showDetailsPanel
}: DetailsPanelProps) {
  // Track window width for responsive positioning
  const [windowWidth, setWindowWidth] = useState(typeof window !== 'undefined' ? window.innerWidth : 1920);
  
  useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);
  
  // Get translateY based on screen resolution
  const getDetailsPanelTranslateY = () => {
    if (windowWidth >= 3200) return '-550px'; // 4K
    if (windowWidth >= 2400) return '-410px'; // 1440p
    return '-350px'; // 1080p
  };

  const lineageLore = getLineageLore(bloodline);
  const displayName = viewMode === 'lineage' 
    ? getLineageName(bloodline)
    : bloodline.name;
  
  const translateY = getDetailsPanelTranslateY();

  return (
    <div
      className="orange-scrollbar"
      style={{
        position: 'absolute',
        left: '0',
        top: '0',
        width: PANEL_WIDTH,
        height: PANEL_HEIGHT,
        backgroundColor: 'rgba(0, 0, 0, 0.92)',
        borderRadius: 'clamp(12px, 0.83vw, 20px)',
        padding: 'clamp(28px, 1.875vw, 50px) clamp(32px, 2.08vw, 56px)',
        border: '2px solid rgba(255, 107, 53, 0.4)',
        boxShadow: '0 20px 60px rgba(0,0,0,0.8)',
        overflowY: 'auto',
        display: 'flex',
        flexDirection: 'column',
        opacity: showDetailsPanel ? 1 : 0,
        // Position details panel to the right of cards - responsive offset
        transform: showDetailsPanel 
          ? `translateX(calc(-50vw + clamp(670px, 38.5vw, 1035px))) translateY(${translateY})` 
          : `translateX(calc(-50vw + clamp(700px, 40.1vw, 1080px))) translateY(${translateY})`,
        transition: 'opacity 0.5s ease-out, transform 0.5s ease-out',
        pointerEvents: showDetailsPanel ? 'auto' : 'none',
        zIndex: 9150,
      }}
    >
      {/* Header */}
      <div style={{ marginBottom: 'clamp(18px, 1.25vw, 32px)' }}>
        <h2 style={{
          color: '#ff6b35',
          fontSize: 'clamp(13px, 0.83vw, 20px)',
          fontWeight: '600',
          textTransform: 'uppercase',
          letterSpacing: '3px',
          marginBottom: 'clamp(8px, 0.625vw, 16px)'
        }}>
          {viewMode === 'lineage' ? 'Lineage' : 'Bloodline'}
        </h2>
        <h3 style={{
          color: '#fff',
          fontSize: 'clamp(32px, 2.19vw, 58px)',
          fontWeight: 'bold',
          marginBottom: 'clamp(6px, 0.42vw, 10px)',
          textShadow: '0 2px 20px rgba(255, 107, 53, 0.3)'
        }}>
          {displayName}
        </h3>
        {viewMode === 'lineage' && (
          <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: 'clamp(13px, 0.83vw, 20px)' }}>
            {bloodline.name}
          </p>
        )}
      </div>

      {/* Description */}
      <p style={{
        color: 'rgba(255, 255, 255, 0.8)',
        fontSize: 'clamp(14px, 0.89vw, 22px)',
        lineHeight: '1.8',
        marginBottom: 'clamp(18px, 1.25vw, 32px)'
      }}>
        {bloodline.description}
      </p>

      {/* Stats Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(4, 1fr)',
        gap: 'clamp(12px, 0.83vw, 22px)',
        marginBottom: 'clamp(18px, 1.25vw, 32px)'
      }}>
        <div style={{
          backgroundColor: 'rgba(255, 107, 53, 0.15)',
          borderRadius: 'clamp(8px, 0.52vw, 14px)',
          padding: 'clamp(12px, 0.83vw, 22px)',
          textAlign: 'center',
          border: '1px solid rgba(255, 107, 53, 0.3)'
        }}>
          <span style={{
            color: 'rgba(255, 255, 255, 0.5)',
            fontSize: 'clamp(9px, 0.57vw, 14px)',
            textTransform: 'uppercase',
            letterSpacing: '1px'
          }}>
            Ability Bonus
          </span>
          <p style={{
            color: '#ff6b35',
            fontSize: 'clamp(13px, 0.83vw, 21px)',
            fontWeight: '700',
            marginTop: 'clamp(4px, 0.3vw, 8px)'
          }}>
            {bloodline.abilityBonus}
          </p>
        </div>

        <div style={{
          backgroundColor: 'rgba(255, 255, 255, 0.05)',
          borderRadius: 'clamp(8px, 0.52vw, 14px)',
          padding: 'clamp(12px, 0.83vw, 22px)',
          textAlign: 'center'
        }}>
          <span style={{
            color: 'rgba(255, 255, 255, 0.5)',
            fontSize: 'clamp(9px, 0.57vw, 14px)',
            textTransform: 'uppercase',
            letterSpacing: '1px'
          }}>
            Base Race
          </span>
          <p style={{
            color: '#fff',
            fontSize: 'clamp(13px, 0.83vw, 21px)',
            fontWeight: '700',
            marginTop: 'clamp(4px, 0.3vw, 8px)'
          }}>
            {parentRace.name}
          </p>
        </div>

        <div style={{
          backgroundColor: 'rgba(255, 255, 255, 0.05)',
          borderRadius: 'clamp(8px, 0.52vw, 14px)',
          padding: 'clamp(12px, 0.83vw, 22px)',
          textAlign: 'center'
        }}>
          <span style={{
            color: 'rgba(255, 255, 255, 0.5)',
            fontSize: 'clamp(9px, 0.57vw, 14px)',
            textTransform: 'uppercase',
            letterSpacing: '1px'
          }}>
            Size
          </span>
          <p style={{
            color: '#fff',
            fontSize: 'clamp(13px, 0.83vw, 21px)',
            fontWeight: '700',
            marginTop: 'clamp(4px, 0.3vw, 8px)'
          }}>
            {parentRace.size}
          </p>
        </div>

        <div style={{
          backgroundColor: 'rgba(255, 255, 255, 0.05)',
          borderRadius: 'clamp(8px, 0.52vw, 14px)',
          padding: 'clamp(12px, 0.83vw, 22px)',
          textAlign: 'center'
        }}>
          <span style={{
            color: 'rgba(255, 255, 255, 0.5)',
            fontSize: 'clamp(9px, 0.57vw, 14px)',
            textTransform: 'uppercase',
            letterSpacing: '1px'
          }}>
            Speed
          </span>
          <p style={{
            color: '#fff',
            fontSize: 'clamp(13px, 0.83vw, 21px)',
            fontWeight: '700',
            marginTop: 'clamp(4px, 0.3vw, 8px)'
          }}>
            {parentRace.speed}
          </p>
        </div>
      </div>

      {/* Origin & History Section */}
      <div style={{
        backgroundColor: 'rgba(255, 107, 53, 0.1)',
        borderRadius: 'clamp(8px, 0.625vw, 16px)',
        padding: 'clamp(14px, 1.04vw, 28px)',
        marginBottom: 'clamp(14px, 1.04vw, 26px)',
        borderLeft: '4px solid #ff6b35',
        flex: '1'
      }}>
        <h4 style={{
          color: '#ff6b35',
          fontSize: 'clamp(11px, 0.68vw, 16px)',
          fontWeight: '600',
          textTransform: 'uppercase',
          letterSpacing: '2px',
          marginBottom: 'clamp(4px, 0.3vw, 8px)'
        }}>
          Origin
        </h4>
        <p style={{
          color: '#fff',
          fontSize: 'clamp(15px, 0.94vw, 24px)',
          fontWeight: '600',
          marginBottom: 'clamp(12px, 0.83vw, 22px)'
        }}>
          {lineageLore.origin}
        </p>
        
        <h4 style={{
          color: '#ff6b35',
          fontSize: 'clamp(11px, 0.68vw, 16px)',
          fontWeight: '600',
          textTransform: 'uppercase',
          letterSpacing: '2px',
          marginBottom: 'clamp(6px, 0.52vw, 14px)'
        }}>
          History & Lore
        </h4>
        <p style={{
          color: 'rgba(255, 255, 255, 0.85)',
          fontSize: 'clamp(12px, 0.78vw, 19px)',
          lineHeight: '1.75'
        }}>
          {lineageLore.history}
        </p>
      </div>

      {/* Characteristics Section */}
      <div style={{
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
        borderRadius: 'clamp(8px, 0.625vw, 16px)',
        padding: 'clamp(14px, 1.04vw, 28px)',
        marginBottom: 'clamp(14px, 1.04vw, 26px)'
      }}>
        <h4 style={{
          color: '#ff6b35',
          fontSize: 'clamp(11px, 0.68vw, 16px)',
          fontWeight: '600',
          textTransform: 'uppercase',
          letterSpacing: '2px',
          marginBottom: 'clamp(6px, 0.52vw, 14px)'
        }}>
          Characteristics
        </h4>
        <p style={{
          color: 'rgba(255, 255, 255, 0.85)',
          fontSize: 'clamp(12px, 0.78vw, 19px)',
          lineHeight: '1.75'
        }}>
          {lineageLore.characteristics}
        </p>
      </div>

      {/* Languages & Traits Row */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr 2fr',
        gap: 'clamp(14px, 1.04vw, 26px)',
        marginBottom: 'clamp(14px, 1.04vw, 26px)'
      }}>
        {/* Languages */}
        <div style={{
          backgroundColor: 'rgba(255, 255, 255, 0.05)',
          borderRadius: 'clamp(8px, 0.625vw, 16px)',
          padding: 'clamp(12px, 0.83vw, 22px)'
        }}>
          <span style={{
            color: 'rgba(255, 255, 255, 0.5)',
            fontSize: 'clamp(10px, 0.625vw, 15px)',
            textTransform: 'uppercase',
            letterSpacing: '1px'
          }}>
            Languages
          </span>
          <div style={{ marginTop: 'clamp(8px, 0.52vw, 14px)' }}>
            {parentRace.languages.map((lang, i) => (
              <span
                key={i}
                style={{
                  display: 'inline-block',
                  backgroundColor: 'rgba(255, 255, 255, 0.1)',
                  borderRadius: 'clamp(4px, 0.3vw, 8px)',
                  padding: 'clamp(4px, 0.3vw, 8px) clamp(8px, 0.625vw, 16px)',
                  fontSize: 'clamp(12px, 0.73vw, 18px)',
                  color: '#fff',
                  marginRight: 'clamp(6px, 0.42vw, 10px)',
                  marginBottom: 'clamp(6px, 0.42vw, 10px)'
                }}
              >
                {lang}
              </span>
            ))}
          </div>
        </div>

        {/* Traits */}
        <div style={{
          backgroundColor: 'rgba(255, 255, 255, 0.05)',
          borderRadius: 'clamp(8px, 0.625vw, 16px)',
          padding: 'clamp(12px, 0.83vw, 22px)'
        }}>
          <span style={{
            color: 'rgba(255, 255, 255, 0.5)',
            fontSize: 'clamp(10px, 0.625vw, 15px)',
            textTransform: 'uppercase',
            letterSpacing: '1px'
          }}>
            Racial Traits
          </span>
          <div style={{ marginTop: 'clamp(8px, 0.52vw, 14px)', display: 'flex', flexWrap: 'wrap', gap: 'clamp(6px, 0.42vw, 10px)' }}>
            {bloodline.traits.map((trait, i) => (
              <span
                key={i}
                style={{
                  backgroundColor: 'rgba(255, 107, 53, 0.2)',
                  border: '1px solid rgba(255, 107, 53, 0.5)',
                  borderRadius: 'clamp(4px, 0.3vw, 8px)',
                  padding: 'clamp(6px, 0.42vw, 10px) clamp(10px, 0.73vw, 18px)',
                  fontSize: 'clamp(12px, 0.73vw, 18px)',
                  fontWeight: '600',
                  color: '#ff6b35'
                }}
              >
                {trait}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Base Race Traits */}
      <div style={{
        backgroundColor: 'rgba(255, 107, 53, 0.08)',
        borderRadius: 'clamp(8px, 0.625vw, 16px)',
        padding: 'clamp(12px, 0.83vw, 22px)',
        border: '1px solid rgba(255, 107, 53, 0.2)'
      }}>
        <span style={{
          color: '#ff6b35',
          fontSize: 'clamp(10px, 0.625vw, 15px)',
          textTransform: 'uppercase',
          letterSpacing: '1px'
        }}>
          Inherited {parentRace.name} Traits
        </span>
        <div style={{ marginTop: 'clamp(8px, 0.52vw, 14px)', display: 'flex', flexWrap: 'wrap', gap: 'clamp(6px, 0.42vw, 10px)' }}>
          {parentRace.traits.map((trait, i) => (
            <span
              key={i}
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.1)',
                borderRadius: 'clamp(4px, 0.3vw, 8px)',
                padding: 'clamp(6px, 0.42vw, 10px) clamp(10px, 0.73vw, 18px)',
                fontSize: 'clamp(12px, 0.73vw, 18px)',
                color: 'rgba(255, 255, 255, 0.8)'
              }}
            >
              {trait}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
