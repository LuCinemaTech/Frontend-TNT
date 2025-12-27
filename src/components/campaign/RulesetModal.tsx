'use client'

import { CampaignRuleset } from '@/types/campaign'

interface RulesetModalProps {
  isOpen: boolean
  onClose: () => void
  ruleset: CampaignRuleset
  onRulesetChange: (ruleset: CampaignRuleset) => void
  isDnD5e: boolean
}

export default function RulesetModal({
  isOpen,
  onClose,
  ruleset,
  onRulesetChange,
  isDnD5e,
}: RulesetModalProps) {
  if (!isOpen) return null

  return (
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
      onClick={onClose}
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
          <h3 style={{ fontSize: '20px', fontWeight: '600', color: 'white', margin: 0 }}>
            ⚙️ Campaign Ruleset
          </h3>
          <button
            onClick={onClose}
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
                  onChange={(e) => onRulesetChange({ ...ruleset, dnd5eVersion: e.target.value as '2014' | '2024' | 'both' })}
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
                  onClick={() => onRulesetChange({ ...ruleset, advancementType: 'experience' })}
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
                  onClick={() => onRulesetChange({ ...ruleset, advancementType: 'milestone' })}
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
                    onClick={() => onRulesetChange({ ...ruleset, hpType: option.value as 'average' | 'rolled' | 'max' })}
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
              onToggle={() => onRulesetChange({ ...ruleset, multiclassEnabled: !ruleset.multiclassEnabled })}
            />
            <ToggleOption
              label="Feats"
              description="Allow feats"
              icon="⭐"
              enabled={ruleset.featsEnabled}
              onToggle={() => onRulesetChange({ ...ruleset, featsEnabled: !ruleset.featsEnabled })}
            />
            <ToggleOption
              label="Leveled Spells Scale"
              description="Spell damage scales"
              icon="📈"
              enabled={ruleset.leveledSpellsScale}
              onToggle={() => onRulesetChange({ ...ruleset, leveledSpellsScale: !ruleset.leveledSpellsScale })}
            />
            <ToggleOption
              label="Encumbrance"
              description="Track carry weight"
              icon="⚖️"
              enabled={ruleset.encumbranceEnabled}
              onToggle={() => onRulesetChange({ ...ruleset, encumbranceEnabled: !ruleset.encumbranceEnabled })}
            />
            <ToggleOption
              label="Digital Dice"
              description="Built-in dice roller"
              icon="🎲"
              enabled={ruleset.digitalDiceRoll}
              onToggle={() => onRulesetChange({ ...ruleset, digitalDiceRoll: !ruleset.digitalDiceRoll })}
            />
            <ToggleOption
              label="Ignore Coin Weight"
              description="Coins are weightless"
              icon="🪙"
              enabled={ruleset.ignoreCoinWeight}
              onToggle={() => onRulesetChange({ ...ruleset, ignoreCoinWeight: !ruleset.ignoreCoinWeight })}
            />
          </div>
        </div>

        {/* Footer */}
        <div
          style={{
            padding: '16px 24px',
            borderTop: '1px solid rgba(255, 255, 255, 0.1)',
            display: 'flex',
            justifyContent: 'flex-end',
          }}
        >
          <button
            onClick={onClose}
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
  )
}

// Toggle Option Component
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
