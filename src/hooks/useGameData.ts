/**
 * Hook for fetching game data (races, classes, backgrounds, spells) from the backend API.
 * Replaces the need for static JSON files in /public/data/
 */

import { useState, useEffect, useCallback } from 'react'
import { 
  racesApi, 
  classesApi, 
  backgroundsApi, 
  spellsApi,
  Race,
  CharacterClass,
  Background,
  Cantrip,
  Spell
} from '../utils/api'

interface GameDataState {
  races: Race[]
  classes: CharacterClass[]
  backgrounds: Background[]
  cantrips: Cantrip[]
  spells: Spell[]
  isLoading: boolean
  error: string | null
}

interface UseGameDataReturn extends GameDataState {
  refetch: () => Promise<void>
  getRaceByName: (name: string) => Race | undefined
  getClassByName: (name: string) => CharacterClass | undefined
  getBackgroundByName: (name: string) => Background | undefined
  getCantripsForClass: (className: string) => Cantrip[]
  getSpellsForClass: (className: string) => Spell[]
}

export function useGameData(): UseGameDataReturn {
  const [state, setState] = useState<GameDataState>({
    races: [],
    classes: [],
    backgrounds: [],
    cantrips: [],
    spells: [],
    isLoading: true,
    error: null,
  })

  const fetchAllData = useCallback(async () => {
    setState(prev => ({ ...prev, isLoading: true, error: null }))
    
    try {
      const [races, classes, backgrounds, cantrips, spells] = await Promise.all([
        racesApi.getAll(),
        classesApi.getAll(),
        backgroundsApi.getAll(),
        spellsApi.getCantrips(),
        spellsApi.getAll(),
      ])

      setState({
        races,
        classes,
        backgrounds,
        cantrips,
        spells,
        isLoading: false,
        error: null,
      })
    } catch (err) {
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: err instanceof Error ? err.message : 'Failed to load game data',
      }))
    }
  }, [])

  useEffect(() => {
    fetchAllData()
  }, [fetchAllData])

  const getRaceByName = useCallback(
    (name: string) => state.races.find(r => r.name.toLowerCase() === name.toLowerCase()),
    [state.races]
  )

  const getClassByName = useCallback(
    (name: string) => state.classes.find(c => c.name.toLowerCase() === name.toLowerCase()),
    [state.classes]
  )

  const getBackgroundByName = useCallback(
    (name: string) => state.backgrounds.find(b => b.name.toLowerCase() === name.toLowerCase()),
    [state.backgrounds]
  )

  const getCantripsForClass = useCallback(
    (className: string) => state.cantrips.filter(c => 
      c.classes.map(cl => cl.toLowerCase()).includes(className.toLowerCase())
    ),
    [state.cantrips]
  )

  const getSpellsForClass = useCallback(
    (className: string) => state.spells.filter(s => 
      s.classes.map(cl => cl.toLowerCase()).includes(className.toLowerCase())
    ),
    [state.spells]
  )

  return {
    ...state,
    refetch: fetchAllData,
    getRaceByName,
    getClassByName,
    getBackgroundByName,
    getCantripsForClass,
    getSpellsForClass,
  }
}

// Individual hooks for specific data types

export function useRaces() {
  const [races, setRaces] = useState<Race[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    racesApi.getAll()
      .then(setRaces)
      .catch(err => setError(err.message))
      .finally(() => setIsLoading(false))
  }, [])

  return { races, isLoading, error }
}

export function useClasses() {
  const [classes, setClasses] = useState<CharacterClass[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    classesApi.getAll()
      .then(setClasses)
      .catch(err => setError(err.message))
      .finally(() => setIsLoading(false))
  }, [])

  return { classes, isLoading, error }
}

export function useBackgrounds() {
  const [backgrounds, setBackgrounds] = useState<Background[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    backgroundsApi.getAll()
      .then(setBackgrounds)
      .catch(err => setError(err.message))
      .finally(() => setIsLoading(false))
  }, [])

  return { backgrounds, isLoading, error }
}

export function useCantrips(className?: string) {
  const [cantrips, setCantrips] = useState<Cantrip[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const params = className ? { class_name: className } : undefined
    spellsApi.getCantrips(params)
      .then(setCantrips)
      .catch(err => setError(err.message))
      .finally(() => setIsLoading(false))
  }, [className])

  return { cantrips, isLoading, error }
}

export function useSpells(params?: { level?: string; school?: string; className?: string }) {
  const [spells, setSpells] = useState<Spell[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const apiParams = params ? {
      level: params.level,
      school: params.school,
      class_name: params.className,
    } : undefined
    
    spellsApi.getAll(apiParams)
      .then(setSpells)
      .catch(err => setError(err.message))
      .finally(() => setIsLoading(false))
  }, [params?.level, params?.school, params?.className])

  return { spells, isLoading, error }
}
