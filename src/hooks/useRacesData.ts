'use client';

import { useState, useEffect } from 'react';
import { Race, RacesByGame } from '@/types/characterForge';

interface UseRacesDataOptions {
  selectedGame: string;
}

interface UseRacesDataReturn {
  races: Race[];
  loading: boolean;
  error: string | null;
}

export function useRacesData({ selectedGame }: UseRacesDataOptions): UseRacesDataReturn {
  const [races, setRaces] = useState<Race[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    setError(null);
    
    fetch('/data/races.json')
      .then(response => {
        if (!response.ok) {
          throw new Error('Failed to load races data');
        }
        return response.json();
      })
      .then((data: RacesByGame) => {
        const gameKey = selectedGame === 'Tables & Tops' ? 'Dungeons & Dragons 5e' : selectedGame;
        setRaces(data[gameKey] || []);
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
