'use client';

import { useState, Suspense, useRef, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import Sidebar from '@/components/layout/Sidebar';
import Player3D from '@/components/environment-forge/assets/Player3D';
import { useRacesData } from '@/hooks';
import { useGame } from '@/context/GameContext';

interface Character {
  id: string;
  name: string;
  class: string;
  level: number;
  race: string;
  color: string;
}

// Placeholder characters for UI demonstration
const placeholderCharacters: Character[] = [
  { id: '1', name: 'Thorin Ironforge', class: 'Fighter', level: 5, race: 'Dwarf', color: '#8B4513' },
  { id: '2', name: 'Elara Moonwhisper', class: 'Wizard', level: 4, race: 'Elf', color: '#4169E1' },
  { id: '3', name: 'Grimshaw the Bold', class: 'Paladin', level: 6, race: 'Human', color: '#FFD700' },
];

// Helper functions for color conversion
function hsvToRgb(h: number, s: number, v: number): [number, number, number] {
  const c = v * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = v - c;
  let r = 0, g = 0, b = 0;
  
  if (h >= 0 && h < 60) { r = c; g = x; b = 0; }
  else if (h >= 60 && h < 120) { r = x; g = c; b = 0; }
  else if (h >= 120 && h < 180) { r = 0; g = c; b = x; }
  else if (h >= 180 && h < 240) { r = 0; g = x; b = c; }
  else if (h >= 240 && h < 300) { r = x; g = 0; b = c; }
  else { r = c; g = 0; b = x; }
  
  return [
    Math.round((r + m) * 255),
    Math.round((g + m) * 255),
    Math.round((b + m) * 255)
  ];
}

function rgbToHex(r: number, g: number, b: number): string {
  return '#' + [r, g, b].map(x => x.toString(16).padStart(2, '0')).join('');
}

// Square Color Picker Component
function SquareColorPicker({ color, onChange }: { color: string; onChange: (color: string) => void }) {
  const squareRef = useRef<HTMLDivElement>(null);
  const hueRef = useRef<HTMLDivElement>(null);
  const [hue, setHue] = useState(30); // Default warm skin tone hue
  const [saturation, setSaturation] = useState(0.5);
  const [value, setValue] = useState(0.75);
  const [isDraggingSquare, setIsDraggingSquare] = useState(false);
  const [isDraggingHue, setIsDraggingHue] = useState(false);

  const updateColor = useCallback((h: number, s: number, v: number) => {
    const [r, g, b] = hsvToRgb(h, s, v);
    onChange(rgbToHex(r, g, b));
  }, [onChange]);

  const handleSquareInteraction = useCallback((e: React.MouseEvent | MouseEvent) => {
    if (!squareRef.current) return;
    const rect = squareRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const y = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
    setSaturation(x);
    setValue(1 - y);
    updateColor(hue, x, 1 - y);
  }, [hue, updateColor]);

  const handleHueInteraction = useCallback((e: React.MouseEvent | MouseEvent) => {
    if (!hueRef.current) return;
    const rect = hueRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const newHue = x * 360;
    setHue(newHue);
    updateColor(newHue, saturation, value);
  }, [saturation, value, updateColor]);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (isDraggingSquare) handleSquareInteraction(e);
      if (isDraggingHue) handleHueInteraction(e);
    };
    const handleMouseUp = () => {
      setIsDraggingSquare(false);
      setIsDraggingHue(false);
    };
    
    if (isDraggingSquare || isDraggingHue) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
    }
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDraggingSquare, isDraggingHue, handleSquareInteraction, handleHueInteraction]);

  const [r, g, b] = hsvToRgb(hue, 1, 1);
  const pureHueColor = rgbToHex(r, g, b);

  return (
    <div style={{ width: '100%', maxWidth: '200px' }}>
      {/* Saturation/Value Square */}
      <div
        ref={squareRef}
        onMouseDown={(e) => {
          setIsDraggingSquare(true);
          handleSquareInteraction(e);
        }}
        style={{
          width: '100%',
          aspectRatio: '1',
          borderRadius: '8px',
          cursor: 'crosshair',
          position: 'relative',
          background: `
            linear-gradient(to top, #000, transparent),
            linear-gradient(to right, #fff, ${pureHueColor})
          `,
          border: '2px solid rgba(255, 255, 255, 0.2)',
        }}
      >
        {/* Picker indicator */}
        <div
          style={{
            position: 'absolute',
            left: `${saturation * 100}%`,
            top: `${(1 - value) * 100}%`,
            width: '16px',
            height: '16px',
            borderRadius: '50%',
            border: '3px solid white',
            boxShadow: '0 0 4px rgba(0,0,0,0.5)',
            transform: 'translate(-50%, -50%)',
            pointerEvents: 'none',
          }}
        />
      </div>

      {/* Hue Slider */}
      <div
        ref={hueRef}
        onMouseDown={(e) => {
          setIsDraggingHue(true);
          handleHueInteraction(e);
        }}
        style={{
          width: '100%',
          height: '20px',
          marginTop: '12px',
          borderRadius: '10px',
          cursor: 'pointer',
          position: 'relative',
          background: 'linear-gradient(to right, #ff0000, #ffff00, #00ff00, #00ffff, #0000ff, #ff00ff, #ff0000)',
          border: '2px solid rgba(255, 255, 255, 0.2)',
        }}
      >
        {/* Hue indicator */}
        <div
          style={{
            position: 'absolute',
            left: `${(hue / 360) * 100}%`,
            top: '50%',
            width: '8px',
            height: '24px',
            borderRadius: '4px',
            border: '3px solid white',
            boxShadow: '0 0 4px rgba(0,0,0,0.5)',
            transform: 'translate(-50%, -50%)',
            pointerEvents: 'none',
            backgroundColor: pureHueColor,
          }}
        />
      </div>

      {/* Color Preview */}
      <div style={{ marginTop: '12px', display: 'flex', alignItems: 'center', gap: '12px' }}>
        <div
          style={{
            width: '40px',
            height: '40px',
            borderRadius: '8px',
            backgroundColor: color,
            border: '2px solid rgba(255, 255, 255, 0.3)',
            boxShadow: `0 0 15px ${color}50`,
          }}
        />
        <span style={{ color: 'rgba(255, 255, 255, 0.6)', fontSize: '13px', fontFamily: 'monospace' }}>
          {color.toUpperCase()}
        </span>
      </div>
    </div>
  );
}

