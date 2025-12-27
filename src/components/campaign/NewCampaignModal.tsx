'use client'

import { useState, useRef } from 'react'
import { supabase } from '@/lib/supabaseClient'
import { GameSystem } from '@/context/GameContext'
import { CampaignRuleset, defaultRuleset } from '@/types/campaign'
import RulesetModal from './RulesetModal'

interface NewCampaignModalProps {
  isOpen: boolean
  onClose: () => void
  onCreated: () => void
  selectedGame: GameSystem
  userId: string
}

export default function NewCampaignModal({
  isOpen,
  onClose,
  onCreated,
  selectedGame,
  userId,
}: NewCampaignModalProps) {
  const [campaignName, setCampaignName] = useState('')
  const [description, setDescription] = useState('')
  const [isPublic, setIsPublic] = useState(false)
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const [ruleset, setRuleset] = useState<CampaignRuleset>(defaultRuleset)
  const [showRulesetModal, setShowRulesetModal] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setImageFile(file)
      const reader = new FileReader()
      reader.onloadend = () => {
        setImagePreview(reader.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleSubmit = async () => {
    if (!campaignName.trim()) {
      setError('Campaign name is required')
      return
    }

    setIsSubmitting(true)
    setError(null)

    try {
      let imageUrl = null

      // Upload image if provided
      if (imageFile) {
        const fileExt = imageFile.name.split('.').pop()
        const fileName = `${userId}/${Date.now()}.${fileExt}`
        const { error: uploadError } = await supabase.storage
          .from('images')
          .upload(`campaigns/${fileName}`, imageFile)

        if (uploadError) throw uploadError

        const { data: { publicUrl } } = supabase.storage
          .from('images')
          .getPublicUrl(`campaigns/${fileName}`)
        
        imageUrl = publicUrl
      }

      // Create campaign - try with ruleset first, fallback without if column doesn't exist
      const campaignData: Record<string, any> = {
        name: campaignName.trim(),
        description: description.trim() || null,
        image_url: imageUrl,
        game_system: selectedGame,
        owner_id: userId,
        is_public: isPublic,
      }

      // Try to include ruleset - will work after schema migration
      let { error: insertError } = await supabase
        .from('campaigns')
        .insert({ ...campaignData, ruleset: ruleset })

      // If ruleset column doesn't exist, retry without it
      if (insertError && insertError.message.includes('ruleset')) {
        const { error: retryError } = await supabase
          .from('campaigns')
          .insert(campaignData)
        insertError = retryError
      }

      if (insertError) throw insertError

      // Reset form
      resetForm()
      onCreated()
      onClose()
    } catch (err: any) {
      setError(err.message || 'Failed to create campaign')
    } finally {
      setIsSubmitting(false)
    }
  }

  const resetForm = () => {
    setCampaignName('')
    setDescription('')
    setIsPublic(false)
    setImageFile(null)
    setImagePreview(null)
    setRuleset(defaultRuleset)
    setError(null)
  }

  const handleClose = () => {
    if (!isSubmitting) {
      resetForm()
      onClose()
    }
  }

  if (!isOpen) return null

  const isDnD5e = selectedGame === 'Dungeons & Dragons 5e'

  return (
    <>
      {/* Main Modal Backdrop */}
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
        {/* Main Modal - Wide Rectangle Layout */}
        <div
          style={{
            backgroundColor: '#1a1a2e',
            borderRadius: '16px',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            width: '100%',
            maxWidth: '900px',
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
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <h2 style={{ fontSize: '22px', fontWeight: '600', color: 'white', margin: 0 }}>
                Create Campaign
              </h2>
              {/* Game System Badge */}
              <div
                style={{
                  padding: '4px 12px',
                  backgroundColor: 'rgba(245, 158, 11, 0.2)',
                  borderRadius: '20px',
                  color: '#f59e0b',
                  fontSize: '12px',
                  fontWeight: '600',
                }}
              >
                🎮 {selectedGame}
              </div>
            </div>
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

          {/* Body - Two Column Layout */}
          <div style={{ padding: '24px', display: 'flex', gap: '24px' }}>
            {/* Left Column - Campaign Image */}
            <div style={{ width: '320px', flexShrink: 0 }}>
              <label style={{ display: 'block', color: 'rgba(255, 255, 255, 0.7)', marginBottom: '8px', fontSize: '14px' }}>
                Campaign Image
              </label>
              <div
                onClick={() => fileInputRef.current?.click()}
                style={{
                  width: '100%',
                  height: '280px',
                  borderRadius: '12px',
                  border: '2px dashed rgba(255, 255, 255, 0.2)',
                  backgroundColor: 'rgba(255, 255, 255, 0.05)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  overflow: 'hidden',
                  backgroundImage: imagePreview ? `url(${imagePreview})` : 'none',
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = 'rgba(245, 158, 11, 0.5)'
                  e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.08)'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.2)'
                  e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)'
                }}
              >
                {!imagePreview && (
                  <>
                    <span style={{ fontSize: '48px', marginBottom: '8px', opacity: 0.5 }}>📷</span>
                    <span style={{ color: 'rgba(255, 255, 255, 0.5)', fontSize: '14px' }}>
                      Click to upload
                    </span>
                  </>
                )}
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                style={{ display: 'none' }}
              />
              {imagePreview && (
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    setImageFile(null)
                    setImagePreview(null)
                  }}
                  style={{
                    marginTop: '8px',
                    padding: '6px 12px',
                    background: 'rgba(255, 100, 100, 0.2)',
                    border: 'none',
                    borderRadius: '6px',
                    color: '#ff6464',
                    fontSize: '12px',
                    cursor: 'pointer',
                  }}
                >
                  Remove Image
                </button>
              )}
            </div>

            {/* Right Column - Form Fields */}
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {/* Campaign Name */}
              <div>
                <label style={{ display: 'block', color: 'rgba(255, 255, 255, 0.7)', marginBottom: '6px', fontSize: '14px' }}>
                  Campaign Name *
                </label>
                <input
                  type="text"
                  value={campaignName}
                  onChange={(e) => setCampaignName(e.target.value)}
                  placeholder="Enter campaign name..."
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    backgroundColor: 'rgba(255, 255, 255, 0.05)',
                    border: '1px solid rgba(255, 255, 255, 0.15)',
                    borderRadius: '8px',
                    color: 'white',
                    fontSize: '15px',
                    outline: 'none',
                    transition: 'border-color 0.2s',
                  }}
                  onFocus={(e) => e.currentTarget.style.borderColor = '#f59e0b'}
                  onBlur={(e) => e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.15)'}
                />
              </div>

              {/* Description */}
              <div style={{ flex: 1 }}>
                <label style={{ display: 'block', color: 'rgba(255, 255, 255, 0.7)', marginBottom: '6px', fontSize: '14px' }}>
                  Description
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe your campaign..."
                  style={{
                    width: '100%',
                    height: '100px',
                    padding: '12px 16px',
                    backgroundColor: 'rgba(255, 255, 255, 0.05)',
                    border: '1px solid rgba(255, 255, 255, 0.15)',
                    borderRadius: '8px',
                    color: 'white',
                    fontSize: '14px',
                    outline: 'none',
                    resize: 'none',
                    transition: 'border-color 0.2s',
                  }}
                  onFocus={(e) => e.currentTarget.style.borderColor = '#f59e0b'}
                  onBlur={(e) => e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.15)'}
                />
              </div>

              {/* Bottom Row - Toggle and Ruleset */}
              <div style={{ display: 'flex', gap: '12px', alignItems: 'stretch' }}>
                {/* Public/Private Toggle */}
                <div
                  style={{
                    flex: 1,
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '12px 16px',
                    backgroundColor: 'rgba(255, 255, 255, 0.05)',
                    borderRadius: '8px',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                  }}
                >
                  <div>
                    <div style={{ color: 'white', fontSize: '13px', fontWeight: '500' }}>
                      {isPublic ? '🌐 Public' : '🔒 Private'}
                    </div>
                    <div style={{ color: 'rgba(255, 255, 255, 0.5)', fontSize: '11px', marginTop: '2px' }}>
                      {isPublic ? 'Searchable by anyone' : 'Invite code only'}
                    </div>
                  </div>
                  <div
                    onClick={() => setIsPublic(!isPublic)}
                    style={{
                      width: '44px',
                      height: '24px',
                      backgroundColor: isPublic ? '#10b981' : 'rgba(255, 255, 255, 0.2)',
                      borderRadius: '12px',
                      cursor: 'pointer',
                      position: 'relative',
                      transition: 'background-color 0.3s',
                      flexShrink: 0,
                    }}
                  >
                    <div
                      style={{
                        position: 'absolute',
                        top: '2px',
                        left: isPublic ? '22px' : '2px',
                        width: '20px',
                        height: '20px',
                        backgroundColor: 'white',
                        borderRadius: '50%',
                        transition: 'left 0.3s',
                        boxShadow: '0 2px 4px rgba(0, 0, 0, 0.3)',
                      }}
                    />
                  </div>
                </div>

                {/* Ruleset Button */}
                <button
                  onClick={() => setShowRulesetModal(true)}
                  style={{
                    flex: 1,
                    padding: '12px 16px',
                    backgroundColor: 'rgba(139, 92, 246, 0.1)',
                    border: '1px solid rgba(139, 92, 246, 0.3)',
                    borderRadius: '8px',
                    color: '#a78bfa',
                    fontSize: '13px',
                    fontWeight: '600',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    transition: 'all 0.2s',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = 'rgba(139, 92, 246, 0.2)'
                    e.currentTarget.style.borderColor = 'rgba(139, 92, 246, 0.5)'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'rgba(139, 92, 246, 0.1)'
                    e.currentTarget.style.borderColor = 'rgba(139, 92, 246, 0.3)'
                  }}
                >
                  <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontSize: '16px' }}>⚙️</span>
                    Configure Ruleset
                  </span>
                  <span style={{ fontSize: '16px' }}>→</span>
                </button>
              </div>

              {/* Error Message */}
              {error && (
                <div
                  style={{
                    padding: '10px 14px',
                    backgroundColor: 'rgba(255, 100, 100, 0.1)',
                    border: '1px solid rgba(255, 100, 100, 0.3)',
                    borderRadius: '8px',
                    color: '#ff6464',
                    fontSize: '13px',
                  }}
                >
                  {error}
                </div>
              )}
            </div>
          </div>

          {/* Footer - Action Buttons */}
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
              disabled={isSubmitting}
              style={{
                padding: '12px 24px',
                backgroundColor: 'rgba(255, 255, 255, 0.1)',
                border: 'none',
                borderRadius: '8px',
                color: 'white',
                fontSize: '14px',
                fontWeight: '600',
                cursor: isSubmitting ? 'not-allowed' : 'pointer',
                opacity: isSubmitting ? 0.5 : 1,
                transition: 'background-color 0.2s',
              }}
              onMouseEnter={(e) => !isSubmitting && (e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.15)')}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.1)'}
            >
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              disabled={isSubmitting || !campaignName.trim()}
              style={{
                padding: '12px 32px',
                background: 'linear-gradient(135deg, #f59e0b, #d97706)',
                border: 'none',
                borderRadius: '8px',
                color: 'white',
                fontSize: '14px',
                fontWeight: '600',
                cursor: isSubmitting || !campaignName.trim() ? 'not-allowed' : 'pointer',
                opacity: isSubmitting || !campaignName.trim() ? 0.5 : 1,
                transition: 'transform 0.2s, box-shadow 0.2s',
              }}
              onMouseEnter={(e) => {
                if (!isSubmitting && campaignName.trim()) {
                  e.currentTarget.style.transform = 'translateY(-2px)'
                  e.currentTarget.style.boxShadow = '0 4px 12px rgba(245, 158, 11, 0.4)'
                }
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)'
                e.currentTarget.style.boxShadow = 'none'
              }}
            >
              {isSubmitting ? 'Creating...' : 'Create Campaign'}
            </button>
          </div>
        </div>
      </div>

      {/* Ruleset Modal */}
      <RulesetModal
        isOpen={showRulesetModal}
        onClose={() => setShowRulesetModal(false)}
        ruleset={ruleset}
        onRulesetChange={setRuleset}
        isDnD5e={isDnD5e}
      />
    </>
  )
}
