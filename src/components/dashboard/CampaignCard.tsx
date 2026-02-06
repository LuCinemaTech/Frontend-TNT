'use client'

interface Campaign {
  id: string
  name: string
  description: string | null
  image_url: string | null
  game_system: string
  invite_code: string
  is_public: boolean
  max_players: number
  created_at: string
}

interface CampaignCardProps {
  campaign: Campaign
  isGameMaster: boolean
  onClick?: () => void
}

export default function CampaignCard({ campaign, isGameMaster, onClick }: CampaignCardProps) {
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
        e.currentTarget.style.borderColor = 'rgba(245, 158, 11, 0.5)'
        e.currentTarget.style.transform = 'translateY(-4px)'
        e.currentTarget.style.boxShadow = '0 8px 24px rgba(0, 0, 0, 0.3)'
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.1)'
        e.currentTarget.style.transform = 'translateY(0)'
        e.currentTarget.style.boxShadow = 'none'
      }}
    >
      {/* Campaign Image */}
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
        {campaign.image_url ? (
          <img
            src={campaign.image_url}
            alt={campaign.name}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
            }}
          />
        ) : (
          <span style={{ fontSize: '48px', opacity: 0.3 }}>🗺️</span>
        )}
        
        {/* Public/Private Badge */}
        <div
          style={{
            position: 'absolute',
            top: '10px',
            right: '10px',
            padding: '4px 10px',
            backgroundColor: campaign.is_public 
              ? 'rgba(16, 185, 129, 0.9)' 
              : 'rgba(0, 0, 0, 0.7)',
            color: 'white',
            borderRadius: '20px',
            fontSize: '11px',
            fontWeight: '600',
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
            backdropFilter: 'blur(4px)',
          }}
        >
          {campaign.is_public ? '🌐 Public' : '🔒 Private'}
        </div>
      </div>
      
      {/* Campaign Info */}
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
          {campaign.name}
        </h3>
        
        {campaign.description ? (
          <p style={{
            color: 'rgba(255, 255, 255, 0.5)',
            fontSize: '13px',
            margin: '0 0 12px 0',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            lineHeight: '1.4',
            minHeight: '36px',
          }}>
            {campaign.description}
          </p>
        ) : (
          <p style={{
            color: 'rgba(255, 255, 255, 0.3)',
            fontSize: '13px',
            fontStyle: 'italic',
            margin: '0 0 12px 0',
            minHeight: '36px',
          }}>
            No description
          </p>
        )}
        
        {/* Footer */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginTop: '12px',
          paddingTop: '12px',
          borderTop: '1px solid rgba(255, 255, 255, 0.1)',
        }}>
          {/* Game System Badge */}
          <span style={{
            fontSize: '11px',
            color: getGameSystemColor(campaign.game_system),
            padding: '4px 10px',
            backgroundColor: getGameSystemBgColor(campaign.game_system),
            borderRadius: '6px',
            fontWeight: '500',
          }}>
            {campaign.game_system === 'Dungeons & Dragons 5e' ? 'D&D 5e' : campaign.game_system}
          </span>
          
          {/* Invite Code (GM only) */}
          {isGameMaster && (
            <span
              style={{
                fontSize: '11px',
                color: '#f59e0b',
                fontFamily: 'monospace',
                padding: '4px 8px',
                backgroundColor: 'rgba(245, 158, 11, 0.1)',
                borderRadius: '4px',
                cursor: 'pointer',
              }}
              onClick={(e) => {
                e.stopPropagation()
                navigator.clipboard.writeText(campaign.invite_code)
              }}
              title="Click to copy invite code"
            >
              📋 {campaign.invite_code}
            </span>
          )}
        </div>
      </div>
    </div>
  )
}

// Helper functions for game system colors
function getGameSystemColor(gameSystem: string): string {
  switch (gameSystem) {
    case 'Dungeons & Dragons 5e':
      return '#ef4444' // red
    case 'Pathfinder':
      return '#3b82f6' // blue
    case 'Daggerheart':
      return '#8b5cf6' // purple
    case 'Tables & Tops':
    default:
      return '#f59e0b' // amber
  }
}

function getGameSystemBgColor(gameSystem: string): string {
  switch (gameSystem) {
    case 'Dungeons & Dragons 5e':
      return 'rgba(239, 68, 68, 0.15)'
    case 'Pathfinder':
      return 'rgba(59, 130, 246, 0.15)'
    case 'Daggerheart':
      return 'rgba(139, 92, 246, 0.15)'
    case 'Tables & Tops':
    default:
      return 'rgba(245, 158, 11, 0.15)'
  }
}
