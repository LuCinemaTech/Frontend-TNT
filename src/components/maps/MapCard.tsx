'use client'

import { Map } from '@/types/map'

interface MapCardProps {
  map: Map
  onClick?: () => void
}

const mapTypeIcons: Record<string, string> = {
  city: '🏰',
  town: '🏘️',
  wilderness: '🌲',
  cave: '🕳️',
  dungeon: '⚔️',
  building: '🏛️',
}

const mapTypeColors: Record<string, string> = {
  city: '#f59e0b',
  town: '#22c55e',
  wilderness: '#10b981',
  cave: '#6b7280',
  dungeon: '#ef4444',
  building: '#8b5cf6',
}

export default function MapCard({ map, onClick }: MapCardProps) {
  const typeIcon = mapTypeIcons[map.type] || '🗺️'
  const typeColor = mapTypeColors[map.type] || '#f59e0b'

  return (
    <div
      onClick={onClick}
      style={{
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
        borderRadius: '12px',
        overflow: 'hidden',
        border: '1px solid rgba(255, 255, 255, 0.1)',
        cursor: 'pointer',
        transition: 'all 0.2s',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.borderColor = `${typeColor}80`
        e.currentTarget.style.transform = 'translateY(-4px)'
        e.currentTarget.style.boxShadow = `0 8px 24px rgba(0, 0, 0, 0.3)`
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.1)'
        e.currentTarget.style.transform = 'translateY(0)'
        e.currentTarget.style.boxShadow = 'none'
      }}
    >
      {/* Map Preview */}
      <div
        style={{
          height: '140px',
          backgroundColor: 'rgba(255, 255, 255, 0.1)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {map.image_url ? (
          <img
            src={map.image_url}
            alt={map.name}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
            }}
          />
        ) : (
          <span style={{ fontSize: '48px', opacity: 0.3 }}>🧭</span>
        )}
        
        {/* Map Type Badge */}
        <div
          style={{
            position: 'absolute',
            top: '10px',
            right: '10px',
            padding: '4px 10px',
            backgroundColor: `${typeColor}dd`,
            color: 'white',
            borderRadius: '20px',
            fontSize: '11px',
            fontWeight: '600',
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
            backdropFilter: 'blur(4px)',
            textTransform: 'capitalize',
          }}
        >
          {typeIcon} {map.type}
        </div>
      </div>
      
      {/* Map Info */}
      <div style={{ padding: '16px' }}>
        <h3 style={{
          color: 'white',
          fontSize: '16px',
          fontWeight: '600',
          margin: '0 0 8px 0',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
        }}>
          {map.name}
        </h3>
        
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          color: 'rgba(255, 255, 255, 0.5)',
          fontSize: '12px',
        }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            📅 {new Date(map.created_at).toLocaleDateString()}
          </span>
        </div>
      </div>
    </div>
  )
}
