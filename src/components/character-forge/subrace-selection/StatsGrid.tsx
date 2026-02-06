'use client';

import React from 'react';
import { SubRace, Race } from '@/types/characterForge';

interface StatsGridProps {
  subrace: SubRace;
  parentRace: Race;
}

export default function StatsGrid({ subrace, parentRace }: StatsGridProps) {
  return (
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
          {subrace.abilityBonus}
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
  );
}