function CharacterPreview({ color, skinColor, hornType = 'none', hairType = 'short' }: { color: string; skinColor: string; hornType?: 'none' | 'curved' | 'ram' | 'straight' | 'twisted'; hairType?: 'none' | 'short' | 'long' | 'mohawk' | 'bald' | 'ponytail' }) {
  return (
    <>
      {/* Lighting */}
      <ambientLight intensity={0.4} />
      <directionalLight position={[5, 10, 5]} intensity={0.8} castShadow />
      <pointLight position={[-5, 5, -5]} intensity={0.3} color="#ff6b35" />
      
      {/* Ground plane for reference */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.5, 0]} receiveShadow>
        <circleGeometry args={[1.5, 32]} />
        <meshStandardMaterial color="#1a1a2e" roughness={0.8} />
      </mesh>
      
      {/* Player model */}
      <Player3D
        player={{ col: 0, row: 0, color, name: 'Preview' }}
        gridWidth={1}
        gridHeight={1}
        wallHeight={2}
        isMoving={false}
        facingAngle={0}
        cellSize={1}
        skinColor={skinColor}
        hornType={hornType}
        hairType={hairType}
      />
      
      {/* Camera controls */}
      <OrbitControls
        enablePan={false}
        enableZoom={true}
        minDistance={2}
        maxDistance={5}
        minPolarAngle={Math.PI / 6}
        maxPolarAngle={Math.PI / 2.2}
        autoRotate
        autoRotateSpeed={1}
      />
    </>
  );
}

