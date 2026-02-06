'use client';

import React, { useState, useRef } from 'react';
import { Race } from '@/types/characterForge';
import { getRaceProfileImage } from '@/lib/imageUtils';

interface MobileRaceCardProps {
  race: Race;
  isActive: boolean;
  onSelectRace: (race: Race) => void;
  linkedRace?: Race | null;
  showingLinkedRace?: boolean;
  onToggleLinkedRace?: () => void;
}

export default function MobileRaceCard({
  race,
  isActive,
  onSelectRace,
  linkedRace,
  showingLinkedRace = false,
  onToggleLinkedRace
}: MobileRaceCardProps) {
  const hasLinkedRace = !!race.linkedRace && !!linkedRace;
  const cardRef = useRef<HTMLDivElement>(null);
  const [showDetails, setShowDetails] = useState(false);
  
  // The race to actually display (either primary or linked)
  const displayedRace = showingLinkedRace && linkedRace ? linkedRace : race;
  // The race we can switch to
  const alternateRace = showingLinkedRace ? race : linkedRace;
  
  // Get the race profile image
  const raceImage = getRaceProfileImage(displayedRace.name);

  return (
    <div
      ref={cardRef}
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px',
        boxSizing: 'border-box'
      }}
    >
      {/* Card Container */}
      <div
        style={{
          position: 'relative',
          width: '85vw',
          maxWidth: '400px',
          aspectRatio: '3/4',
          borderRadius: '20px',
          overflow: 'hidden',
          backgroundColor: 'rgba(0, 0, 0, 0.6)',
          border: '3px solid rgba(255, 107, 53, 0.6)',
          boxShadow: '0 20px 60px rgba(0, 0, 0, 0.5), 0 0 40px rgba(255, 107, 53, 0.2)',
          transform: isActive ? 'scale(1)' : 'scale(0.95)',
          transition: 'transform 0.3s ease, box-shadow 0.3s ease'
        }}
      >
        {/* Race Image */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage: `url(${raceImage})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center top',
            backgroundRepeat: 'no-repeat'
          }}
        />
        
        {/* Gradient Overlay */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'linear-gradient(to top, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.6) 30%, transparent 60%)'
          }}
        />
        
        {/* Linked Race Toggle Button */}
        {hasLinkedRace && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onToggleLinkedRace?.();
            }}
            style={{
              position: 'absolute',
              top: '15px',
              right: '15px',
              width: '50px',
              height: '50px',
              borderRadius: '50%',
              backgroundColor: 'rgba(255, 107, 53, 0.9)',
              border: '2px solid rgba(255, 255, 255, 0.4)',
              color: '#fff',
              fontSize: '20px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 10,
              boxShadow: '0 4px 15px rgba(0, 0, 0, 0.4)'
            }}
            title={`Switch to ${alternateRace?.name}`}
          >
            ⇄
          </button>
        )}
        
        {/* Race Info */}
        <div
          style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            padding: '20px',
            zIndex: 5
          }}
        >
          <h2
            style={{
              fontSize: '28px',
              fontWeight: 'bold',
              color: '#fff',
              marginBottom: '8px',
              textShadow: '0 2px 10px rgba(0, 0, 0, 0.8)'
            }}
          >
            {displayedRace.name}
          </h2>
          
          <p
            style={{
              fontSize: '14px',
              color: 'rgba(255, 255, 255, 0.8)',
              marginBottom: '15px',
              lineHeight: '1.5',
              display: '-webkit-box',
              WebkitLineClamp: showDetails ? 999 : 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden'
            }}
          >
            {displayedRace.description}
          </p>
          
          {/* Quick Stats */}
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '10px',
              marginBottom: '15px'
            }}
          >
            <StatBadge label="Speed" value={displayedRace.speed} />
            <StatBadge label="Size" value={displayedRace.size} />
          </div>
          
          {/* Select Button */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              onSelectRace(displayedRace);
            }}
            style={{
              width: '100%',
              padding: '15px 25px',
              backgroundColor: 'rgba(255, 107, 53, 0.9)',
              border: '2px solid rgba(255, 255, 255, 0.3)',
              borderRadius: '12px',
              color: '#fff',
              fontSize: '18px',
              fontWeight: '600',
              cursor: 'pointer',
              textTransform: 'uppercase',
              letterSpacing: '1px',
              transition: 'all 0.2s ease'
            }}
          >
            Select {displayedRace.name}
          </button>
        </div>
        
        {/* More Info Toggle */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            setShowDetails(!showDetails);
          }}
          style={{
            position: 'absolute',
            top: '15px',
            left: '15px',
            width: '40px',
            height: '40px',
            borderRadius: '50%',
            backgroundColor: 'rgba(0, 0, 0, 0.6)',
            border: '2px solid rgba(255, 255, 255, 0.3)',
            color: '#fff',
            fontSize: '18px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 10
          }}
          title={showDetails ? 'Hide details' : 'Show details'}
        >
          {showDetails ? '−' : '+'}
        </button>
      </div>
      
      {/* Swipe Hint */}
      <div
        style={{
          marginTop: '20px',
          color: 'rgba(255, 255, 255, 0.5)',
          fontSize: '14px',
          display: 'flex',
          alignItems: 'center',
          gap: '10px'
        }}
      >
        <span>←</span>
        <span>Swipe to browse</span>
        <span>→</span>
      </div>
    </div>
  );
}

// Small stat badge component
function StatBadge({ label, value }: { label: string; value: string }) {
  return (
    <div
      style={{
        backgroundColor: 'rgba(255, 255, 255, 0.15)',
        borderRadius: '8px',
        padding: '6px 12px',
        display: 'flex',
        alignItems: 'center',
        gap: '6px'
      }}
    >
      <span style={{ fontSize: '11px', color: 'rgba(255, 255, 255, 0.6)', textTransform: 'uppercase' }}>
        {label}
      </span>
      <span style={{ fontSize: '13px', color: '#fff', fontWeight: '500' }}>
        {value}
      </span>
    </div>
  );
}
