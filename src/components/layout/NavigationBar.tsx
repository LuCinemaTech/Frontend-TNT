'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useState, useRef, useEffect } from 'react';
import { useGame, GameSystem } from '@/context/GameContext';
import { supabase } from '@/lib/supabaseClient';
import { User } from '@supabase/supabase-js';

const gameOptions: { value: GameSystem; label: string; shortLabel: string }[] = [
  { value: 'Tables & Tops', label: 'Tables & Tops', shortLabel: 'T&T' },
  { value: 'Dungeons & Dragons 5e', label: 'Dungeons & Dragons 5e', shortLabel: 'D&D 5e' },
  { value: 'Pathfinder', label: 'Pathfinder', shortLabel: 'PF' },
  { value: 'Daggerheart', label: 'Daggerheart', shortLabel: 'DH' },
];

interface UserProfile {
  avatar_url: string | null;
  username: string | null;
}

export default function NavigationBar() {
  const { selectedGame, setSelectedGame } = useGame();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setIsUserMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Check for authenticated user
  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      if (session?.user) {
        fetchProfile(session.user.id);
      }
    });

    // Listen for auth changes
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
      .select('avatar_url, username')
      .eq('id', userId)
      .single();
    
    if (data) {
      setProfile(data);
    }
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    setIsUserMenuOpen(false);
  };

  return (
    <header style={{ backgroundColor: 'rgba(0, 0, 0, 0.8)', height: '60px', paddingLeft: '10px', paddingRight: '10px' }}>
      <div className="container mx-auto h-full">
        <div className="flex items-center h-full" style={{ position: 'relative' }}>
          {/* Left: Logo and Brand Dropdown - Fixed width */}
          <div className="flex items-center gap-3" ref={dropdownRef} style={{ width: '280px', flexShrink: 0 }}>
            <Link href="/">
              <img 
                src="/images/icons/logo/logo.png" 
                alt="Logo" 
                style={{ width: '65px', height: '60px', borderRadius: '50%', cursor: 'pointer' }}
              />
            </Link>
            <div className="relative">
              <button
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                className="flex items-center gap-2 text-xl font-bold hover:opacity-80 transition-opacity"
                style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer' }}
              >
                {selectedGame}
                <svg 
                  width="12" 
                  height="12" 
                  viewBox="0 0 12 12" 
                  fill="currentColor"
                  style={{ transform: isDropdownOpen ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s' }}
                >
                  <path d="M2 4L6 8L10 4" stroke="currentColor" strokeWidth="2" fill="none"/>
                </svg>
              </button>
              
              {isDropdownOpen && (
                <div 
                  style={{
                    position: 'absolute',
                    top: '100%',
                    left: '0',
                    marginTop: '8px',
                    backgroundColor: 'rgba(0, 0, 0, 0.95)',
                    border: '1px solid rgba(255, 255, 255, 0.2)',
                    borderRadius: '6px',
                    minWidth: '220px',
                    zIndex: 1000,
                    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.5)'
                  }}
                >
                  {gameOptions.map((option) => (
                    <button
                      key={option.value}
                      onClick={() => {
                        setSelectedGame(option.value);
                        setIsDropdownOpen(false);
                      }}
                      style={{
                        display: 'block',
                        width: '100%',
                        padding: '12px 16px',
                        textAlign: 'left',
                        background: selectedGame === option.value ? 'rgba(255, 255, 255, 0.1)' : 'none',
                        border: 'none',
                        color: selectedGame === option.value ? '#fff' : 'rgba(255, 255, 255, 0.7)',
                        cursor: 'pointer',
                        fontSize: '14px',
                        transition: 'background 0.2s'
                      }}
                      onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)'}
                      onMouseLeave={(e) => e.currentTarget.style.background = selectedGame === option.value ? 'rgba(255, 255, 255, 0.1)' : 'none'}
                    >
                      {option.label}
                      {option.value === 'Tables & Tops' && (
                        <span style={{ fontSize: '11px', color: 'rgba(255, 255, 255, 0.5)', marginLeft: '8px' }}>
                          (All Games)
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
          
          {/* Middle: Navigation Links - Centered absolutely */}
          <div className="flex items-center" style={{ gap: '40px', position: 'absolute', left: '50%', transform: 'translateX(-50%)' }}>
            <Link 
              href="/spells" 
              className="px-4 py-2 hover:opacity-80 transition-opacity"
              style={{ textDecoration: 'none', color: 'inherit' }}
            >
              Spells
            </Link>
            <Link 
              href="/creatures" 
              className="px-4 py-2 hover:opacity-80 transition-opacity"
              style={{ textDecoration: 'none', color: 'inherit' }}
            >
              Creatures
            </Link>
            <Link 
              href="/items" 
              className="px-4 py-2 hover:opacity-80 transition-opacity"
              style={{ textDecoration: 'none', color: 'inherit' }}
            >
              Items
            </Link>
          </div>
          
          {/* Right: Auth Links / User Avatar - Fixed width, aligned right */}
          <div className="flex items-center gap-1" style={{ gap: '6px', marginLeft: 'auto', width: '280px', justifyContent: 'flex-end' }}>
            {user ? (
              // User is logged in - show avatar
              <div ref={userMenuRef} style={{ position: 'relative' }}>
                <button
                  onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                  style={{
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    padding: '0',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                  }}
                >
                  <div style={{
                    width: '40px',
                    height: '40px',
                    borderRadius: '50%',
                    overflow: 'hidden',
                    backgroundColor: 'rgba(255, 255, 255, 0.1)',
                    border: '2px solid rgba(255, 255, 255, 0.2)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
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
                      // Blank avatar placeholder
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth="1.5">
                        <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" />
                        <circle cx="12" cy="7" r="4" />
                      </svg>
                    )}
                  </div>
                </button>

                {isUserMenuOpen && (
                  <div style={{
                    position: 'absolute',
                    top: '100%',
                    right: '0',
                    marginTop: '8px',
                    backgroundColor: 'rgba(0, 0, 0, 0.95)',
                    border: '1px solid rgba(255, 255, 255, 0.2)',
                    borderRadius: '8px',
                    minWidth: '180px',
                    zIndex: 1000,
                    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.5)',
                    overflow: 'hidden',
                  }}>
                    {profile?.username && (
                      <div style={{
                        padding: '12px 16px',
                        borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
                        color: 'rgba(255, 255, 255, 0.7)',
                        fontSize: '13px',
                      }}>
                        @{profile.username}
                      </div>
                    )}
                    <Link
                      href="/dashboard"
                      onClick={() => setIsUserMenuOpen(false)}
                      style={{
                        display: 'block',
                        padding: '12px 16px',
                        color: 'rgba(255, 255, 255, 0.8)',
                        textDecoration: 'none',
                        fontSize: '14px',
                        transition: 'background 0.2s',
                      }}
                      onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)'}
                      onMouseLeave={(e) => e.currentTarget.style.background = 'none'}
                    >
                      Dashboard
                    </Link>
                    <Link
                      href="/profile-setup"
                      onClick={() => setIsUserMenuOpen(false)}
                      style={{
                        display: 'block',
                        padding: '12px 16px',
                        color: 'rgba(255, 255, 255, 0.8)',
                        textDecoration: 'none',
                        fontSize: '14px',
                        transition: 'background 0.2s',
                      }}
                      onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)'}
                      onMouseLeave={(e) => e.currentTarget.style.background = 'none'}
                    >
                      Edit Profile
                    </Link>
                    <button
                      onClick={handleSignOut}
                      style={{
                        display: 'block',
                        width: '100%',
                        padding: '12px 16px',
                        color: '#ef4444',
                        background: 'none',
                        border: 'none',
                        borderTop: '1px solid rgba(255, 255, 255, 0.1)',
                        textAlign: 'left',
                        fontSize: '14px',
                        cursor: 'pointer',
                        transition: 'background 0.2s',
                      }}
                      onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)'}
                      onMouseLeave={(e) => e.currentTarget.style.background = 'none'}
                    >
                      Sign Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              // User is not logged in - show auth links
              <>
                <Link 
                  href="/signup" 
                  className="px-3 py-1"
                  style={{ textDecoration: 'none', color: 'rgba(255, 255, 255, 0.5)', fontSize: '13px' }}
                >
                  Signup
                </Link>
                <span style={{ color: 'rgba(255, 255, 255, 0.3)', fontSize: '13px' }}>|</span>
                <Link 
                  href="/login" 
                  className="px-3 py-1"
                  style={{ textDecoration: 'none', color: 'rgba(255, 255, 255, 0.5)', fontSize: '13px' }}
                >
                  Login
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
