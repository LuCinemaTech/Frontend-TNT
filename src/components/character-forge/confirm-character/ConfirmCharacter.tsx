'use client';

import React from 'react';

interface ConfirmCharacterProps {
  characterName?: string;
  age?: number | string;
  race?: string;
  className?: string;
  background?: string;
  size?: string;
  onNameChange?: (name: string) => void;
  onAgeChange?: (age: string) => void;
  onConfirm?: () => void;
  onBack?: () => void;
}

export function ConfirmCharacter({
  characterName = '',
  age = '',
  race = '',
  className = '',
  background = '',
  size = '',
  onNameChange,
  onAgeChange,
  onConfirm,
  onBack,
}: ConfirmCharacterProps) {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        gap: '16px',
      }}
    >
      {/* Main Container */}
      <div
        style={{
          flex: 1,
          minHeight: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.8)',
          backdropFilter: 'blur(12px)',
          WebkitBackdropFilter: 'blur(12px)',
          borderRadius: '16px',
          border: '1px solid rgba(147, 112, 219, 0.3)',
          padding: '20px',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}
      >
        {/* Header */}
        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center',
          marginBottom: '16px',
          paddingBottom: '12px',
          borderBottom: '1px solid rgba(147, 112, 219, 0.2)',
        }}>
          <h3 style={{ 
            color: '#fff', 
            margin: 0, 
            fontSize: '18px',
            textShadow: '0 2px 4px rgba(0,0,0,0.5)',
          }}>
            Character Summary
          </h3>
        </div>

        {/* Character Info Section */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: '16px',
            marginBottom: '20px',
            padding: '16px',
            backgroundColor: 'rgba(147, 112, 219, 0.1)',
            borderRadius: '12px',
            border: '1px solid rgba(147, 112, 219, 0.2)',
          }}
        >
          {/* Name */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <span style={{ 
              color: 'rgba(255, 255, 255, 0.5)', 
              fontSize: '12px', 
              textTransform: 'uppercase',
              letterSpacing: '0.5px',
            }}>
              Name
            </span>
            <input
              type="text"
              value={characterName}
              onChange={(e) => onNameChange?.(e.target.value)}
              placeholder="Enter name..."
              style={{ 
                color: '#fff', 
                fontSize: '16px', 
                fontWeight: '600',
                backgroundColor: 'rgba(255, 255, 255, 0.1)',
                border: '1px solid rgba(147, 112, 219, 0.3)',
                borderRadius: '6px',
                padding: '8px 12px',
                outline: 'none',
                transition: 'border-color 0.2s ease, background-color 0.2s ease',
              }}
              onFocus={(e) => {
                e.currentTarget.style.borderColor = 'rgba(147, 112, 219, 0.6)';
                e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.15)';
              }}
              onBlur={(e) => {
                e.currentTarget.style.borderColor = 'rgba(147, 112, 219, 0.3)';
                e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.1)';
              }}
            />
          </div>

          {/* Age */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <span style={{ 
              color: 'rgba(255, 255, 255, 0.5)', 
              fontSize: '12px', 
              textTransform: 'uppercase',
              letterSpacing: '0.5px',
            }}>
              Age
            </span>
            <input
              type="number"
              value={age}
              onChange={(e) => onAgeChange?.(e.target.value)}
              placeholder="Enter age..."
              min="1"
              max="9999"
              style={{ 
                color: '#fff', 
                fontSize: '16px', 
                fontWeight: '600',
                backgroundColor: 'rgba(255, 255, 255, 0.1)',
                border: '1px solid rgba(147, 112, 219, 0.3)',
                borderRadius: '6px',
                padding: '8px 12px',
                outline: 'none',
                transition: 'border-color 0.2s ease, background-color 0.2s ease',
                MozAppearance: 'textfield',
              }}
              onFocus={(e) => {
                e.currentTarget.style.borderColor = 'rgba(147, 112, 219, 0.6)';
                e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.15)';
              }}
              onBlur={(e) => {
                e.currentTarget.style.borderColor = 'rgba(147, 112, 219, 0.3)';
                e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.1)';
              }}
            />
          </div>

          {/* Race */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <span style={{ 
              color: 'rgba(255, 255, 255, 0.5)', 
              fontSize: '12px', 
              textTransform: 'uppercase',
              letterSpacing: '0.5px',
            }}>
              Race
            </span>
            <span style={{ 
              color: '#22c55e', 
              fontSize: '16px', 
              fontWeight: '600',
            }}>
              {race || '—'}
            </span>
          </div>

          {/* Class */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <span style={{ 
              color: 'rgba(255, 255, 255, 0.5)', 
              fontSize: '12px', 
              textTransform: 'uppercase',
              letterSpacing: '0.5px',
            }}>
              Class
            </span>
            <span style={{ 
              color: '#3b82f6', 
              fontSize: '16px', 
              fontWeight: '600',
            }}>
              {className || '—'}
            </span>
          </div>

          {/* Background */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <span style={{ 
              color: 'rgba(255, 255, 255, 0.5)', 
              fontSize: '12px', 
              textTransform: 'uppercase',
              letterSpacing: '0.5px',
            }}>
              Background
            </span>
            <span style={{ 
              color: '#a855f7', 
              fontSize: '16px', 
              fontWeight: '600',
            }}>
              {background || '—'}
            </span>
          </div>

          {/* Size */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <span style={{ 
              color: 'rgba(255, 255, 255, 0.5)', 
              fontSize: '12px', 
              textTransform: 'uppercase',
              letterSpacing: '0.5px',
            }}>
              Size
            </span>
            <span style={{ 
              color: '#f59e0b', 
              fontSize: '16px', 
              fontWeight: '600',
            }}>
              {size || '—'}
            </span>
          </div>
        </div>

        {/* Content Area - Empty for now */}
        <div
          style={{
            flex: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'rgba(255, 255, 255, 0.5)',
            fontSize: '16px',
          }}
        >
          {/* Placeholder - content will be added later */}
        </div>

        {/* Confirm Button */}
        <button
          onClick={onConfirm}
          style={{
            marginTop: '16px',
            padding: '12px 32px',
            backgroundColor: 'rgba(34, 197, 94, 0.3)',
            border: '2px solid #22c55e',
            borderRadius: '8px',
            color: '#fff',
            fontSize: '14px',
            fontWeight: '600',
            cursor: 'pointer',
            transition: 'all 0.2s ease',
            alignSelf: 'center',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = 'rgba(34, 197, 94, 0.5)';
            e.currentTarget.style.boxShadow = '0 0 20px rgba(34, 197, 94, 0.4)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = 'rgba(34, 197, 94, 0.3)';
            e.currentTarget.style.boxShadow = 'none';
          }}
        >
          Confirm Character
        </button>
      </div>
    </div>
  );
}

export default ConfirmCharacter;
