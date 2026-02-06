import { API_URL } from './constants'

// ============================================================================
// Base API Request Helper
// ============================================================================

export async function apiRequest<T = unknown>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  })

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}))
    throw new Error(errorData.detail || `API error: ${response.statusText}`)
  }

  return response.json()
}

// ============================================================================
// Type Definitions
// ============================================================================

export interface Subrace {
  id: number
  name: string
  description: string
  traits: string[]
  ability_bonus: string
  race_id: number
}

export interface Race {
  id: number
  name: string
  description: string
  traits: string[]
  ability_bonus: string
  speed: string
  languages: string[]
  size: string
  linked_race?: string
  is_linked_race_hidden?: boolean
  game_system: string
  subraces: Subrace[]
}

export interface Subclass {
  id: number
  name: string
  description: string
  icon?: string
  color?: string
  class_id: number
}

export interface CharacterClass {
  id: number
  name: string
  description: string
  short_description?: string
  hit_die: string
  primary_ability: string
  saving_throws: string
  cantrips_known: number
  spells_known: number
  subclasses: Subclass[]
}

export interface Background {
  id: number
  name: string
  description: string
  skill_proficiencies: string[]
  tool_proficiencies?: string[]
  languages?: number
  equipment: string
  feature: string
  feature_description: string
}

export interface Cantrip {
  id: number
  slug: string
  name: string
  school: string
  casting_time: string
  cantrip_range: string
  duration: string
  components?: string
  material?: string  // Specific material required if components include M
  element?: string  // Fire, Cold, Lightning, Acid, Poison, etc.
  ritual?: boolean
  description: string
  classes: string[]
  icon?: string
}

export interface Spell {
  id: number
  name: string
  level: string
  school: string
  casting_time: string
  spell_range: string
  duration: string
  description: string
  classes: string[]
  components?: string
  concentration?: boolean
  ritual?: boolean
}

export interface Character {
  id: number
  user_id: string
  name: string
  race_id?: number
  subrace_id?: number
  class_id?: number
  subclass_id?: number
  background_id?: number
  level: number
  experience: number
  strength: number
  dexterity: number
  constitution: number
  intelligence: number
  wisdom: number
  charisma: number
  hit_points: number
  max_hit_points: number
  armor_class: number
  proficiency_bonus: number
  equipment: Record<string, unknown>
  notes?: string
  portrait_url?: string
  created_at: string
  updated_at: string
}

export interface CharacterCreateInput {
  name: string
  race_id?: number
  subrace_id?: number
  class_id?: number
  subclass_id?: number
  background_id?: number
  level?: number
  strength?: number
  dexterity?: number
  constitution?: number
  intelligence?: number
  wisdom?: number
  charisma?: number
  hit_points?: number
  max_hit_points?: number
  armor_class?: number
  equipment?: Record<string, unknown>
  notes?: string
  portrait_url?: string
}

export interface MapData {
  id: number
  user_id: string
  name: string
  width: number
  height: number
  cell_size: number
  background_color?: string
  grid_color?: string
  show_grid: boolean
  cells: MapCell[]
  objects: MapObject[]
  walls: MapWall[]
  doors: MapDoor[]
  lights: MapLight[]
  created_at: string
  updated_at: string
}

export interface MapCell {
  id: number
  x: number
  y: number
  terrain_type: string
  tile_image?: string
  is_walkable: boolean
  elevation: number
}

export interface MapObject {
  id: number
  x: number
  y: number
  width: number
  height: number
  object_type: string
  image?: string
  rotation: number
  is_blocking: boolean
  properties: Record<string, unknown>
}

export interface MapWall {
  id: number
  x1: number
  y1: number
  x2: number
  y2: number
  wall_type: string
  blocks_movement: boolean
  blocks_sight: boolean
}

export interface MapDoor {
  id: number
  x: number
  y: number
  orientation: string
  is_open: boolean
  is_locked: boolean
  key_id?: string
}

export interface MapLight {
  id: number
  x: number
  y: number
  radius: number
  color: string
  intensity: number
  is_active: boolean
}

