'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useGame, GameSystem } from '@/context/GameContext';
import { supabase } from '@/lib/supabaseClient';
import { User } from '@supabase/supabase-js';

const gameOptions: { value: GameSystem; label: string }[] = [
  { value: 'Tables & Tops', label: 'Tables & Tops' },
  { value: 'Dungeons & Dragons 5e', label: 'Dungeons & Dragons 5e' },
  { value: 'Pathfinder', label: 'Pathfinder' },
  { value: 'Daggerheart', label: 'Daggerheart' },
];

const forgeItems = [
  { name: 'Campaign Forge', href: '/campaign-forge', icon: '🗺️' },
  { name: 'Character Forge', href: '/character-forge', icon: '⚔️' },
  { name: 'Creature Forge', href: '/creature-forge', icon: '🐉' },
  { name: 'Guild Forge', href: '/guild-forge', icon: '🏰' },
  { name: 'Environment Forge', href: '/environment-forge', icon: '🌲' },
];

const modeItems = [
  { name: 'Dungeon Crawl', href: '/mode/dungeon-crawl', icon: '🏰' },
  { name: 'PvP', href: '/mode/pvp', icon: '⚔️' },
  { name: 'PvE', href: '/mode/pve', icon: '🎯' },
];

const resourceItems = [
  { name: 'Spells', href: '/spells', icon: '✨' },
  { name: 'Creatures', href: '/enemies', icon: '👹' },
  { name: 'Items', href: '/items', icon: '🎒' },
];

interface UserProfile {
  avatar_url: string | null;
  username: string | null;
  first_name: string | null;
  last_name: string | null;
}

