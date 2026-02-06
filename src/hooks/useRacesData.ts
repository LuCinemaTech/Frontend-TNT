'use client';

import { useState, useEffect } from 'react';
import { Race } from '@/types/characterForge';
import { racesApi, Race as ApiRace } from '@/utils/api';

interface UseRacesDataOptions {
  selectedGame: string;
}

interface UseRacesDataReturn {
  races: Race[];
  loading: boolean;
  error: string | null;
}

// Transform API race to frontend Race type
function transformRace(apiRace: ApiRace): Race {
  return {
    name: apiRace.name,
    description: apiRace.description,
    traits: apiRace.traits,
    abilityBonus: apiRace.ability_bonus,
    speed: apiRace.speed,
    languages: apiRace.languages,
    size: apiRace.size,
    linkedRace: apiRace.linked_race,
    isLinkedRaceHidden: apiRace.is_linked_race_hidden,
    subraces: apiRace.subraces.map(sr => ({
      name: sr.name,
      description: sr.description,
      traits: sr.traits,
      abilityBonus: sr.ability_bonus,
    })),
  };
}

export function useRacesData({ selectedGame }: UseRacesDataOptions): UseRacesDataReturn {
  const [races, setRaces] = useState<Race[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    setError(null);
    
    racesApi.getAll()
      .then((apiRaces) => {
        // Filter by game system if needed
        const gameKey = selectedGame === 'Tables & Tops' ? 'Dungeons & Dragons 5e' : selectedGame;
        const filteredRaces = apiRaces.filter(r => r.game_system === gameKey);
        setRaces(filteredRaces.map(transformRace));
        setLoading(false);
      })
      .catch(err => {
        console.error('Error loading races:', err);
        setError(err.message);
        setLoading(false);
      });
  }, [selectedGame]);

  return { races, loading, error };
}