// Default skin colors for each race
const RACE_DEFAULT_SKIN_COLORS: Record<string, string> = {
  // Humans - warm tan
  'Human': '#FDBF6F',
  // Elves - pale/fair skin
  'Elf': '#F5DEB3',
  // Dwarves - ruddy/weathered
  'Dwarf': '#D2A679',
  // Halflings - rosy tan
  'Halfling': '#E8C39E',
  // Dragonborn - scaly colors vary by ancestry
  'Dragonborn': '#7B8B6F',
  // Gnomes - light pinkish
  'Gnome': '#FADADD',
  // Half-Elves - fair
  'Half-Elf': '#F0D9B5',
  // Half-Orcs - grayish green
  'Half-Orc': '#8B9A7B',
  // Tieflings - reddish/purple tint
  'Tiefling': '#C97B84',
  // Orcs - greenish gray
  'Orc': '#6B7B5A',
  // Goliaths - gray stone-like
  'Goliath': '#A0A0A0',
  // Aasimar - radiant fair
  'Aasimar': '#FFF8E7',
};

export default function DungeonCrawlNewGamePage() {
  const { selectedGame } = useGame();
  const { races, loading: racesLoading } = useRacesData({ selectedGame });
  const [selectedCharacter, setSelectedCharacter] = useState<Character | null>(null);
  const [hoveredCharacter, setHoveredCharacter] = useState<string | null>(null);
  const [gameName, setGameName] = useState('');
  const [skinColor, setSkinColor] = useState('#FDBF6F');
  const [selectedRace, setSelectedRace] = useState<string>('');
  const [isRaceDropdownOpen, setIsRaceDropdownOpen] = useState(false);
  const raceDropdownRef = useRef<HTMLDivElement>(null);
  
  // Race-specific customization options
  const [selectedHorns, setSelectedHorns] = useState<string>('none');
  const [selectedHair, setSelectedHair] = useState<string>('short');
  
  // Tiefling horn options
  const tieflingHornOptions = [
    { id: 'none', label: 'None' },
    { id: 'curved', label: 'Curved' },
    { id: 'ram', label: 'Ram' },
    { id: 'straight', label: 'Straight' },
    { id: 'twisted', label: 'Twisted' },
  ];
  
  // Hair options (for all races except dragonborn)
  const hairOptions = [
    { id: 'none', label: 'None', icon: '✕' },
    { id: 'bald', label: 'Bald', icon: 'B' },
    { id: 'short', label: 'Short', icon: 'S' },
    { id: 'long', label: 'Long', icon: 'L' },
    { id: 'mohawk', label: 'Mohawk', icon: 'M' },
    { id: 'ponytail', label: 'Ponytail', icon: 'P' },
  ];

  // Update skin color when race changes
  const handleRaceSelect = useCallback((raceName: string) => {
    setSelectedRace(raceName);
    const defaultColor = RACE_DEFAULT_SKIN_COLORS[raceName] || '#FDBF6F';
    setSkinColor(defaultColor);
  }, []);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (raceDropdownRef.current && !raceDropdownRef.current.contains(e.target as Node)) {
        setIsRaceDropdownOpen(false);
      }
    };
    if (isRaceDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isRaceDropdownOpen]);

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <Sidebar />
      <div
        style={{
          flex: 1,
          minHeight: '100vh',
          display: 'flex',
          background: 'linear-gradient(180deg, rgba(20, 15, 25, 1) 0%, rgba(35, 25, 40, 1) 50%, rgba(20, 15, 25, 1) 100%)',
        }}
      >
        {/* Left Panel - Character Selection */}
        <div
          style={{
            flex: 1,
            padding: '40px',
            display: 'flex',
            flexDirection: 'column',
            borderRight: '1px solid rgba(255, 255, 255, 0.1)',
          }}
        >
          {/* Header */}
          <div style={{ marginBottom: '40px' }}>
            <Link
              href="/mode/dungeon-crawl"
              style={{
                color: 'rgba(255, 255, 255, 0.5)',
                fontSize: '14px',
                textDecoration: 'none',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                marginBottom: '20px',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.color = '#ff6b35')}
              onMouseLeave={(e) => (e.currentTarget.style.color = 'rgba(255, 255, 255, 0.5)')}
            >
              ← Back to Menu
            </Link>
            <h1
              style={{
                fontSize: '36px',
                fontWeight: '700',
                color: '#fff',
                margin: 0,
                textShadow: '0 0 20px rgba(255, 107, 53, 0.3)',
              }}
            >
              New Game
            </h1>
            <p style={{ color: 'rgba(255, 255, 255, 0.5)', marginTop: '8px' }}>
              Select a character to begin your adventure
            </p>
          </div>

          {/* Game Name Input */}
          <div style={{ marginBottom: '32px' }}>
            <label
              style={{
                display: 'block',
                fontSize: '14px',
                fontWeight: '600',
                color: 'rgba(255, 255, 255, 0.7)',
                marginBottom: '8px',
                textTransform: 'uppercase',
                letterSpacing: '1px',
              }}
            >
              Game Name
            </label>
            <input
              type="text"
              value={gameName}
              onChange={(e) => setGameName(e.target.value)}
              placeholder="Enter a name for your adventure..."
              style={{
                width: '100%',
                padding: '14px 16px',
                fontSize: '16px',
                color: '#fff',
                backgroundColor: 'rgba(255, 255, 255, 0.05)',
                border: '2px solid rgba(255, 255, 255, 0.15)',
                borderRadius: '8px',
                outline: 'none',
                transition: 'border-color 0.2s, background-color 0.2s',
              }}
              onFocus={(e) => {
                e.currentTarget.style.borderColor = 'rgba(255, 107, 53, 0.5)';
                e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.08)';
              }}
              onBlur={(e) => {
                e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.15)';
                e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)';
              }}
            />
          </div>

          {/* Import Character Section */}
          <div style={{ marginBottom: '24px' }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '16px',
              }}
            >
              <label
                style={{
                  fontSize: '14px',
                  fontWeight: '600',
                  color: 'rgba(255, 255, 255, 0.7)',
                  textTransform: 'uppercase',
                  letterSpacing: '1px',
                }}
              >
                Select Character
              </label>
              <button
                style={{
                  padding: '8px 16px',
                  fontSize: '13px',
                  fontWeight: '600',
                  color: '#ff6b35',
                  backgroundColor: 'transparent',
                  border: '1px solid rgba(255, 107, 53, 0.5)',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = 'rgba(255, 107, 53, 0.1)';
                  e.currentTarget.style.borderColor = '#ff6b35';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = 'transparent';
                  e.currentTarget.style.borderColor = 'rgba(255, 107, 53, 0.5)';
                }}
              >
                + Import from Character Forge
              </button>
            </div>

            {/* Character List */}
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '12px',
                maxHeight: '300px',
                overflowY: 'auto',
              }}
            >
              {placeholderCharacters.map((character) => (
                <div
                  key={character.id}
                  onClick={() => setSelectedCharacter(character)}
                  onMouseEnter={() => setHoveredCharacter(character.id)}
                  onMouseLeave={() => setHoveredCharacter(null)}
                  style={{
                    padding: '16px',
                    backgroundColor:
                      selectedCharacter?.id === character.id
                        ? 'rgba(255, 107, 53, 0.2)'
                        : hoveredCharacter === character.id
                        ? 'rgba(255, 255, 255, 0.08)'
                        : 'rgba(255, 255, 255, 0.03)',
                    border:
                      selectedCharacter?.id === character.id
                        ? '2px solid rgba(255, 107, 53, 0.8)'
                        : '2px solid rgba(255, 255, 255, 0.1)',
                    borderRadius: '10px',
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '16px',
                  }}
                >
                  {/* Color indicator */}
                  <div
                    style={{
                      width: '48px',
                      height: '48px',
                      borderRadius: '50%',
                      backgroundColor: character.color,
                      flexShrink: 0,
                      boxShadow: `0 0 15px ${character.color}40`,
                    }}
                  />
                  <div style={{ flex: 1 }}>
                    <div
                      style={{
                        fontSize: '16px',
                        fontWeight: '600',
                        color: '#fff',
                        marginBottom: '4px',
                      }}
                    >
                      {character.name}
                    </div>
                    <div
                      style={{
                        fontSize: '13px',
                        color: 'rgba(255, 255, 255, 0.5)',
                      }}
                    >
                      Level {character.level} {character.race} {character.class}
                    </div>
                  </div>
                  {selectedCharacter?.id === character.id && (
                    <div style={{ color: '#ff6b35', fontSize: '20px' }}>✓</div>
                  )}
                </div>
              ))}
            </div>

            {/* No characters message */}
            <div
              style={{
                marginTop: '16px',
                padding: '20px',
                backgroundColor: 'rgba(255, 255, 255, 0.02)',
                border: '1px dashed rgba(255, 255, 255, 0.15)',
                borderRadius: '8px',
                textAlign: 'center',
              }}
            >
              <p style={{ color: 'rgba(255, 255, 255, 0.4)', fontSize: '14px', margin: 0 }}>
                Don't have a character yet?
              </p>
              <Link
                href="/character-forge"
                style={{
                  color: '#ff6b35',
                  fontSize: '14px',
                  fontWeight: '600',
                  textDecoration: 'none',
                  marginTop: '8px',
                  display: 'inline-block',
                }}
              >
                Create one in Character Forge →
              </Link>
            </div>
          </div>

          {/* Start Game Button */}
          <div style={{ marginTop: 'auto', paddingTop: '24px' }}>
            <button
              disabled={!selectedCharacter || !gameName.trim()}
              style={{
                width: '100%',
                padding: '18px 32px',
                fontSize: '18px',
                fontWeight: '700',
                letterSpacing: '2px',
                textTransform: 'uppercase',
                color: selectedCharacter && gameName.trim() ? '#fff' : 'rgba(255, 255, 255, 0.3)',
                background:
                  selectedCharacter && gameName.trim()
                    ? 'linear-gradient(135deg, #ff6b35 0%, #ff4500 100%)'
                    : 'rgba(255, 255, 255, 0.05)',
                border: 'none',
                borderRadius: '10px',
                cursor: selectedCharacter && gameName.trim() ? 'pointer' : 'not-allowed',
                transition: 'all 0.3s ease',
                boxShadow:
                  selectedCharacter && gameName.trim()
                    ? '0 4px 20px rgba(255, 107, 53, 0.4)'
                    : 'none',
              }}
              onMouseEnter={(e) => {
                if (selectedCharacter && gameName.trim()) {
                  e.currentTarget.style.transform = 'translateY(-2px)';
                  e.currentTarget.style.boxShadow = '0 6px 30px rgba(255, 107, 53, 0.5)';
                }
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow =
                  selectedCharacter && gameName.trim()
                    ? '0 4px 20px rgba(255, 107, 53, 0.4)'
                    : 'none';
              }}
            >
              Begin Adventure
            </button>
          </div>
        </div>

        {/* Right Panel - Character Preview */}
        <div
          style={{
            width: '40%',
            padding: '40px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            position: 'relative',
          }}
        >
          {/* Glow effect behind preview */}
          <div
            style={{
              position: 'absolute',
              width: '300px',
              height: '300px',
              background: `radial-gradient(circle, ${selectedCharacter?.color || '#ff6b35'}30 0%, transparent 70%)`,
              filter: 'blur(40px)',
              pointerEvents: 'none',
            }}
          />

          {/* Preview Title */}
          <h2
            style={{
              fontSize: '14px',
              fontWeight: '600',
              color: 'rgba(255, 255, 255, 0.5)',
              textTransform: 'uppercase',
              letterSpacing: '2px',
              marginBottom: '24px',
            }}
          >
            Character Preview
          </h2>

          {/* 3D Canvas with Side Toolbar */}
          <div
            style={{
              display: 'flex',
              gap: '16px',
              width: '100%',
              maxWidth: '600px',
              justifyContent: 'center',
            }}
          >
            {/* Side Toolbar for Race Options */}
            {selectedRace === 'Tiefling' && (
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '8px',
                  backgroundColor: 'rgba(0, 0, 0, 0.4)',
                  borderRadius: '12px',
                  padding: '12px',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                }}
              >
                <span
                  style={{
                    fontSize: '10px',
                    fontWeight: '600',
                    color: 'rgba(255, 255, 255, 0.5)',
                    textTransform: 'uppercase',
                    letterSpacing: '1px',
                    textAlign: 'center',
                    marginBottom: '4px',
                  }}
                >
                  Horns
                </span>
                {tieflingHornOptions.map((option) => (
                  <button
                    key={option.id}
                    onClick={() => setSelectedHorns(option.id)}
                    title={option.label}
                    style={{
                      width: '40px',
                      height: '40px',
                      borderRadius: '8px',
                      border: selectedHorns === option.id 
                        ? '2px solid #ff6b35' 
                        : '2px solid rgba(255, 255, 255, 0.15)',
                      backgroundColor: selectedHorns === option.id 
                        ? 'rgba(255, 107, 53, 0.2)' 
                        : 'rgba(255, 255, 255, 0.05)',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      transition: 'all 0.2s',
                      color: selectedHorns === option.id ? '#ff6b35' : 'rgba(255, 255, 255, 0.7)',
                      fontSize: '10px',
                      fontWeight: '600',
                    }}
                    onMouseEnter={(e) => {
                      if (selectedHorns !== option.id) {
                        e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.1)';
                        e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.3)';
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (selectedHorns !== option.id) {
                        e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)';
                        e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.15)';
                      }
                    }}
                  >
                    {option.id === 'none' ? '✕' : option.label.charAt(0)}
                  </button>
                ))}
              </div>
            )}
            
            {/* Hair options (for all races except dragonborn) */}
            {selectedRace !== 'Dragonborn' && (
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '8px',
                  backgroundColor: 'rgba(0, 0, 0, 0.4)',
                  borderRadius: '12px',
                  padding: '12px',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                }}
              >
                <span
                  style={{
                    fontSize: '10px',
                    fontWeight: '600',
                    color: 'rgba(255, 255, 255, 0.5)',
                    textTransform: 'uppercase',
                    letterSpacing: '1px',
                    textAlign: 'center',
                    marginBottom: '4px',
                  }}
                >
                  Hair
                </span>
                {hairOptions.map((option) => (
                  <button
                    key={option.id}
                    onClick={() => setSelectedHair(option.id)}
                    title={option.label}
                    style={{
                      width: '40px',
                      height: '40px',
                      borderRadius: '8px',
                      border: selectedHair === option.id 
                        ? '2px solid #ff6b35' 
                        : '2px solid rgba(255, 255, 255, 0.15)',
                      backgroundColor: selectedHair === option.id 
                        ? 'rgba(255, 107, 53, 0.2)' 
                        : 'rgba(255, 255, 255, 0.05)',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      transition: 'all 0.2s',
                      color: selectedHair === option.id ? '#ff6b35' : 'rgba(255, 255, 255, 0.7)',
                      fontSize: '10px',
                      fontWeight: '600',
                    }}
                    onMouseEnter={(e) => {
                      if (selectedHair !== option.id) {
                        e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.1)';
                        e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.3)';
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (selectedHair !== option.id) {
                        e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)';
                        e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.15)';
                      }
                    }}
                  >
                    {option.icon}
                  </button>
                ))}
              </div>
            )}

            {/* 3D Canvas */}
            <div
              style={{
                flex: 1,
                maxWidth: '500px',
                aspectRatio: '1',
                borderRadius: '16px',
                overflow: 'hidden',
                backgroundColor: 'rgba(0, 0, 0, 0.3)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
              }}
            >
              <Canvas
                shadows
                camera={{ position: [0, 1.5, 3], fov: 45 }}
                style={{ background: 'transparent' }}
              >
                <Suspense fallback={null}>
                  <CharacterPreview 
                    color={selectedCharacter?.color || '#4A90D9'} 
                    skinColor={skinColor} 
                    hornType={selectedRace === 'Tiefling' ? selectedHorns as 'none' | 'curved' | 'ram' | 'straight' | 'twisted' : 'none'}
                    hairType={selectedRace !== 'Dragonborn' ? selectedHair as 'none' | 'short' | 'long' | 'mohawk' | 'bald' | 'ponytail' : 'none'}
                  />
                </Suspense>
              </Canvas>
            </div>
          </div>

          {/* Race Selection Dropdown */}
          <div
            ref={raceDropdownRef}
            style={{
              marginTop: '24px',
              width: '100%',
              maxWidth: '200px',
            }}
          >
            <label
              style={{
                display: 'block',
                fontSize: '12px',
                fontWeight: '600',
                color: 'rgba(255, 255, 255, 0.5)',
                textTransform: 'uppercase',
                letterSpacing: '1px',
                marginBottom: '12px',
                textAlign: 'center',
              }}
            >
              Race
            </label>
            <div style={{ position: 'relative' }}>
              <button
                onClick={() => setIsRaceDropdownOpen(!isRaceDropdownOpen)}
                style={{
                  width: '100%',
                  padding: '12px 16px',
                  fontSize: '14px',
                  fontWeight: '500',
                  color: selectedRace ? '#fff' : 'rgba(255, 255, 255, 0.5)',
                  backgroundColor: 'rgba(255, 255, 255, 0.05)',
                  border: '2px solid rgba(255, 255, 255, 0.15)',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  textAlign: 'left',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  transition: 'all 0.2s',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = 'rgba(255, 107, 53, 0.5)';
                  e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.08)';
                }}
                onMouseLeave={(e) => {
                  if (!isRaceDropdownOpen) {
                    e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.15)';
                    e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)';
                  }
                }}
              >
                <span>{selectedRace || 'Select Race...'}</span>
                <span style={{ 
                  transform: isRaceDropdownOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                  transition: 'transform 0.2s',
                }}>▼</span>
              </button>
              
              {isRaceDropdownOpen && (
                <div
                  style={{
                    position: 'absolute',
                    top: '100%',
                    left: 0,
                    right: 0,
                    marginTop: '4px',
                    backgroundColor: 'rgba(30, 25, 35, 0.98)',
                    border: '2px solid rgba(255, 255, 255, 0.15)',
                    borderRadius: '8px',
                    maxHeight: '200px',
                    overflowY: 'auto',
                    zIndex: 100,
                    boxShadow: '0 10px 30px rgba(0, 0, 0, 0.5)',
                  }}
                >
                  {racesLoading ? (
                    <div style={{ padding: '12px 16px', color: 'rgba(255, 255, 255, 0.5)', textAlign: 'center' }}>
                      Loading races...
                    </div>
                  ) : races.length === 0 ? (
                    <div style={{ padding: '12px 16px', color: 'rgba(255, 255, 255, 0.5)', textAlign: 'center' }}>
                      No races available
                    </div>
                  ) : (
                    races.map((race) => (
                      <button
                        key={race.name}
                        onClick={() => {
                          handleRaceSelect(race.name);
                          setIsRaceDropdownOpen(false);
                        }}
                        style={{
                          width: '100%',
                          padding: '10px 16px',
                          fontSize: '14px',
                          color: selectedRace === race.name ? '#ff6b35' : '#fff',
                          backgroundColor: selectedRace === race.name ? 'rgba(255, 107, 53, 0.15)' : 'transparent',
                          border: 'none',
                          borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
                          cursor: 'pointer',
                          textAlign: 'left',
                          transition: 'all 0.15s',
                        }}
                        onMouseEnter={(e) => {
                          if (selectedRace !== race.name) {
                            e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.08)';
                          }
                        }}
                        onMouseLeave={(e) => {
                          if (selectedRace !== race.name) {
                            e.currentTarget.style.backgroundColor = 'transparent';
                          }
                        }}
                      >
                        {race.name}
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Skin Color Picker */}
          <div
            style={{
              marginTop: '24px',
              width: '100%',
              maxWidth: '200px',
            }}
          >
            <label
              style={{
                display: 'block',
                fontSize: '12px',
                fontWeight: '600',
                color: 'rgba(255, 255, 255, 0.5)',
                textTransform: 'uppercase',
                letterSpacing: '1px',
                marginBottom: '12px',
                textAlign: 'center',
              }}
            >
              Skin Color
            </label>
            <SquareColorPicker color={skinColor} onChange={setSkinColor} />
          </div>

          {/* Character Info */}
          {selectedCharacter && (
            <div
              style={{
                marginTop: '24px',
                textAlign: 'center',
              }}
            >
              <h3
                style={{
                  fontSize: '20px',
                  fontWeight: '700',
                  color: '#fff',
                  margin: '0 0 8px 0',
                }}
              >
                {selectedCharacter.name}
              </h3>
              <p
                style={{
                  fontSize: '14px',
                  color: 'rgba(255, 255, 255, 0.5)',
                  margin: 0,
                }}
              >
                Level {selectedCharacter.level} {selectedCharacter.race} {selectedCharacter.class}
              </p>
            </div>
          )}

          {!selectedCharacter && (
            <p
              style={{
                marginTop: '24px',
                fontSize: '14px',
                color: 'rgba(255, 255, 255, 0.3)',
                textAlign: 'center',
              }}
            >
              Select a character to see preview
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