export default function Sidebar() {
  const [isExpanded, setIsExpanded] = useState<boolean | null>(null);
  const [isModeDropdownOpen, setIsModeDropdownOpen] = useState<boolean | null>(null);
  const [isForgeDropdownOpen, setIsForgeDropdownOpen] = useState<boolean | null>(null);
  const [isResourcesDropdownOpen, setIsResourcesDropdownOpen] = useState<boolean | null>(null);
  const [isGameDropdownOpen, setIsGameDropdownOpen] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isGameMaster, setIsGameMaster] = useState(false);
  const { selectedGame, setSelectedGame } = useGame();
  const gameDropdownRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  // Get the appropriate GM title based on selected game
  const getGameMasterTitle = () => {
    if (selectedGame === 'Dungeons & Dragons 5e') {
      return 'Dungeon Master';
    }
    return 'Game Master';
  };

  // Fetch user and profile
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      if (session?.user) {
        fetchProfile(session.user.id);
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      if (session?.user) {
        fetchProfile(session.user.id);
      } else {
        setProfile(null);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const fetchProfile = async (userId: string) => {
    const { data } = await supabase
      .from('profiles')
      .select('avatar_url, username, first_name, last_name')
      .eq('id', userId)
      .single();
    
    if (data) {
      setProfile(data);
    }
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.push('/');
  };

  // Load saved sidebar state from localStorage on mount
  useEffect(() => {
    const savedExpanded = localStorage.getItem('sidebarExpanded');
    const savedModeDropdown = localStorage.getItem('sidebarModeDropdown');
    const savedForgeDropdown = localStorage.getItem('sidebarForgeDropdown');
    const savedResourcesDropdown = localStorage.getItem('sidebarResourcesDropdown');
    const savedGameMaster = localStorage.getItem('sidebarGameMaster');
    
    setIsExpanded(savedExpanded === null ? true : savedExpanded === 'true');
    setIsModeDropdownOpen(savedModeDropdown === null ? true : savedModeDropdown === 'true');
    setIsForgeDropdownOpen(savedForgeDropdown === null ? true : savedForgeDropdown === 'true');
    setIsResourcesDropdownOpen(savedResourcesDropdown === null ? true : savedResourcesDropdown === 'true');
    setIsGameMaster(savedGameMaster === 'true');
    // Small delay to ensure state is set before showing
    requestAnimationFrame(() => setIsLoaded(true));
  }, []);

  // Save sidebar expanded state to localStorage
  const handleToggleExpanded = () => {
    const newValue = !isExpanded;
    setIsExpanded(newValue);
    localStorage.setItem('sidebarExpanded', String(newValue));
  };

  // Save mode dropdown state to localStorage
  const handleToggleModeDropdown = () => {
    const newValue = !isModeDropdownOpen;
    setIsModeDropdownOpen(newValue);
    localStorage.setItem('sidebarModeDropdown', String(newValue));
  };

  // Save forge dropdown state to localStorage
  const handleToggleForgeDropdown = () => {
    const newValue = !isForgeDropdownOpen;
    setIsForgeDropdownOpen(newValue);
    localStorage.setItem('sidebarForgeDropdown', String(newValue));
  };

  // Save resources dropdown state to localStorage
  const handleToggleResourcesDropdown = () => {
    const newValue = !isResourcesDropdownOpen;
    setIsResourcesDropdownOpen(newValue);
    localStorage.setItem('sidebarResourcesDropdown', String(newValue));
  };

  // Toggle Player/Game Master mode
  const handleToggleGameMaster = () => {
    const newValue = !isGameMaster;
    setIsGameMaster(newValue);
    localStorage.setItem('sidebarGameMaster', String(newValue));
    // Dispatch custom event for same-tab listeners (storage event only fires cross-tab)
    window.dispatchEvent(new CustomEvent('gameMasterToggle', { detail: { isGameMaster: newValue } }));
  };

  // Close game dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (gameDropdownRef.current && !gameDropdownRef.current.contains(event.target as Node)) {
        setIsGameDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Use actual values or defaults for initial render
  const expanded = isExpanded ?? true;
  const modeOpen = isModeDropdownOpen ?? true;
  const forgeOpen = isForgeDropdownOpen ?? true;
  const resourcesOpen = isResourcesDropdownOpen ?? true;
  const sidebarWidth = expanded ? '280px' : '70px';

  return (
    <aside
      style={{
        width: sidebarWidth,
        minWidth: sidebarWidth,
        height: '100vh',
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        borderRight: '1px solid rgba(255, 255, 255, 0.1)',
        display: 'flex',
        flexDirection: 'column',
        transition: isLoaded ? 'width 0.3s ease, min-width 0.3s ease' : 'none',
        overflow: 'hidden',
        position: 'relative',
        visibility: isLoaded ? 'visible' : 'hidden',
      }}
    >
      {/* Logo Section with Game Selector */}
      <div
        ref={gameDropdownRef}
        style={{
          padding: expanded ? '16px' : '16px 10px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: expanded ? 'flex-start' : 'center',
          gap: '8px',
          position: 'relative',
        }}
      >
        <img
          src="/images/icons/logo/logo.png"
          alt="Tables & Tops Logo"
          onClick={handleToggleExpanded}
          style={{
            width: expanded ? '50px' : '50px',
            height: expanded ? '50px' : '50px',
            borderRadius: '50%',
            cursor: 'pointer',
            transition: 'width 0.3s ease, height 0.3s ease',
            flexShrink: 0,
          }}
        />
        {expanded && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
            <button
              onClick={() => setIsGameDropdownOpen(!isGameDropdownOpen)}
              style={{
                background: 'none',
                border: 'none',
                color: '#fff',
                fontSize: '16px',
                fontWeight: '600',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                padding: '0',
                transition: 'color 0.2s',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.color = '#ff6b35')}
              onMouseLeave={(e) => (e.currentTarget.style.color = '#fff')}
            >
              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {selectedGame}
              </span>
              <svg
                width="10"
                height="10"
                viewBox="0 0 12 12"
                fill="currentColor"
                style={{
                  transform: isGameDropdownOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                  transition: 'transform 0.2s',
                  flexShrink: 0,
                }}
              >
                <path d="M2 4L6 8L10 4" stroke="currentColor" strokeWidth="2" fill="none" />
              </svg>
            </button>
          </div>
        )}

        {/* Game Dropdown */}
        {isGameDropdownOpen && expanded && (
          <div
            style={{
              position: 'absolute',
              top: '100%',
              left: '16px',
              right: '16px',
              marginTop: '4px',
              backgroundColor: 'rgba(0, 0, 0, 0.95)',
              border: '1px solid rgba(255, 255, 255, 0.2)',
              borderRadius: '8px',
              overflow: 'hidden',
              zIndex: 100,
            }}
          >
            {gameOptions.map((option) => (
              <button
                key={option.value}
                onClick={() => {
                  setSelectedGame(option.value);
                  setIsGameDropdownOpen(false);
                }}
                style={{
                  display: 'block',
                  width: '100%',
                  padding: '10px 14px',
                  textAlign: 'left',
                  background: selectedGame === option.value ? 'rgba(255, 107, 53, 0.2)' : 'none',
                  border: 'none',
                  color: selectedGame === option.value ? '#ff6b35' : 'rgba(255, 255, 255, 0.7)',
                  cursor: 'pointer',
                  fontSize: '13px',
                  transition: 'background 0.2s',
                }}
                onMouseEnter={(e) =>
                  (e.currentTarget.style.background =
                    selectedGame === option.value
                      ? 'rgba(255, 107, 53, 0.3)'
                      : 'rgba(255, 255, 255, 0.1)')
                }
                onMouseLeave={(e) =>
                  (e.currentTarget.style.background =
                    selectedGame === option.value ? 'rgba(255, 107, 53, 0.2)' : 'none')
                }
              >
                {option.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Player / Game Master Toggle */}
      <div
        style={{
          padding: expanded ? '12px 16px' : '12px 10px',
          borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
        }}
      >
        <div
          onClick={handleToggleGameMaster}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: expanded ? 'space-between' : 'center',
            gap: '10px',
            padding: '10px 12px',
            backgroundColor: 'rgba(255, 255, 255, 0.05)',
            border: '1px solid rgba(255, 255, 255, 0.15)',
            borderRadius: '8px',
            cursor: 'pointer',
            transition: 'background 0.2s',
          }}
          onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.1)')}
          onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)')}
        >
          {expanded && (
            <span style={{
              color: '#fff',
              fontSize: '14px',
              fontWeight: '500',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}>
              {isGameMaster ? getGameMasterTitle() : 'Player'}
            </span>
          )}
          
          {/* Toggle Switch */}
          <div style={{
            position: 'relative',
            width: '44px',
            height: '24px',
            backgroundColor: isGameMaster ? '#ff6b35' : 'rgba(255, 255, 255, 0.2)',
            borderRadius: '12px',
            transition: 'background-color 0.3s ease',
            flexShrink: 0,
          }}>
            <div style={{
              position: 'absolute',
              top: '2px',
              left: isGameMaster ? '22px' : '2px',
              width: '20px',
              height: '20px',
              backgroundColor: '#fff',
              borderRadius: '50%',
              transition: 'left 0.3s ease',
              boxShadow: '0 2px 4px rgba(0, 0, 0, 0.3)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '10px',
            }}>
              {isGameMaster ? '👑' : '🎮'}
            </div>
          </div>
          
          {!expanded && (
            <div style={{
              position: 'absolute',
              left: '70px',
              backgroundColor: 'rgba(0, 0, 0, 0.9)',
              padding: '6px 10px',
              borderRadius: '6px',
              fontSize: '12px',
              color: '#fff',
              whiteSpace: 'nowrap',
              opacity: 0,
              pointerEvents: 'none',
              transition: 'opacity 0.2s',
            }}>
              {isGameMaster ? getGameMasterTitle() : 'Player'}
            </div>
          )}
        </div>
        
        {expanded && (
          <div style={{
            marginTop: '6px',
            fontSize: '11px',
            color: 'rgba(255, 255, 255, 0.4)',
            textAlign: 'center',
          }}>
            {isGameMaster 
              ? `${selectedGame === 'Dungeons & Dragons 5e' ? 'DM' : 'GM'} Mode Active` 
              : 'Switch to run campaigns'}
          </div>
        )}
      </div>

      {/* Navigation Items */}
      <nav style={{ overflowY: 'auto', padding: '12px 0', flex: 1, minHeight: 0 }}>
        {/* Home Link */}
        <Link href="/">
          <div
            style={{
              padding: expanded ? '12px 16px' : '12px 10px',
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              justifyContent: expanded ? 'flex-start' : 'center',
              color: 'rgba(255, 255, 255, 0.7)',
              transition: 'all 0.2s',
              cursor: 'pointer',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)';
              e.currentTarget.style.color = '#ff6b35';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'transparent';
              e.currentTarget.style.color = 'rgba(255, 255, 255, 0.7)';
            }}
          >
            <span style={{ fontSize: '18px' }}>🏠</span>
            {expanded && <span style={{ fontSize: '14px' }}>Home</span>}
          </div>
        </Link>

        {/* Dashboard Link */}
        <Link href="/dashboard">
          <div
            style={{
              padding: expanded ? '12px 16px' : '12px 10px',
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              justifyContent: expanded ? 'flex-start' : 'center',
              color: 'rgba(255, 255, 255, 0.7)',
              transition: 'all 0.2s',
              cursor: 'pointer',
              marginBottom: '8px',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)';
              e.currentTarget.style.color = '#ff6b35';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'transparent';
              e.currentTarget.style.color = 'rgba(255, 255, 255, 0.7)';
            }}
          >
            <span style={{ fontSize: '18px' }}>📊</span>
            {expanded && <span style={{ fontSize: '14px' }}>Dashboard</span>}
          </div>
        </Link>

        {/* Mode Dropdown Section */}
        <div style={{ marginBottom: '8px' }}>
          <button
            onClick={handleToggleModeDropdown}
            style={{
              width: '100%',
              padding: expanded ? '12px 16px' : '12px 10px',
              backgroundColor: 'transparent',
              border: 'none',
              color: 'rgba(255, 255, 255, 0.5)',
              fontSize: '12px',
              fontWeight: '600',
              textTransform: 'uppercase',
              letterSpacing: '1px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: expanded ? 'space-between' : 'center',
              transition: 'color 0.2s',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.color = 'rgba(255, 255, 255, 0.8)')}
            onMouseLeave={(e) => (e.currentTarget.style.color = 'rgba(255, 255, 255, 0.5)')}
          >
            {expanded ? 'Mode' : '🎮'}
            {expanded && (
              <svg
                width="10"
                height="10"
                viewBox="0 0 12 12"
                fill="currentColor"
                style={{
                  transform: modeOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                  transition: 'transform 0.2s',
                }}
              >
                <path d="M2 4L6 8L10 4" stroke="currentColor" strokeWidth="2" fill="none" />
              </svg>
            )}
          </button>

          {(modeOpen || !expanded) && (
            <div>
              {modeItems.map((item) => (
                <Link key={item.name} href={item.href}>
                  <div
                    style={{
                      padding: expanded ? '10px 16px 10px 24px' : '10px',
                      color: 'rgba(255, 255, 255, 0.8)',
                      fontSize: '14px',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: expanded ? 'flex-start' : 'center',
                      gap: '12px',
                      transition: 'background 0.2s, color 0.2s',
                      borderLeft: expanded ? '3px solid transparent' : 'none',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = 'rgba(255, 107, 53, 0.1)';
                      e.currentTarget.style.color = '#ff6b35';
                      e.currentTarget.style.borderLeftColor = '#ff6b35';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = 'transparent';
                      e.currentTarget.style.color = 'rgba(255, 255, 255, 0.8)';
                      e.currentTarget.style.borderLeftColor = 'transparent';
                    }}
                  >
                    <span style={{ fontSize: '16px' }}>{item.icon}</span>
                    {expanded && <span>{item.name}</span>}
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Forge Dropdown Section */}
        <div style={{ marginBottom: '8px' }}>
          <button
            onClick={handleToggleForgeDropdown}
            style={{
              width: '100%',
              padding: expanded ? '12px 16px' : '12px 10px',
              backgroundColor: 'transparent',
              border: 'none',
              color: 'rgba(255, 255, 255, 0.5)',
              fontSize: '12px',
              fontWeight: '600',
              textTransform: 'uppercase',
              letterSpacing: '1px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: expanded ? 'space-between' : 'center',
              transition: 'color 0.2s',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.color = 'rgba(255, 255, 255, 0.8)')}
            onMouseLeave={(e) => (e.currentTarget.style.color = 'rgba(255, 255, 255, 0.5)')}
          >
            {expanded ? 'Forge' : '🔨'}
            {expanded && (
              <svg
                width="10"
                height="10"
                viewBox="0 0 12 12"
                fill="currentColor"
                style={{
                  transform: forgeOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                  transition: 'transform 0.2s',
                }}
              >
                <path d="M2 4L6 8L10 4" stroke="currentColor" strokeWidth="2" fill="none" />
              </svg>
            )}
          </button>

          {(forgeOpen || !expanded) && (
            <div>
              {forgeItems.map((item) => (
                <Link key={item.name} href={item.href}>
                  <div
                    style={{
                      padding: expanded ? '10px 16px 10px 24px' : '10px',
                      color: 'rgba(255, 255, 255, 0.8)',
                      fontSize: '14px',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: expanded ? 'flex-start' : 'center',
                      gap: '12px',
                      transition: 'background 0.2s, color 0.2s',
                      borderLeft: expanded ? '3px solid transparent' : 'none',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = 'rgba(255, 107, 53, 0.1)';
                      e.currentTarget.style.color = '#ff6b35';
                      e.currentTarget.style.borderLeftColor = '#ff6b35';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = 'transparent';
                      e.currentTarget.style.color = 'rgba(255, 255, 255, 0.8)';
                      e.currentTarget.style.borderLeftColor = 'transparent';
                    }}
                  >
                    <span style={{ fontSize: '16px' }}>{item.icon}</span>
                    {expanded && <span>{item.name}</span>}
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Resources Section */}
        <div style={{ marginTop: '16px' }}>
          <button
            onClick={handleToggleResourcesDropdown}
            style={{
              width: '100%',
              padding: expanded ? '12px 16px' : '12px 10px',
              backgroundColor: 'transparent',
              border: 'none',
              color: 'rgba(255, 255, 255, 0.5)',
              fontSize: '12px',
              fontWeight: '600',
              textTransform: 'uppercase',
              letterSpacing: '1px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: expanded ? 'space-between' : 'center',
              transition: 'color 0.2s',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.color = 'rgba(255, 255, 255, 0.8)')}
            onMouseLeave={(e) => (e.currentTarget.style.color = 'rgba(255, 255, 255, 0.5)')}
          >
            {expanded ? 'Resources' : '📚'}
            {expanded && (
              <svg
                width="10"
                height="10"
                viewBox="0 0 12 12"
                fill="currentColor"
                style={{
                  transform: resourcesOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                  transition: 'transform 0.2s',
                }}
              >
                <path d="M2 4L6 8L10 4" stroke="currentColor" strokeWidth="2" fill="none" />
              </svg>
            )}
          </button>

          {(resourcesOpen || !expanded) && (
            <div>
          {resourceItems.map((item) => (
            <Link key={item.name} href={item.href}>
              <div
                style={{
                  padding: expanded ? '10px 16px 10px 24px' : '10px',
                  color: 'rgba(255, 255, 255, 0.8)',
                  fontSize: '14px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: expanded ? 'flex-start' : 'center',
                  gap: '12px',
                  transition: 'background 0.2s, color 0.2s',
                  borderLeft: expanded ? '3px solid transparent' : 'none',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = 'rgba(255, 107, 53, 0.1)';
                  e.currentTarget.style.color = '#ff6b35';
                  e.currentTarget.style.borderLeftColor = '#ff6b35';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = 'transparent';
                  e.currentTarget.style.color = 'rgba(255, 255, 255, 0.8)';
                  e.currentTarget.style.borderLeftColor = 'transparent';
                }}
              >
                <span style={{ fontSize: '16px' }}>{item.icon}</span>
                {expanded && <span>{item.name}</span>}
              </div>
            </Link>
          ))}
            </div>
          )}
        </div>
      </nav>

      {/* Bottom Section - User Profile, Settings & Sign Out */}
      <div
        style={{
          borderTop: '1px solid rgba(255, 255, 255, 0.1)',
          padding: '12px 0',
          flexShrink: 0,
          marginTop: 'auto',
        }}
      >
        {/* User Profile */}
        {user && (
          <Link href="/profile-setup">
            <div
              style={{
                padding: expanded ? '12px 16px' : '12px 10px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: expanded ? 'flex-start' : 'center',
                gap: '12px',
                cursor: 'pointer',
                transition: 'background 0.2s',
                marginBottom: '8px',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = 'rgba(255, 107, 53, 0.1)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'transparent';
              }}
            >
              <div style={{
                width: expanded ? '40px' : '36px',
                height: expanded ? '40px' : '36px',
                borderRadius: '50%',
                overflow: 'hidden',
                backgroundColor: 'rgba(255, 255, 255, 0.1)',
                border: '2px solid rgba(255, 255, 255, 0.2)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}>
                {profile?.avatar_url ? (
                  <Image
                    src={profile.avatar_url}
                    alt="Avatar"
                    width={40}
                    height={40}
                    style={{ objectFit: 'cover', width: '100%', height: '100%' }}
                  />
                ) : (
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth="1.5">
                    <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" />
                    <circle cx="12" cy="7" r="4" />
                  </svg>
                )}
              </div>
              {expanded && (
                <div style={{ overflow: 'hidden' }}>
                  <div style={{
                    color: '#fff',
                    fontSize: '14px',
                    fontWeight: '500',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}>
                    {profile?.username || 'User'}
                  </div>
                </div>
              )}
            </div>
          </Link>
        )}

        {/* Dev Image Reload - only in development */}
        {process.env.NODE_ENV === 'development' && (
          <div
            onClick={async () => {
              const newVer = String(Date.now());
              (window as any).__imageVersion = newVer;
              // Persist the version to sessionStorage so it survives page refreshes
              try {
                sessionStorage.setItem('dev-image-version', newVer);
              } catch (e) {}
              if ((window as any).__preloadedImages) (window as any).__preloadedImages.clear();
              if ((window as any).__failedImages) (window as any).__failedImages.clear();
              // Clear sessionStorage caches for preloaded/failed images
              try {
                sessionStorage.removeItem('preloaded-images-cache');
                sessionStorage.removeItem('failed-images-cache');
              } catch (e) {}
              
              // Force browser to bypass HTTP cache by re-fetching images with cache: 'reload'
              // and updating the src attributes with new version query params
              try {
                const imgs = Array.from(document.querySelectorAll<HTMLImageElement>('img[src*="/images/"]'));
                await Promise.all(imgs.map(async (img) => {
                  try {
                    const url = new URL(img.src, window.location.origin);
                    url.searchParams.set('v', newVer);
                    // Force browser to fetch fresh from server, bypassing cache
                    await fetch(url.toString(), { cache: 'reload', credentials: 'same-origin' });
                    // Update the img src to trigger React re-render with new URL
                    img.src = url.toString();
                  } catch (e) {
                    // ignore individual failures
                  }
                }));

                // Also handle CSS background-image elements
                const bgEls = Array.from(document.querySelectorAll<HTMLElement>('[style*="/images/"]'));
                await Promise.all(bgEls.map(async (el) => {
                  try {
                    const bg = el.style.backgroundImage || '';
                    const match = bg.match(/url\(([^)]+)\)/);
                    if (!match) return;
                    let bgUrl = match[1].replace(/(^\s*['"]|['"]\s*$)/g, '');
                    const url = new URL(bgUrl, window.location.origin);
                    url.searchParams.set('v', newVer);
                    await fetch(url.toString(), { cache: 'reload', credentials: 'same-origin' });
                    el.style.backgroundImage = `url('${url.toString()}')`;
                  } catch (e) {
                    // ignore
                  }
                }));
              } catch (e) {
                // ignore global failure
              }
              
              window.dispatchEvent(new Event('images:reload'));
              console.info('[DevImageReloader] bumped __imageVersion to', newVer, '- forced browser cache refresh');
            }}
            style={{
              padding: expanded ? '10px 16px 10px 24px' : '10px',
              color: 'rgba(239, 68, 68, 0.9)',
              fontSize: '14px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: expanded ? 'flex-start' : 'center',
              gap: '12px',
              transition: 'background 0.2s, color 0.2s',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = 'rgba(239, 68, 68, 0.1)';
              e.currentTarget.style.color = '#ef4444';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'transparent';
              e.currentTarget.style.color = 'rgba(239, 68, 68, 0.9)';
            }}
            title="Force reload card images (dev only)"
          >
            <span style={{ fontSize: '16px' }}>🔄</span>
            {expanded && <span>Reload Images</span>}
          </div>
        )}

        {/* Settings */}
        <Link href="/settings">
          <div
            style={{
              padding: expanded ? '10px 16px 10px 24px' : '10px',
              color: 'rgba(255, 255, 255, 0.8)',
              fontSize: '14px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: expanded ? 'flex-start' : 'center',
              gap: '12px',
              transition: 'background 0.2s, color 0.2s',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = 'rgba(255, 107, 53, 0.1)';
              e.currentTarget.style.color = '#ff6b35';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'transparent';
              e.currentTarget.style.color = 'rgba(255, 255, 255, 0.8)';
            }}
          >
            <span style={{ fontSize: '16px' }}>⚙️</span>
            {expanded && <span>Settings</span>}
          </div>
        </Link>

        {/* Sign Out */}
        <div
          onClick={handleSignOut}
          style={{
            padding: expanded ? '10px 16px 10px 24px' : '10px',
            color: 'rgba(255, 100, 100, 0.8)',
            fontSize: '14px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: expanded ? 'flex-start' : 'center',
            gap: '12px',
            transition: 'background 0.2s, color 0.2s',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = 'rgba(255, 107, 53, 0.1)';
            e.currentTarget.style.color = '#ff6464';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = 'transparent';
            e.currentTarget.style.color = 'rgba(255, 100, 100, 0.8)';
          }}
        >
          <span style={{ fontSize: '16px' }}>🚪</span>
          {expanded && <span>Sign Out</span>}
        </div>
      </div>
    </aside>
  );
}
