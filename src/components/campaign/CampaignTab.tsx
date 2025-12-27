'use client'

import { Campaign } from '@/types/campaign'
import CampaignCard from './CampaignCard'

interface CampaignTabProps {
  campaigns: Campaign[]
  isLoading: boolean
  isGameMaster: boolean
  onCampaignClick: (campaignId: string) => void
  onCreateClick: () => void
  onJoinClick: () => void
}

export default function CampaignTab({
  campaigns,
  isLoading,
  isGameMaster,
  onCampaignClick,
  onCreateClick,
  onJoinClick,
}: CampaignTabProps) {
  return (
    <div style={{
      backgroundColor: 'rgba(0, 0, 0, 0.7)',
      backdropFilter: 'blur(12px)',
      WebkitBackdropFilter: 'blur(12px)',
      borderRadius: '0 12px 12px 12px',
      padding: '24px',
      flex: 1,
      display: 'flex',
      flexDirection: 'column',
      minHeight: 0,
      border: '1px solid rgba(255, 255, 255, 0.1)',
      borderTop: '1px solid rgba(255, 255, 255, 0.15)',
    }}>
      {/* Header */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '20px',
      }}>
        <h2 style={{ fontSize: '24px', fontWeight: '600', color: 'white' }}>
          {isGameMaster ? 'My Campaigns' : 'Joined Campaigns'}
        </h2>
        
        {/* Action Button - Different for Player vs GM */}
        {!isGameMaster ? (
          <button
            onClick={onJoinClick}
            style={{
              padding: '10px 20px',
              borderRadius: '8px',
              border: 'none',
              background: 'linear-gradient(135deg, #10b981, #059669)',
              color: 'white',
              fontSize: '14px',
              fontWeight: '600',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              transition: 'transform 0.2s, box-shadow 0.2s',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-2px)'
              e.currentTarget.style.boxShadow = '0 4px 12px rgba(16, 185, 129, 0.4)'
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)'
              e.currentTarget.style.boxShadow = 'none'
            }}
          >
            <span>🔍</span>
            Join Campaign
          </button>
        ) : (
          <button
            onClick={onCreateClick}
            style={{
              padding: '10px 20px',
              borderRadius: '8px',
              border: 'none',
              background: 'linear-gradient(135deg, #f59e0b, #d97706)',
              color: 'white',
              fontSize: '14px',
              fontWeight: '600',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              transition: 'transform 0.2s, box-shadow 0.2s',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-2px)'
              e.currentTarget.style.boxShadow = '0 4px 12px rgba(245, 158, 11, 0.4)'
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)'
              e.currentTarget.style.boxShadow = 'none'
            }}
          >
            <span>+</span>
            Create New
          </button>
        )}
      </div>

      {/* Content */}
      {isLoading ? (
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '60px 20px',
          color: 'rgba(255, 255, 255, 0.5)',
        }}>
          Loading campaigns...
        </div>
      ) : campaigns.length > 0 ? (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
          gap: '20px',
        }}>
          {campaigns.map((campaign) => (
            <CampaignCard
              key={campaign.id}
              campaign={campaign}
              isGameMaster={isGameMaster}
              onClick={() => onCampaignClick(campaign.id)}
            />
          ))}
        </div>
      ) : (
        /* Empty State */
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '60px 20px',
          color: 'rgba(255, 255, 255, 0.5)',
        }}>
          <div style={{
            fontSize: '64px',
            marginBottom: '16px',
            opacity: 0.5,
          }}>
            🗺️
          </div>
          {!isGameMaster ? (
            <>
              <p style={{ fontSize: '18px', marginBottom: '8px' }}>
                No campaigns joined yet
              </p>
              <p style={{ fontSize: '14px' }}>
                Search for a campaign or use an invite code to join!
              </p>
            </>
          ) : (
            <>
              <p style={{ fontSize: '18px', marginBottom: '8px' }}>
                No campaigns yet
              </p>
              <p style={{ fontSize: '14px' }}>
                Create your first campaign to get started!
              </p>
            </>
          )}
        </div>
      )}
    </div>
  )
}
