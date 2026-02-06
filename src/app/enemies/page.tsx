'use client';

import { useState, useEffect } from 'react';
import { useGame } from '@/context/GameContext';
import { enemiesApi } from '@/utils/api';

interface Enemy {
  name: string;
  type: string;
  cr: string;
  ac: string;
  hp: string;
  speed: string;
  description: string;
  game?: string;
}

interface EnemiesByCR {
  [cr: string]: Enemy[];
}

export default function EnemiesPage() {
  const { selectedGame } = useGame();
  const [enemiesByCR, setEnemiesByCR] = useState<EnemiesByCR>({});
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState('All');
  const [selectedEnemy, setSelectedEnemy] = useState<Enemy | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    enemiesApi.getAll()
      .then((data: any[]) => {
        // Group enemies by challenge rating
        const grouped: EnemiesByCR = {};
        data.forEach(enemy => {
          const cr = enemy.cr || enemy.challenge_rating || '0';
          if (!grouped[cr]) {
            grouped[cr] = [];
          }
          grouped[cr].push({
            name: enemy.name,
            type: enemy.enemy_type || enemy.type,
            cr: cr,
            ac: enemy.ac || enemy.armor_class,
            hp: enemy.hp || enemy.hit_points,
            speed: enemy.speed,
            description: enemy.description,
            game: enemy.game,
          });
        });
        setEnemiesByCR(grouped);
        setLoading(false);
      })
      .catch(error => {
        console.error('Error loading enemies:', error);
        setLoading(false);
      });
  }, []);

  // Get CR levels that have enemies for the selected game
  const getAvailableCRLevels = () => {
    const availableLevels: string[] = ['All'];
    
    Object.entries(enemiesByCR).forEach(([cr, enemies]) => {
      const hasEnemiesForGame = selectedGame === 'Tables & Tops' 
        ? enemies.length > 0 
        : enemies.some(enemy => enemy.game === selectedGame);
      
      if (hasEnemiesForGame) {
        availableLevels.push(cr);
      }
    });
    
    return availableLevels;
  };

  const crLevels = getAvailableCRLevels();

  // Reset to 'All' tab if current tab is no longer available
  useEffect(() => {
    if (!crLevels.includes(activeTab)) {
      setActiveTab('All');
    }
  }, [selectedGame, crLevels, activeTab]);

  const getFilteredEnemies = () => {
    let allEnemies: Enemy[] = [];
    
    if (activeTab === 'All') {
      Object.values(enemiesByCR).forEach(enemies => {
        allEnemies = [...allEnemies, ...enemies];
      });
    } else {
      allEnemies = enemiesByCR[activeTab] || [];
    }

    // Filter by game system
    if (selectedGame !== 'Tables & Tops') {
      allEnemies = allEnemies.filter(enemy => enemy.game === selectedGame);
    }

    if (searchTerm.trim() === '') {
      return allEnemies;
    }

    return allEnemies.filter(enemy =>
      enemy.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
  };

  const filteredEnemies = getFilteredEnemies();

  const getTypeColor = (type: string) => {
    const colors: { [key: string]: string } = {
      'Aberration': '#9932cc',
      'Beast': '#8b4513',
      'Celestial': '#ffd700',
      'Construct': '#708090',
      'Dragon': '#dc143c',
      'Elemental': '#00ced1',
      'Fey': '#32cd32',
      'Fiend': '#8b0000',
      'Giant': '#a0522d',
      'Humanoid': '#4682b4',
      'Monstrosity': '#ff6347',
      'Ooze': '#7cfc00',
      'Plant': '#228b22',
      'Undead': '#2f4f4f'
    };
    return colors[type] || '#888';
  };

  return (
    <div className="min-h-screen">
      <div className="py-8">
        <h1 className="text-4xl font-bold mb-6 text-center">Enemies</h1>
        
        <div className="flex justify-center" style={{ marginBottom: '20px' }}>
          <input
            type="text"
            placeholder="Search enemies..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ 
              backgroundColor: 'rgba(0, 0, 0, 0.8)',
              backdropFilter: 'blur(12px)',
              WebkitBackdropFilter: 'blur(12px)', 
              border: '1px solid rgba(255, 255, 255, 0.3)',
              borderRadius: '4px',
              padding: '18px 24px',
              width: '500px',
              color: '#fff',
              fontSize: '18px',
              outline: 'none'
            }}
          />
        </div>

        {loading ? (
          <div className="text-center">
            <p className="text-gray-300">Loading enemies...</p>
          </div>
        ) : (
          <>
            <div className="flex justify-center gap-4 mb-6 flex-wrap">
              {crLevels.map(cr => (
                <button
                  key={cr}
                  onClick={() => {
                    setActiveTab(cr);
                    setSelectedEnemy(null);
                  }}
                  style={{ 
                    backgroundColor: activeTab === cr ? 'rgba(0, 0, 0, 0.9)' : 'rgba(0, 0, 0, 0.6)',
                    backdropFilter: 'blur(12px)',
                    WebkitBackdropFilter: 'blur(12px)',
                    boxShadow: activeTab === cr ? 'inset 0 4px 12px rgba(0, 0, 0, 0.6), inset 0 1px 3px rgba(0, 0, 0, 0.4)' : 'none',
                    color: activeTab === cr ? '#fff' : 'rgba(255, 255, 255, 0.6)',
                    border: activeTab === cr ? '1px solid rgba(255, 255, 255, 0.3)' : '1px solid transparent',
                    borderRadius: '4px',
                    padding: '14px 28px',
                    fontSize: '16px',
                    cursor: 'pointer',
                    transition: 'all 0.2s'
                  }}
                >
                  {cr}
                </button>
              ))}
            </div>

            {/* Content Container - dark transparent */}
            <div style={{
              backgroundColor: 'rgba(0, 0, 0, 0.6)',
              borderRadius: '12px',
              padding: '20px',
              boxShadow: 'inset 0 4px 12px rgba(0, 0, 0, 0.6), inset 0 1px 3px rgba(0, 0, 0, 0.4), inset 0 0 0 1px rgba(0, 0, 0, 0.3)',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              maxWidth: '900px',
              margin: '0 auto',
            }}>
              <div className="mb-4 text-center">
                <p className="text-gray-400 text-sm">{filteredEnemies.length} enemies found</p>
              </div>

              <div className="flex flex-col items-center">
              {filteredEnemies.map((enemy, index) => (
                <div
                  key={index}
                  onClick={() => setSelectedEnemy(enemy)}
                  className="hover:scale-105 transition-all cursor-pointer w-[800px] flex"
                  style={{ 
                    backgroundColor: 'rgba(0, 0, 0, 0.8)',
                    backdropFilter: 'blur(12px)',
                    WebkitBackdropFilter: 'blur(12px)', 
                    marginBottom: '40px',
                    boxShadow: '0 8px 24px rgba(0, 0, 0, 0.7), 0 4px 8px rgba(0, 0, 0, 0.5)',
                    borderRadius: '8px',
                    padding: '20px',
                    gap: '20px'
                  }}
                >
                  <div 
                    className="flex-shrink-0 flex flex-col items-center justify-center"
                    style={{
                      width: '160px',
                      height: '160px',
                      backgroundColor: 'rgba(255, 255, 255, 0.05)',
                      border: `2px solid ${getTypeColor(enemy.type)}`,
                      borderRadius: '6px'
                    }}
                  >
                    <span style={{ fontSize: '48px' }}>👹</span>
                    <span className="text-white text-sm mt-2 font-semibold">CR {enemy.cr}</span>
                    <span style={{ color: getTypeColor(enemy.type), fontSize: '12px' }}>{enemy.type}</span>
                  </div>

                  <div className="flex-1 flex flex-col justify-between" style={{ gap: '12px' }}>
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="text-xl font-bold text-white leading-tight">{enemy.name}</h3>
                        <div className="flex gap-4 mt-1">
                          <p className="text-gray-400 text-xs">🛡 AC {enemy.ac}</p>
                          <p className="text-gray-400 text-xs">❤️ {enemy.hp}</p>
                          <p className="text-gray-400 text-xs">👟 {enemy.speed}</p>
                        </div>
                      </div>
                    </div>

                    <div 
                      style={{
                        backgroundColor: 'rgba(255, 255, 255, 0.05)',
                        border: '2px solid rgba(255, 255, 255, 0.2)',
                        borderRadius: '6px',
                        height: '90px',
                        overflow: 'auto',
                        padding: '12px'
                      }}
                    >
                      <p className="text-gray-300 text-xs leading-relaxed">{enemy.description}</p>
                    </div>
                  </div>
                </div>
              ))}
              </div>
            </div>

            {selectedEnemy && (
              <div
                className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center p-4 z-50"
                onClick={() => setSelectedEnemy(null)}
              >
                <div
                  className="rounded-lg shadow-xl max-w-2xl w-full max-h-[80vh] overflow-y-auto p-6"
                  style={{ backgroundColor: 'rgba(0, 0, 0, 0.95)', backdropFilter: 'blur(12px)', WebkitBackdropFilter: 'blur(12px)' }}
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h2 className="text-2xl font-bold text-white">{selectedEnemy.name}</h2>
                      <p style={{ color: getTypeColor(selectedEnemy.type) }} className="text-sm">
                        {selectedEnemy.type} • CR {selectedEnemy.cr}
                      </p>
                    </div>
                    <button
                      onClick={() => setSelectedEnemy(null)}
                      className="text-gray-300 hover:text-white text-3xl font-bold"
                    >
                      ×
                    </button>
                  </div>
                  <div className="grid grid-cols-3 gap-4 mb-4 text-sm">
                    <div>
                      <span className="text-gray-400">Armor Class:</span>
                      <p className="text-white">{selectedEnemy.ac}</p>
                    </div>
                    <div>
                      <span className="text-gray-400">Hit Points:</span>
                      <p className="text-white">{selectedEnemy.hp}</p>
                    </div>
                    <div>
                      <span className="text-gray-400">Speed:</span>
                      <p className="text-white">{selectedEnemy.speed}</p>
                    </div>
                  </div>
                  <p className="text-gray-200 whitespace-pre-wrap">{selectedEnemy.description}</p>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
