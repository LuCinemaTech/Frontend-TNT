'use client'

import { useState } from 'react'

interface CreateNewMapModalProps {
  isOpen: boolean
  onClose: () => void
  onCreated: (mapData: { name: string; type: MapType }) => void
}

export type MapType = 'city' | 'town' | 'wilderness' | 'cave' | 'dungeon' | 'building'

const mapTypeOptions: { value: MapType; label: string; icon: string }[] = [
  { value: 'city', label: 'City', icon: '🏰' },
  { value: 'town', label: 'Town', icon: '🏘️' },
  { value: 'wilderness', label: 'Wilderness', icon: '🌲' },
  { value: 'cave', label: 'Cave', icon: '🕳️' },
  { value: 'dungeon', label: 'Dungeon', icon: '⚔️' },
  { value: 'building', label: 'Building', icon: '🏛️' },
]

export default function CreateNewMapModal({
  isOpen,
  onClose,
  onCreated,
}: CreateNewMapModalProps) {
  const [mapName, setMapName] = useState('')
  const [mapType, setMapType] = useState<MapType>('dungeon')
  const [isDropdownOpen, setIsDropdownOpen] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = () => {
    if (!mapName.trim()) {
      setError('Map name is required')
      return
    }

    onCreated({ name: mapName.trim(), type: mapType })
    resetForm()
    onClose()
  }

  const resetForm = () => {
    setMapName('')
    setMapType('dungeon')
    setError(null)
    setIsDropdownOpen(false)
  }

  const handleClose = () => {
    resetForm()
    onClose()
  }

  const selectedTypeOption = mapTypeOptions.find(opt => opt.value === mapType)

  if (!isOpen) return null

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1000,
        padding: '20px',
      }}
      onClick={handleClose}
    >
      <div
        style={{
          backgroundColor: '#1a1a2e',
          borderRadius: '16px',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          width: '100%',
          maxWidth: '480px',
          boxShadow: '0 20px 60px rgba(0, 0, 0, 0.5)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          style={{
            padding: '20px 24px',
            borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <h2 style={{ fontSize: '22px', fontWeight: '600', color: 'white', margin: 0 }}>
            Create New Map
          </h2>
          <button
            onClick={handleClose}
            style={{
              background: 'none',
              border: 'none',
              color: 'rgba(255, 255, 255, 0.5)',
              fontSize: '24px',
              cursor: 'pointer',
              padding: '4px',
              lineHeight: 1,
            }}
          >
            ✕
          </button>
        </div>

        {/* Body */}
        <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Map Name */}
          <div>
            <label style={{ display: 'block', color: 'rgba(255, 255, 255, 0.7)', marginBottom: '8px', fontSize: '14px' }}>
              Map Name *
            </label>
            <input
              type="text"
              value={mapName}
              onChange={(e) => {
                setMapName(e.target.value)
                setError(null)
              }}
              placeholder="Enter map name..."
              style={{
                width: '100%',
                padding: '12px 16px',
                backgroundColor: 'rgba(255, 255, 255, 0.05)',
                border: error ? '1px solid #ef4444' : '1px solid rgba(255, 255, 255, 0.15)',
                borderRadius: '8px',
                color: 'white',
                fontSize: '15px',
                outline: 'none',
                transition: 'border-color 0.2s',
                boxSizing: 'border-box',
              }}
              onFocus={(e) => {
                if (!error) e.currentTarget.style.borderColor = '#f59e0b'
              }}
              onBlur={(e) => {
                if (!error) e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.15)'
              }}
            />
            {error && (
              <p style={{ color: '#ef4444', fontSize: '12px', marginTop: '6px', margin: '6px 0 0 0' }}>
                {error}
              </p>
            )}
          </div>

          {/* Map Type Dropdown */}
          <div style={{ position: 'relative' }}>
            <label style={{ display: 'block', color: 'rgba(255, 255, 255, 0.7)', marginBottom: '8px', fontSize: '14px' }}>
              Map Type
            </label>
            <button
              type="button"
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              style={{
                width: '100%',
                padding: '12px 16px',
                backgroundColor: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid rgba(255, 255, 255, 0.15)',
                borderRadius: '8px',
                color: 'white',
                fontSize: '15px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                transition: 'border-color 0.2s',
                boxSizing: 'border-box',
              }}
              onMouseEnter={(e) => e.currentTarget.style.borderColor = '#f59e0b'}
              onMouseLeave={(e) => {
                if (!isDropdownOpen) e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.15)'
              }}
            >
              <span style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span style={{ fontSize: '18px' }}>{selectedTypeOption?.icon}</span>
                <span>{selectedTypeOption?.label}</span>
              </span>
              <span style={{ 
                transform: isDropdownOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                transition: 'transform 0.2s',
                fontSize: '12px',
                color: 'rgba(255, 255, 255, 0.5)',
              }}>
                ▼
              </span>
            </button>

            {/* Dropdown Menu */}
            {isDropdownOpen && (
              <div
                style={{
                  position: 'absolute',
                  top: 'calc(100% + 4px)',
                  left: 0,
                  right: 0,
                  backgroundColor: '#252542',
                  border: '1px solid rgba(255, 255, 255, 0.15)',
                  borderRadius: '8px',
                  overflow: 'hidden',
                  zIndex: 10,
                  boxShadow: '0 10px 30px rgba(0, 0, 0, 0.4)',
                }}
              >
                {mapTypeOptions.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => {
                      setMapType(option.value)
                      setIsDropdownOpen(false)
                    }}
                    style={{
                      width: '100%',
                      padding: '12px 16px',
                      backgroundColor: mapType === option.value ? 'rgba(245, 158, 11, 0.2)' : 'transparent',
                      border: 'none',
                      color: mapType === option.value ? '#f59e0b' : 'white',
                      fontSize: '15px',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                      transition: 'background-color 0.2s',
                      textAlign: 'left',
                    }}
                    onMouseEnter={(e) => {
                      if (mapType !== option.value) {
                        e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.1)'
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (mapType !== option.value) {
                        e.currentTarget.style.backgroundColor = 'transparent'
                      }
                    }}
                  >
                    <span style={{ fontSize: '18px' }}>{option.icon}</span>
                    <span>{option.label}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div
          style={{
            padding: '16px 24px',
            borderTop: '1px solid rgba(255, 255, 255, 0.1)',
            display: 'flex',
            justifyContent: 'flex-end',
            gap: '12px',
          }}
        >
          <button
            onClick={handleClose}
            style={{
              padding: '10px 20px',
              backgroundColor: 'transparent',
              border: '1px solid rgba(255, 255, 255, 0.2)',
              borderRadius: '8px',
              color: 'rgba(255, 255, 255, 0.7)',
              fontSize: '14px',
              fontWeight: '500',
              cursor: 'pointer',
              transition: 'all 0.2s',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.1)'
              e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.3)'
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'transparent'
              e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.2)'
            }}
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            style={{
              padding: '10px 24px',
              backgroundColor: '#f59e0b',
              border: 'none',
              borderRadius: '8px',
              color: 'black',
              fontSize: '14px',
              fontWeight: '600',
              cursor: 'pointer',
              transition: 'all 0.2s',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = '#fbbf24'
              e.currentTarget.style.transform = 'translateY(-1px)'
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = '#f59e0b'
              e.currentTarget.style.transform = 'translateY(0)'
            }}
          >
            Create Map
          </button>
        </div>
      </div>
    </div>
  )
}
