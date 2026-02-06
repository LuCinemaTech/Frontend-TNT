'use client';

import { useState, useEffect } from 'react';
import { useGame } from '@/context/GameContext';
import { spellsApi } from '@/utils/api';

interface Spell {
  name: string;
  level: string;
  school: string;
  castingTime: string;
  range: string;
  duration: string;
  description: string;
  game?: string;
}

interface SpellsByLevel {
  [level: string]: Spell[];
}

export default function SpellsPage() {
  const { selectedGame } = useGame();
  const [spellsByLevel, setSpellsByLevel] = useState<SpellsByLevel>({});
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState('All');
  const [selectedSpell, setSelectedSpell] = useState<Spell | null>(null);
  const [loading, setLoading] = useState(true);

  // Load spells data from API on mount
  useEffect(() => {
    spellsApi.getAll()
      .then(apiSpells => {
        // Group spells by level
        const grouped: SpellsByLevel = {};
        for (const spell of apiSpells) {
          const level = spell.level || 'Cantrip';
          if (!grouped[level]) {
            grouped[level] = [];
          }
          grouped[level].push({
            name: spell.name,
            level: spell.level,
            school: spell.school,
            castingTime: spell.casting_time,
            range: spell.spell_range,
            duration: spell.duration,
            description: spell.description,
          });
        }
        setSpellsByLevel(grouped);
        setLoading(false);
      })
      .catch(error => {
        console.error('Error loading spells:', error);
        setLoading(false);
      });
  }, []);

  // Get levels that have spells for the selected game
  const getAvailableLevels = () => {
    const availableLevels: string[] = ['All'];
    
    Object.entries(spellsByLevel).forEach(([level, spells]) => {
      const hasSpellsForGame = selectedGame === 'Tables & Tops' 
        ? spells.length > 0 
        : spells.some(spell => spell.game === selectedGame);
      
      if (hasSpellsForGame) {
        availableLevels.push(level);
      }
    });
    
    return availableLevels;
  };

  const levels = getAvailableLevels();

  // Reset to 'All' tab if current tab is no longer available
  useEffect(() => {
    if (!levels.includes(activeTab)) {
      setActiveTab('All');
    }
  }, [selectedGame, levels, activeTab]);

  // Get filtered spells based on active tab, search, and game
  const getFilteredSpells = () => {
    let allSpells: Spell[] = [];
    
    if (activeTab === 'All') {
      // Combine all spells from all levels
      Object.values(spellsByLevel).forEach(spells => {
        allSpells = [...allSpells, ...spells];
      });
    } else {
      allSpells = spellsByLevel[activeTab] || [];
    }

    // Filter by game system
    if (selectedGame !== 'Tables & Tops') {
      allSpells = allSpells.filter(spell => spell.game === selectedGame);
    }

    if (searchTerm.trim() === '') {
      return allSpells;
    }

    return allSpells.filter(spell =>
      spell.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
  };

  const filteredSpells = getFilteredSpells();

  // Get school color
  const getSchoolColor = (school: string) => {
    const colors: { [key: string]: string } = {
      'Abjuration': '#4a9eff',
      'Conjuration': '#ffd700',
      'Abjuration': '#ffffff',
      'Conjuration': '#60a5fa',
      'Divination': '#c0c0c0',
      'Enchantment': '#ff69b4',
      'Evocation': '#ff4500',
      'Illusion': '#9932cc',
      'Necromancy': '#a7f3d0',
      'Transmutation': '#ff8c00'
    };
    return colors[school] || '#888';
  };

  return (
    <div className="min-h-screen">
      <div className="py-8">
        <h1 className="text-4xl font-bold mb-6 text-center">Spells</h1>
        
        {/* Search Bar */}
        <div className="flex justify-center" style={{ marginBottom: '20px' }}>
          <input
            type="text"
            placeholder="Search spells..."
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
            <p className="text-gray-300">Loading spells...</p>
          </div>
        ) : (
          <>
            {/* Tabs */}
            <div className="flex justify-center gap-4 mb-6 flex-wrap">
              {levels.map(level => (
                <button
                  key={level}
                  onClick={() => {
                    setActiveTab(level);
                    setSelectedSpell(null);
                  }}
                  style={{ 
                    backgroundColor: activeTab === level ? 'rgba(0, 0, 0, 0.9)' : 'rgba(0, 0, 0, 0.6)',
                    backdropFilter: 'blur(12px)',
                    WebkitBackdropFilter: 'blur(12px)',
                    boxShadow: activeTab === level ? 'inset 0 4px 12px rgba(0, 0, 0, 0.6), inset 0 1px 3px rgba(0, 0, 0, 0.4)' : 'none',
                    color: activeTab === level ? '#fff' : 'rgba(255, 255, 255, 0.6)',
                    border: activeTab === level ? '1px solid rgba(255, 255, 255, 0.3)' : '1px solid transparent',
                    borderRadius: '4px',
                    padding: '14px 28px',
                    fontSize: '16px',
                    cursor: 'pointer',
                    transition: 'all 0.2s'
                  }}
                >
                  {level}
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
                <p className="text-gray-400 text-sm">{filteredSpells.length} spells found</p>
              </div>

              {/* Spells Stacked Vertically in Center */}
              <div className="flex flex-col items-center">
              {filteredSpells.map((spell, index) => (
                <div
                  key={index}
                  onClick={() => setSelectedSpell(spell)}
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
                  {/* Left: Spell Icon/Level Box */}
                  <div 
                    className="flex-shrink-0 flex flex-col items-center justify-center"
                    style={{
                      width: '160px',
                      height: '160px',
                      backgroundColor: 'rgba(255, 255, 255, 0.05)',
                      border: `2px solid ${getSchoolColor(spell.school)}`,
                      borderRadius: '6px'
                    }}
                  >
                    <span style={{ fontSize: '48px', color: getSchoolColor(spell.school) }}>✦</span>
                    <span className="text-white text-sm mt-2 font-semibold">{spell.level}</span>
                    <span style={{ color: getSchoolColor(spell.school), fontSize: '12px' }}>{spell.school}</span>
                  </div>

                  {/* Right: Info and Description */}
                  <div className="flex-1 flex flex-col justify-between" style={{ gap: '12px' }}>
                    {/* Top Section: Spell Info */}
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="text-xl font-bold text-white leading-tight">{spell.name}</h3>
                        <div className="flex gap-4 mt-1">
                          <p className="text-gray-400 text-xs">⏱ {spell.castingTime}</p>
                          <p className="text-gray-400 text-xs">📏 {spell.range}</p>
                          <p className="text-gray-400 text-xs">⏳ {spell.duration}</p>
                        </div>
                      </div>
                    </div>

                    {/* Description Box - Aligned to bottom */}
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
                      <p className="text-gray-300 text-xs leading-relaxed">{spell.description}</p>
                    </div>
                  </div>
                </div>
              ))}
              </div>
            </div>

            {/* Spell Description Modal */}
            {selectedSpell && (
              <div
                className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center p-4 z-50"
                onClick={() => setSelectedSpell(null)}
              >
                <div
                  className="rounded-lg shadow-xl max-w-2xl w-full max-h-[80vh] overflow-y-auto p-6"
                  style={{ backgroundColor: 'rgba(0, 0, 0, 0.95)', backdropFilter: 'blur(12px)', WebkitBackdropFilter: 'blur(12px)' }}
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h2 className="text-2xl font-bold text-white">{selectedSpell.name}</h2>
                      <p style={{ color: getSchoolColor(selectedSpell.school) }} className="text-sm">
                        {selectedSpell.level} {selectedSpell.school}
                      </p>
                    </div>
                    <button
                      onClick={() => setSelectedSpell(null)}
                      className="text-gray-300 hover:text-white text-3xl font-bold"
                    >
                      ×
                    </button>
                  </div>
                  <div className="grid grid-cols-3 gap-4 mb-4 text-sm">
                    <div>
                      <span className="text-gray-400">Casting Time:</span>
                      <p className="text-white">{selectedSpell.castingTime}</p>
                    </div>
                    <div>
                      <span className="text-gray-400">Range:</span>
                      <p className="text-white">{selectedSpell.range}</p>
                    </div>
                    <div>
                      <span className="text-gray-400">Duration:</span>
                      <p className="text-white">{selectedSpell.duration}</p>
                    </div>
                  </div>
                  <p className="text-gray-200 whitespace-pre-wrap">{selectedSpell.description}</p>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
