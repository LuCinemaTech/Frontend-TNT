'use client';

import React from 'react';

interface FeatureCardProps {
  title: string;
  description: string;
  icon?: string;
  color?: string;
  compact?: boolean;
}

export default function FeatureCard({
  title,
  description,
  icon = '⚜',
  color = '#fbbf24',
  compact = false,
}: FeatureCardProps) {
  return (
    <div
      style={{
        backgroundColor: 'rgba(0, 0, 0, 0.6)',
        backdropFilter: 'blur(8px)',
        WebkitBackdropFilter: 'blur(8px)',
        borderRadius: '12px',
        border: `1px solid ${color}40`,
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        transition: 'all 0.2s ease',
        boxShadow: `0 4px 20px rgba(0, 0, 0, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.05)`,
      }}
    >
      {/* Header */}
      <div
        style={{
          background: `linear-gradient(135deg, ${color}25 0%, ${color}10 100%)`,
          padding: compact ? '10px 14px' : '12px 16px',
          borderBottom: `1px solid ${color}30`,
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
        }}
      >
        <span
          style={{
            fontSize: compact ? '16px' : '20px',
            filter: `drop-shadow(0 0 6px ${color})`,
          }}
        >
          {icon}
        </span>
        <h4
          style={{
            margin: 0,
            color: color,
            fontSize: compact ? '13px' : '15px',
            fontWeight: '700',
            textShadow: `0 0 12px ${color}60`,
            letterSpacing: '0.3px',
          }}
        >
          {title}
        </h4>
      </div>

      {/* Description */}
      <div
        style={{
          padding: compact ? '10px 14px' : '14px 16px',
          flex: 1,
        }}
      >
        <p
          style={{
            margin: 0,
            color: 'rgba(255, 255, 255, 0.85)',
            fontSize: compact ? '12px' : '13px',
            lineHeight: '1.55',
          }}
        >
          {description}
        </p>
      </div>
    </div>
  );
}
