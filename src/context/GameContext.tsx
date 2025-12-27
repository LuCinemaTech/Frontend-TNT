'use client';

import { createContext, useContext, useState, ReactNode, useEffect } from 'react';

export type GameSystem = 'Tables & Tops' | 'Dungeons & Dragons 5e' | 'Pathfinder' | 'Daggerheart';

interface GameContextType {
  selectedGame: GameSystem;
  setSelectedGame: (game: GameSystem) => void;
  isLoaded: boolean;
}

const GameContext = createContext<GameContextType | undefined>(undefined);

export function GameProvider({ children }: { children: ReactNode }) {
  const [selectedGame, setSelectedGameState] = useState<GameSystem>('Tables & Tops');
  const [isLoaded, setIsLoaded] = useState(false);

  // Load saved game from localStorage on mount
  useEffect(() => {
    const savedGame = localStorage.getItem('selectedGame') as GameSystem | null;
    if (savedGame && ['Tables & Tops', 'Dungeons & Dragons 5e', 'Pathfinder', 'Daggerheart'].includes(savedGame)) {
      setSelectedGameState(savedGame);
    }
    setIsLoaded(true);
  }, []);

  // Wrapper to save to localStorage when game changes
  const setSelectedGame = (game: GameSystem) => {
    setSelectedGameState(game);
    localStorage.setItem('selectedGame', game);
  };

  return (
    <GameContext.Provider value={{ selectedGame, setSelectedGame, isLoaded }}>
      {children}
    </GameContext.Provider>
  );
}

export function useGame() {
  const context = useContext(GameContext);
  if (context === undefined) {
    throw new Error('useGame must be used within a GameProvider');
  }
  return context;
}