export interface MapCreateInput {
  name: string
  width: number
  height: number
  cell_size?: number
  background_color?: string
  grid_color?: string
  show_grid?: boolean
  cells?: Omit<MapCell, 'id'>[]
  objects?: Omit<MapObject, 'id'>[]
  walls?: Omit<MapWall, 'id'>[]
  doors?: Omit<MapDoor, 'id'>[]
  lights?: Omit<MapLight, 'id'>[]
}

// ============================================================================
// Races API
// ============================================================================

export const racesApi = {
  getAll: () => apiRequest<Race[]>('/api/races'),
  getById: (id: number) => apiRequest<Race>(`/api/races/${id}`),
  getByName: (name: string) => apiRequest<Race>(`/api/races/name/${encodeURIComponent(name)}`),
  getSubraces: (raceId: number) => apiRequest<Subrace[]>(`/api/races/${raceId}/subraces`),
}

// ============================================================================
// Classes API
// ============================================================================

export const classesApi = {
  getAll: () => apiRequest<CharacterClass[]>('/api/classes'),
  getById: (id: number) => apiRequest<CharacterClass>(`/api/classes/${id}`),
  getByName: (name: string) => apiRequest<CharacterClass>(`/api/classes/name/${encodeURIComponent(name)}`),
  getSubclasses: (classId: number) => apiRequest<Subclass[]>(`/api/classes/${classId}/subclasses`),
}

// ============================================================================
// Spells & Cantrips API
// ============================================================================

export const spellsApi = {
  // Spells
  getAll: (params?: { level?: string; school?: string; class_name?: string }) => {
    const searchParams = new URLSearchParams()
    if (params?.level) searchParams.set('level', params.level)
    if (params?.school) searchParams.set('school', params.school)
    if (params?.class_name) searchParams.set('class_name', params.class_name)
    const query = searchParams.toString()
    return apiRequest<Spell[]>(`/api/spells${query ? `?${query}` : ''}`)
  },
  getById: (id: number) => apiRequest<Spell>(`/api/spells/${id}`),
  
  // Cantrips
  getCantrips: (params?: { school?: string; class_name?: string }) => {
    const searchParams = new URLSearchParams()
    if (params?.school) searchParams.set('school', params.school)
    if (params?.class_name) searchParams.set('class_name', params.class_name)
    const query = searchParams.toString()
    return apiRequest<Cantrip[]>(`/api/spells/cantrips${query ? `?${query}` : ''}`)
  },
  getCantripById: (id: number) => apiRequest<Cantrip>(`/api/spells/cantrips/${id}`),
  getCantripBySlug: (slug: string) => apiRequest<Cantrip>(`/api/spells/cantrips/slug/${encodeURIComponent(slug)}`),
}

// ============================================================================
// Backgrounds API
// ============================================================================

export const backgroundsApi = {
  getAll: () => apiRequest<Background[]>('/api/backgrounds'),
  getById: (id: number) => apiRequest<Background>(`/api/backgrounds/${id}`),
  getByName: (name: string) => apiRequest<Background>(`/api/backgrounds/name/${encodeURIComponent(name)}`),
}

// ============================================================================
// Characters API
// ============================================================================

