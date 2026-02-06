export interface User {
  id: string
  email: string
  role?: 'gm' | 'player'
}

export interface Campaign {
  id: string
  name: string
  description: string
  gm_id: string
  created_at: string
  updated_at: string
}

export interface Character {
  id: string
  name: string
  class: string
  level: number
  player_id: string
  campaign_id: string
}

export interface Session {
  id: string
  campaign_id: string
  date: string
  notes: string
  participants: string[]
}

// Character Forge types
export * from './characterForge';

// Battle Map types
export * from './battleMap';

// Dice types
export * from './dice';
