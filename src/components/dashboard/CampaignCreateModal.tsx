'use client'

import { useState, useRef } from 'react'
import { supabase } from '@/lib/supabaseClient'
import { GameSystem } from '@/context/GameContext'

interface CampaignRuleset {
  // D&D 5e specific
  dnd5eVersion: '2014' | '2024' | 'both'
  // General rules
  advancementType: 'experience' | 'milestone'
  multiclassEnabled: boolean
  featsEnabled: boolean
  leveledSpellsScale: boolean
  encumbranceEnabled: boolean
  digitalDiceRoll: boolean
  hpType: 'average' | 'rolled' | 'max'
  ignoreCoinWeight: boolean
}

interface CampaignCreateModalProps {
  isOpen: boolean
  onClose: () => void
  onCreated: () => void
  selectedGame: GameSystem
  userId: string
}

const defaultRuleset: CampaignRuleset = {
  dnd5eVersion: 'both',
  advancementType: 'milestone',
  multiclassEnabled: true,
  featsEnabled: true,
  leveledSpellsScale: true,
  encumbranceEnabled: false,
  digitalDiceRoll: true,
  hpType: 'average',
  ignoreCoinWeight: true,
}

export default function CampaignCreateModal({
  isOpen,
  onClose,
  onCreated,
  selectedGame,
  userId,
}: CampaignCreateModalProps) {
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
      setCampaignName('')
      setDescription('')
      setIsPublic(false)
      setImageFile(null)
      setImagePreview(null)
      setRuleset(defaultRuleset)
      
      onCreated()
      onClose()
    } catch (err: any) {
      setError(err.message || 'Failed to create campaign')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleClose = () => {
    if (!isSubmitting) {
      setCampaignName('')
      setDescription('')
      setIsPublic(false)
      setImageFile(null)
      setImagePreview(null)
      setRuleset(defaultRuleset)
      setError(null)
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

      {/* Ruleset Modal - Also Wide Rectangle */}
      {showRulesetModal && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.85)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1001,
            padding: '20px',
          }}
          onClick={() => setShowRulesetModal(false)}
        >
          <div
            style={{
              backgroundColor: '#1a1a2e',
              borderRadius: '16px',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              width: '100%',
              maxWidth: '800px',
              boxShadow: '0 20px 60px rgba(0, 0, 0, 0.5)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Ruleset Header */}
            <div
              style={{
                padding: '20px 24px',
                borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <h3 style={{ fontSize: '20px', fontWeight: '600', color: 'white', margin: 0 }}>
                ⚙️ Campaign Ruleset
              </h3>
              <button
                onClick={() => setShowRulesetModal(false)}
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

            {/* Ruleset Body - Two Column Layout */}
            <div style={{ padding: '24px', display: 'flex', gap: '24px' }}>
              {/* Left Column - Dropdowns */}
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {/* D&D 5e Version - Only show for D&D */}
                {isDnD5e && (
                  <div>
                    <label style={{ display: 'block', color: 'rgba(255, 255, 255, 0.7)', marginBottom: '8px', fontSize: '14px' }}>
                      D&D 5e Rules Version
                    </label>
                    <select
                      value={ruleset.dnd5eVersion}
                      onChange={(e) => setRuleset({ ...ruleset, dnd5eVersion: e.target.value as '2014' | '2024' | 'both' })}
                      style={{
                        width: '100%',
                        padding: '12px 16px',
                        backgroundColor: 'rgba(255, 255, 255, 0.05)',
                        border: '1px solid rgba(255, 255, 255, 0.15)',
                        borderRadius: '8px',
                        color: 'white',
                        fontSize: '14px',
                        outline: 'none',
                        cursor: 'pointer',
                      }}
                    >
                      <option value="2014" style={{ backgroundColor: '#1a1a2e' }}>2014 Rules</option>
                      <option value="2024" style={{ backgroundColor: '#1a1a2e' }}>2024 Rules</option>
                      <option value="both" style={{ backgroundColor: '#1a1a2e' }}>Both (2014 & 2024)</option>
                    </select>
                  </div>
                )}

                {/* Advancement Type */}
                <div>
                  <label style={{ display: 'block', color: 'rgba(255, 255, 255, 0.7)', marginBottom: '8px', fontSize: '14px' }}>
                    Advancement Type
                  </label>
                  <div style={{ display: 'flex', gap: '12px' }}>
                    <button
                      onClick={() => setRuleset({ ...ruleset, advancementType: 'experience' })}
                      style={{
                        flex: 1,
                        padding: '12px',
                        backgroundColor: ruleset.advancementType === 'experience' ? 'rgba(245, 158, 11, 0.2)' : 'rgba(255, 255, 255, 0.05)',
                        border: `1px solid ${ruleset.advancementType === 'experience' ? '#f59e0b' : 'rgba(255, 255, 255, 0.15)'}`,
                        borderRadius: '8px',
                        color: ruleset.advancementType === 'experience' ? '#f59e0b' : 'rgba(255, 255, 255, 0.7)',
                        fontSize: '13px',
                        fontWeight: '500',
                        cursor: 'pointer',
                        transition: 'all 0.2s',
                      }}
                    >
                      📊 Experience
                    </button>
                    <button
                      onClick={() => setRuleset({ ...ruleset, advancementType: 'milestone' })}
                      style={{
                        flex: 1,
                        padding: '12px',
                        backgroundColor: ruleset.advancementType === 'milestone' ? 'rgba(245, 158, 11, 0.2)' : 'rgba(255, 255, 255, 0.05)',
                        border: `1px solid ${ruleset.advancementType === 'milestone' ? '#f59e0b' : 'rgba(255, 255, 255, 0.15)'}`,
                        borderRadius: '8px',
                        color: ruleset.advancementType === 'milestone' ? '#f59e0b' : 'rgba(255, 255, 255, 0.7)',
                        fontSize: '13px',
                        fontWeight: '500',
                        cursor: 'pointer',
                        transition: 'all 0.2s',
                      }}
                    >
                      🏔️ Milestone
                    </button>
                  </div>
                </div>

                {/* HP Type */}
                <div>
                  <label style={{ display: 'block', color: 'rgba(255, 255, 255, 0.7)', marginBottom: '8px', fontSize: '14px' }}>
                    Hit Points Type
                  </label>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    {[
                      { value: 'average', label: '📊 Average' },
                      { value: 'rolled', label: '🎲 Rolled' },
                      { value: 'max', label: '💪 Max' },
                    ].map((option) => (
                      <button
                        key={option.value}
                        onClick={() => setRuleset({ ...ruleset, hpType: option.value as 'average' | 'rolled' | 'max' })}
                        style={{
                          flex: 1,
                          padding: '12px 8px',
                          backgroundColor: ruleset.hpType === option.value ? 'rgba(245, 158, 11, 0.2)' : 'rgba(255, 255, 255, 0.05)',
                          border: `1px solid ${ruleset.hpType === option.value ? '#f59e0b' : 'rgba(255, 255, 255, 0.15)'}`,
                          borderRadius: '8px',
                          color: ruleset.hpType === option.value ? '#f59e0b' : 'rgba(255, 255, 255, 0.7)',
                          fontSize: '12px',
                          fontWeight: '500',
                          cursor: 'pointer',
                          transition: 'all 0.2s',
                        }}
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right Column - Toggle Options */}
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <ToggleOption
                  label="Multiclassing"
                  description="Multiple classes allowed"
                  icon="🔀"
                  enabled={ruleset.multiclassEnabled}
                  onToggle={() => setRuleset({ ...ruleset, multiclassEnabled: !ruleset.multiclassEnabled })}
                />
                <ToggleOption
                  label="Feats"
                  description="Allow feats"
                  icon="⭐"
                  enabled={ruleset.featsEnabled}
                  onToggle={() => setRuleset({ ...ruleset, featsEnabled: !ruleset.featsEnabled })}
                />
                <ToggleOption
                  label="Leveled Spells Scale"
                  description="Spell damage scales"
                  icon="📈"
                  enabled={ruleset.leveledSpellsScale}
                  onToggle={() => setRuleset({ ...ruleset, leveledSpellsScale: !ruleset.leveledSpellsScale })}
                />
                <ToggleOption
                  label="Encumbrance"
                  description="Track carry weight"
                  icon="⚖️"
                  enabled={ruleset.encumbranceEnabled}
                  onToggle={() => setRuleset({ ...ruleset, encumbranceEnabled: !ruleset.encumbranceEnabled })}
                />
                <ToggleOption
                  label="Digital Dice"
                  description="Built-in dice roller"
                  icon="🎲"
                  enabled={ruleset.digitalDiceRoll}
                  onToggle={() => setRuleset({ ...ruleset, digitalDiceRoll: !ruleset.digitalDiceRoll })}
                />
                <ToggleOption
                  label="Ignore Coin Weight"
                  description="Coins are weightless"
                  icon="🪙"
                  enabled={ruleset.ignoreCoinWeight}
                  onToggle={() => setRuleset({ ...ruleset, ignoreCoinWeight: !ruleset.ignoreCoinWeight })}
                />
              </div>
            </div>

            {/* Ruleset Footer */}
            <div
              style={{
                padding: '16px 24px',
                borderTop: '1px solid rgba(255, 255, 255, 0.1)',
                display: 'flex',
                justifyContent: 'flex-end',
              }}
            >
              <button
                onClick={() => setShowRulesetModal(false)}
                style={{
                  padding: '12px 32px',
                  background: 'linear-gradient(135deg, #8b5cf6, #7c3aed)',
                  border: 'none',
                  borderRadius: '8px',
                  color: 'white',
                  fontSize: '14px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  transition: 'transform 0.2s, box-shadow 0.2s',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-2px)'
                  e.currentTarget.style.boxShadow = '0 4px 12px rgba(139, 92, 246, 0.4)'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)'
                  e.currentTarget.style.boxShadow = 'none'
                }}
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

// Toggle Option Component - Compact version
function ToggleOption({
  label,
  description,
  icon,
  enabled,
  onToggle,
}: {
  label: string
  description: string
  icon: string
  enabled: boolean
  onToggle: () => void
}) {
  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '10px 14px',
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
        borderRadius: '8px',
        border: '1px solid rgba(255, 255, 255, 0.1)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <span style={{ fontSize: '16px' }}>{icon}</span>
        <div>
          <div style={{ color: 'white', fontSize: '13px', fontWeight: '500' }}>{label}</div>
          <div style={{ color: 'rgba(255, 255, 255, 0.5)', fontSize: '10px' }}>{description}</div>
        </div>
      </div>
      <div
        onClick={onToggle}
        style={{
          width: '40px',
          height: '22px',
          backgroundColor: enabled ? '#10b981' : 'rgba(255, 255, 255, 0.2)',
          borderRadius: '11px',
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
            left: enabled ? '20px' : '2px',
            width: '18px',
            height: '18px',
            backgroundColor: 'white',
            borderRadius: '50%',
            transition: 'left 0.3s',
            boxShadow: '0 2px 4px rgba(0, 0, 0, 0.3)',
          }}
        />
      </div>
    </div>
  )
}
