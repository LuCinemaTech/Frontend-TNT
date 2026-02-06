'use client';

import React from 'react';
import { SubRace, Race, LineageLore } from '@/types/characterForge';
import { getLineageName, getLineageLore } from '@/utils/lineageUtils';
import StatsGrid from './StatsGrid';

interface SubraceInfoPanelProps {
  subrace: SubRace;
  parentRace: Race;
  viewMode: 'bloodline' | 'lineage';
  showInfoPanel: boolean;
}

export default function SubraceInfoPanel({
  subrace,
  parentRace,
  viewMode,
  showInfoPanel
}: SubraceInfoPanelProps) {
  const lineageLore = getLineageLore(subrace);
  const displayName = viewMode === 'lineage' 
    ? getLineageName(subrace)
    : subrace.name;

  return (
    <div
      className="orange-scrollbar"
      style={{
        position: 'absolute',
        left: '0',
        top: '0',
        width: '500px',
        height: '700px',
        backgroundColor: 'rgba(0, 0, 0, 0.92)',
        borderRadius: '16px',
        padding: '36px 40px',
        border: '2px solid rgba(255, 107, 53, 0.4)',
        boxShadow: '0 20px 60px rgba(0,0,0,0.8)',
        overflowY: 'auto',
        display: 'flex',
        flexDirection: 'column',
        opacity: showInfoPanel ? 1 : 0,
        // Same origin as cards - translateX to the right, translateY to match card position
        transform: showInfoPanel ? 'translateX(80px) translateY(-350px)' : 'translateX(110px) translateY(-350px)',
        transition: 'opacity 0.5s ease-out, transform 0.5s ease-out',
        pointerEvents: showInfoPanel ? 'auto' : 'none',
        zIndex: 9150,
      }}
    >
      {/* Header */}
      <div style={{ marginBottom: '24px' }}>
        <h2 style={{
          color: '#ff6b35',
          fontSize: '16px',
          fontWeight: '600',
          textTransform: 'uppercase',
          letterSpacing: '3px',
          marginBottom: '12px'
        }}>
          {viewMode === 'lineage' ? 'Lineage' : 'Bloodline'}
        </h2>
        <h3 style={{
          color: '#fff',
          fontSize: '42px',
          fontWeight: 'bold',
          marginBottom: '8px',
          textShadow: '0 2px 20px rgba(255, 107, 53, 0.3)'
        }}>
          {displayName}
        </h3>
        {viewMode === 'lineage' && (
          <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '16px' }}>
            {subrace.name}
          </p>
        )}
      </div>

      {/* Description */}
      <p style={{
        color: 'rgba(255, 255, 255, 0.8)',
        fontSize: '17px',
        lineHeight: '1.8',
        marginBottom: '24px'
      }}>
        {subrace.description}
      </p>

      {/* Stats Grid */}
      <StatsGrid 
        subrace={subrace}
        parentRace={parentRace}
      />

      {/* Origin & History Section */}
      <div style={{
        backgroundColor: 'rgba(255, 107, 53, 0.1)',
        borderRadius: '12px',
        padding: '20px',
        marginBottom: '20px',
        borderLeft: '4px solid #ff6b35',
        flex: '1'
      }}>
        <h4 style={{
          color: '#ff6b35',
          fontSize: '13px',
          fontWeight: '600',
          textTransform: 'uppercase',
          letterSpacing: '2px',
          marginBottom: '6px'
        }}>
          Origin
        </h4>
        <p style={{
          color: '#fff',
          fontSize: '18px',
          fontWeight: '600',
          marginBottom: '16px'
        }}>
          {lineageLore.origin}
        </p>
        
        <h4 style={{
          color: '#ff6b35',
          fontSize: '13px',
          fontWeight: '600',
          textTransform: 'uppercase',
          letterSpacing: '2px',
          marginBottom: '10px'
        }}>
          History & Lore
        </h4>
        <p style={{
          color: 'rgba(255, 255, 255, 0.85)',
          fontSize: '15px',
          lineHeight: '1.75'
        }}>
          {lineageLore.history}
        </p>
      </div>

      {/* Characteristics Section */}
      <div style={{
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
        borderRadius: '12px',
        padding: '20px',
        marginBottom: '20px'
      }}>
        <h4 style={{
          color: '#ff6b35',
          fontSize: '13px',
          fontWeight: '600',
          textTransform: 'uppercase',
          letterSpacing: '2px',
          marginBottom: '10px'
        }}>
          Characteristics
        </h4>
        <p style={{
          color: 'rgba(255, 255, 255, 0.85)',
          fontSize: '15px',
          lineHeight: '1.75'
        }}>
          {lineageLore.characteristics}
        </p>
      </div>

      {/* Languages & Traits Row */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr 2fr',
        gap: '20px',
        marginBottom: '20px'
      }}>
        {/* Languages */}
        <div style={{
          backgroundColor: 'rgba(255, 255, 255, 0.05)',
          borderRadius: '12px',
          padding: '16px'
        }}>
          <span style={{
            color: 'rgba(255, 255, 255, 0.5)',
            fontSize: '12px',
            textTransform: 'uppercase',
            letterSpacing: '1px'
          }}>
            Languages
          </span>
          <div style={{ marginTop: '10px' }}>
            {parentRace.languages.map((lang, i) => (
              <span
                key={i}
                style={{
                  display: 'inline-block',
                  backgroundColor: 'rgba(255, 255, 255, 0.1)',
                  borderRadius: '6px',
                  padding: '6px 12px',
                  fontSize: '14px',
                  color: '#fff',
                  marginRight: '8px',
                  marginBottom: '8px'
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
          borderRadius: '12px',
          padding: '16px'
        }}>
          <span style={{
            color: 'rgba(255, 255, 255, 0.5)',
            fontSize: '12px',
            textTransform: 'uppercase',
            letterSpacing: '1px'
          }}>
            Racial Traits
          </span>
          <div style={{ marginTop: '10px', display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {subrace.traits.map((trait, i) => (
              <span
                key={i}
                style={{
                  backgroundColor: 'rgba(255, 107, 53, 0.2)',
                  border: '1px solid rgba(255, 107, 53, 0.5)',
                  borderRadius: '6px',
                  padding: '8px 14px',
                  fontSize: '14px',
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
        borderRadius: '12px',
        padding: '16px',
        border: '1px solid rgba(255, 107, 53, 0.2)'
      }}>
        <span style={{
          color: '#ff6b35',
          fontSize: '12px',
          textTransform: 'uppercase',
          letterSpacing: '1px'
        }}>
          Inherited {parentRace.name} Traits
        </span>
        <div style={{ marginTop: '10px', display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
          {parentRace.traits.map((trait, i) => (
            <span
              key={i}
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.1)',
                borderRadius: '6px',
                padding: '8px 14px',
                fontSize: '14px',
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
