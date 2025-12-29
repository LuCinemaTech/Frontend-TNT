'use client';

import React, { useState, useEffect } from 'react';

// LocalStorage key for "do not show again" preference
const LINEAGE_INFO_MODAL_KEY = 'lineageInfoModalDismissed';

interface LineageInfoModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function LineageInfoModal({ isOpen, onClose }: LineageInfoModalProps) {
  const [doNotShowAgain, setDoNotShowAgain] = useState(false);

  const handleClose = () => {
    if (doNotShowAgain) {
      localStorage.setItem(LINEAGE_INFO_MODAL_KEY, 'true');
    }
    onClose();
  };

  // Check if modal should auto-show (user hasn't dismissed it permanently)
  const shouldAutoShow = () => {
    if (typeof window === 'undefined') return true;
    return localStorage.getItem(LINEAGE_INFO_MODAL_KEY) !== 'true';
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Dark overlay */}
      <div
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.4)',
          zIndex: 9999,
          animation: 'fadeIn 0.3s ease-out',
        }}
        onClick={handleClose}
      />
      {/* Modal container */}
      <div
        style={{
          position: 'fixed',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          backgroundColor: 'rgba(0, 0, 0, 0.85)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          borderRadius: 'clamp(12px, 1vw, 20px)',
          padding: 'clamp(20px, 1.8vw, 40px)',
          border: '2px solid rgba(255, 107, 53, 0.5)',
          boxShadow: '0 20px 60px rgba(0,0,0,0.5), 0 0 40px rgba(255, 107, 53, 0.2)',
          width: 'min(900px, 90vw)',
          zIndex: 10000,
          animation: 'slideUp 0.3s ease-out',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          marginBottom: 'clamp(10px, 0.8vw, 18px)',
        }}>
          <h2 style={{
            color: '#ff6b35',
            fontSize: 'clamp(16px, 1.2vw, 26px)',
            fontWeight: '700',
            textTransform: 'uppercase',
            letterSpacing: '3px',
          }}>
            Tiefling Lineage Traits
          </h2>
          <button
            onClick={handleClose}
            style={{
              background: 'none',
              border: 'none',
              color: 'rgba(255, 255, 255, 0.6)',
              fontSize: 'clamp(20px, 1.5vw, 32px)',
              cursor: 'pointer',
              padding: '4px 8px',
              transition: 'color 0.2s ease',
            }}
            onMouseEnter={(e) => e.currentTarget.style.color = '#ff6b35'}
            onMouseLeave={(e) => e.currentTarget.style.color = 'rgba(255, 255, 255, 0.6)'}
          >
            ×
          </button>
        </div>

        {/* Fiendish Legacy Section */}
        <div style={{
          backgroundColor: 'rgba(255, 107, 53, 0.1)',
          borderRadius: 'clamp(6px, 0.5vw, 12px)',
          padding: 'clamp(12px, 0.9vw, 22px)',
          marginBottom: 'clamp(10px, 0.8vw, 18px)',
          borderLeft: '3px solid #ff6b35',
        }}>
          <h3 style={{
            color: '#ff6b35',
            fontSize: 'clamp(12px, 0.85vw, 18px)',
            fontWeight: '600',
            textTransform: 'uppercase',
            letterSpacing: '2px',
            marginBottom: 'clamp(6px, 0.5vw, 12px)',
          }}>
            Fiendish Legacy
          </h3>
          <p style={{
            color: 'rgba(255, 255, 255, 0.9)',
            fontSize: 'clamp(11px, 0.75vw, 15px)',
            lineHeight: '1.7',
            marginBottom: 'clamp(8px, 0.6vw, 14px)',
          }}>
            You are the recipient of a legacy that grants you supernatural abilities. Choose a legacy from the Fiendish Legacies table. You gain the level 1 benefit of the chosen legacy.
          </p>
          <p style={{
            color: 'rgba(255, 255, 255, 0.9)',
            fontSize: 'clamp(11px, 0.75vw, 15px)',
            lineHeight: '1.7',
            marginBottom: 'clamp(8px, 0.6vw, 14px)',
          }}>
            When you reach character levels 3 and 5, you learn a higher-level spell, as shown on the table. You always have that spell prepared. You can cast it once without a spell slot, and you regain the ability to cast it in that way when you finish a Long Rest. You can also cast the spell using any spell slots you have of the appropriate level.
          </p>
          <p style={{
            color: 'rgba(255, 255, 255, 0.7)',
            fontSize: 'clamp(10px, 0.7vw, 14px)',
            lineHeight: '1.6',
            fontStyle: 'italic',
          }}>
            Intelligence, Wisdom, or Charisma is your spellcasting ability for the spells you cast with this trait (choose the ability when you select the legacy).
          </p>
        </div>

        {/* Otherworldly Presence Section */}
        <div style={{
          backgroundColor: 'rgba(255, 255, 255, 0.05)',
          borderRadius: 'clamp(6px, 0.5vw, 12px)',
          padding: 'clamp(12px, 0.9vw, 22px)',
          marginBottom: 'clamp(12px, 0.9vw, 22px)',
        }}>
          <h3 style={{
            color: '#ff6b35',
            fontSize: 'clamp(12px, 0.85vw, 18px)',
            fontWeight: '600',
            textTransform: 'uppercase',
            letterSpacing: '2px',
            marginBottom: 'clamp(6px, 0.5vw, 12px)',
          }}>
            Otherworldly Presence
          </h3>
          <p style={{
            color: 'rgba(255, 255, 255, 0.9)',
            fontSize: 'clamp(11px, 0.75vw, 15px)',
            lineHeight: '1.7',
          }}>
            You know the Thaumaturgy cantrip. When you cast it with this trait, the spell uses the same spellcasting ability you use for your Fiendish Legacy trait.
          </p>
        </div>

        {/* Footer with checkbox and button */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          paddingTop: 'clamp(8px, 0.6vw, 16px)',
          borderTop: '1px solid rgba(255, 107, 53, 0.2)',
        }}>
          <label style={{
            display: 'flex',
            alignItems: 'center',
            gap: 'clamp(6px, 0.5vw, 12px)',
            cursor: 'pointer',
            color: 'rgba(255, 255, 255, 0.7)',
            fontSize: 'clamp(11px, 0.75vw, 14px)',
          }}>
            <input
              type="checkbox"
              checked={doNotShowAgain}
              onChange={(e) => setDoNotShowAgain(e.target.checked)}
              style={{
                width: 'clamp(14px, 0.9vw, 18px)',
                height: 'clamp(14px, 0.9vw, 18px)',
                accentColor: '#ff6b35',
                cursor: 'pointer',
              }}
            />
            Do not show again
          </label>
          <button
            onClick={handleClose}
            style={{
              backgroundColor: '#ff6b35',
              color: '#fff',
              border: 'none',
              borderRadius: 'clamp(4px, 0.4vw, 10px)',
              padding: 'clamp(8px, 0.6vw, 14px) clamp(16px, 1.2vw, 28px)',
              fontSize: 'clamp(11px, 0.75vw, 15px)',
              fontWeight: '600',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = '#ff8c5a';
              e.currentTarget.style.transform = 'scale(1.02)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = '#ff6b35';
              e.currentTarget.style.transform = 'scale(1)';
            }}
          >
            Got it!
          </button>
        </div>
      </div>

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes slideUp {
          from { 
            opacity: 0;
            transform: translate(-50%, -50%) translateY(20px);
          }
          to { 
            opacity: 1;
            transform: translate(-50%, -50%) translateY(0);
          }
        }
      `}</style>
    </>
  );
}

// Helper function to check if modal should be shown
export function shouldShowLineageInfoModal(): boolean {
  if (typeof window === 'undefined') return true;
  return localStorage.getItem(LINEAGE_INFO_MODAL_KEY) !== 'true';
}

// Helper function to reset the "do not show again" preference
export function resetLineageInfoModalPreference(): void {
  if (typeof window !== 'undefined') {
    localStorage.removeItem(LINEAGE_INFO_MODAL_KEY);
  }
}