export const charactersApi = {
  getAll: (userId: string) => 
    apiRequest<Character[]>('/api/characters', {
      headers: { 'X-User-Id': userId }
    }),
  
  getById: (id: number, userId: string) => 
    apiRequest<Character>(`/api/characters/${id}`, {
      headers: { 'X-User-Id': userId }
    }),
  
  create: (data: CharacterCreateInput, userId: string) => 
    apiRequest<Character>('/api/characters', {
      method: 'POST',
      body: JSON.stringify(data),
      headers: { 'X-User-Id': userId }
    }),
  
  update: (id: number, data: Partial<CharacterCreateInput>, userId: string) => 
    apiRequest<Character>(`/api/characters/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
      headers: { 'X-User-Id': userId }
    }),
  
  delete: (id: number, userId: string) => 
    apiRequest<{ message: string }>(`/api/characters/${id}`, {
      method: 'DELETE',
      headers: { 'X-User-Id': userId }
    }),
  
  // Spell management
  addSpell: (characterId: number, spellId: number, userId: string) =>
    apiRequest<Character>(`/api/characters/${characterId}/spells/${spellId}`, {
      method: 'POST',
      headers: { 'X-User-Id': userId }
    }),
  
  removeSpell: (characterId: number, spellId: number, userId: string) =>
    apiRequest<Character>(`/api/characters/${characterId}/spells/${spellId}`, {
      method: 'DELETE',
      headers: { 'X-User-Id': userId }
    }),
  
  // Cantrip management
  addCantrip: (characterId: number, cantripId: number, userId: string) =>
    apiRequest<Character>(`/api/characters/${characterId}/cantrips/${cantripId}`, {
      method: 'POST',
      headers: { 'X-User-Id': userId }
    }),
  
  removeCantrip: (characterId: number, cantripId: number, userId: string) =>
    apiRequest<Character>(`/api/characters/${characterId}/cantrips/${cantripId}`, {
      method: 'DELETE',
      headers: { 'X-User-Id': userId }
    }),
}

// ============================================================================
// Maps API
// ============================================================================

export const mapsApi = {
  getAll: (userId: string) => 
    apiRequest<MapData[]>('/api/maps', {
      headers: { 'X-User-Id': userId }
    }),
  
  getById: (id: number, userId: string) => 
    apiRequest<MapData>(`/api/maps/${id}`, {
      headers: { 'X-User-Id': userId }
    }),
  
  create: (data: MapCreateInput, userId: string) => 
    apiRequest<MapData>('/api/maps', {
      method: 'POST',
      body: JSON.stringify(data),
      headers: { 'X-User-Id': userId }
    }),
  
  update: (id: number, data: Partial<MapCreateInput>, userId: string) => 
    apiRequest<MapData>(`/api/maps/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
      headers: { 'X-User-Id': userId }
    }),
  
  delete: (id: number, userId: string) => 
    apiRequest<{ message: string }>(`/api/maps/${id}`, {
      method: 'DELETE',
      headers: { 'X-User-Id': userId }
    }),
}

// ============================================================================
// Items API
// ============================================================================

export interface Item {
  id: number
  name: string
  description: string
  category: string
  rarity?: string
  weight?: number
  value?: number
  game?: string
}

export const itemsApi = {
  getAll: (params?: { category?: string; rarity?: string; game?: string }) => {
    const searchParams = new URLSearchParams()
    if (params?.category) searchParams.set('category', params.category)
    if (params?.rarity) searchParams.set('rarity', params.rarity)
    if (params?.game) searchParams.set('game', params.game)
    const query = searchParams.toString()
    return apiRequest<Item[]>(`/api/items${query ? `?${query}` : ''}`)
  },
  getById: (id: number) => apiRequest<Item>(`/api/items/${id}`),
  getByName: (name: string) => apiRequest<Item>(`/api/items/name/${encodeURIComponent(name)}`),
}

// ============================================================================
// Enemies API
// ============================================================================

export interface Enemy {
  id: number
  name: string
  enemy_type: string
  challenge_rating: string
  armor_class: string
  hit_points: string
  speed: string
  description: string
  game?: string
}

export const enemiesApi = {
  getAll: (params?: { cr?: string; type?: string; game?: string }) => {
    const searchParams = new URLSearchParams()
    if (params?.cr) searchParams.set('cr', params.cr)
    if (params?.type) searchParams.set('type', params.type)
    if (params?.game) searchParams.set('game', params.game)
    const query = searchParams.toString()
    return apiRequest<Enemy[]>(`/api/enemies${query ? `?${query}` : ''}`)
  },
  getById: (id: number) => apiRequest<Enemy>(`/api/enemies/${id}`),
  getByName: (name: string) => apiRequest<Enemy>(`/api/enemies/name/${encodeURIComponent(name)}`),
}

// ============================================================================
// Passives API
// ============================================================================

export interface Passive {
  id: number
  slug: string
  name: string
  description: string
  icon?: string
}

export const passivesApi = {
  getAll: () => apiRequest<Passive[]>('/api/passives'),
  getById: (id: number) => apiRequest<Passive>(`/api/passives/${id}`),
  getBySlug: (slug: string) => apiRequest<Passive>(`/api/passives/slug/${encodeURIComponent(slug)}`),
}
