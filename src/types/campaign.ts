// Campaign Types

export interface Campaign {
  id: string
  name: string
  description: string | null
  image_url: string | null
  game_system: string
  invite_code: string
  is_public: boolean
  max_players: number
  created_at: string
  ruleset?: CampaignRuleset
}

export interface CampaignRuleset {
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

export const defaultRuleset: CampaignRuleset = {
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
