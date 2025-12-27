'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabaseClient'
import { useRouter } from 'next/navigation'
import Sidebar from '@/components/layout/Sidebar'
import { NewCampaignModal, CampaignTab } from '@/components/campaign'
import { CharacterTab } from '@/components/character'
import { useGame } from '@/context/GameContext'
import { Campaign } from '@/types/campaign'

type ContentTab = 'campaigns' | 'maps' | 'guilds' | 'characters' | 'creatures' | 'spells' | 'items'

const allTabs: { id: ContentTab; label: string; icon: string; description: string }[] = [
  { id: 'campaigns', label: 'Campaigns', icon: '🗺️', description: 'Manage your campaigns and adventures. Create epic stories, invite players, and track your campaign progress across multiple sessions.' },
  { id: 'maps', label: 'Maps', icon: '🧭', description: 'Design and organize battle maps, world maps, and dungeon layouts. Visualize your adventures and plan encounters.' },
  { id: 'guilds', label: 'Guilds', icon: '🏰', description: 'Create and manage guilds, factions, and organizations. Define their goals, members, and relationships within your world.' },
  { id: 'characters', label: 'Characters', icon: '⚔️', description: 'View and manage your player characters and NPCs. Track stats, inventory, backstories, and character development.' },
  { id: 'creatures', label: 'Creatures', icon: '🐉', description: 'Browse and create creatures for your encounters. Customize stats, abilities, and behaviors for memorable combat.' },
  { id: 'spells', label: 'Spells', icon: '✨', description: 'Explore the arcane arts. Browse spells by level, school, or class. Create custom spells for your campaigns.' },
  { id: 'items', label: 'Items', icon: '🎒', description: 'Discover magical items, weapons, armor, and equipment. Create unique treasures and manage loot tables.' },
]

const playerTabs: ContentTab[] = ['campaigns', 'characters']

// Helper to safely read localStorage (handles SSR)
const getInitialGameMaster = () => {
  if (typeof window !== 'undefined') {
    return localStorage.getItem('sidebarGameMaster') === 'true'
  }
  return false
}

export default function DashboardPage() {
  const [user, setUser] = useState<any>(null)
  const [profile, setProfile] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<ContentTab>('campaigns')
  const [isGameMaster, setIsGameMaster] = useState(false)
  const [gmLoaded, setGmLoaded] = useState(false)
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [campaigns, setCampaigns] = useState<Campaign[]>([])
  const [loadingCampaigns, setLoadingCampaigns] = useState(false)
  const { selectedGame } = useGame()
  const router = useRouter()

  // Load GM mode from localStorage on mount
  useEffect(() => {
    const savedGameMaster = localStorage.getItem('sidebarGameMaster') === 'true'
    setIsGameMaster(savedGameMaster)
    setGmLoaded(true)

    // Listen for custom event from sidebar toggle (same-tab)
    const handleGameMasterToggle = (e: CustomEvent<{ isGameMaster: boolean }>) => {
      setIsGameMaster(e.detail.isGameMaster)
    }

    // Listen for storage changes (cross-tab)
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'sidebarGameMaster') {
        setIsGameMaster(e.newValue === 'true')
      }
    }

    window.addEventListener('gameMasterToggle', handleGameMasterToggle as EventListener)
    window.addEventListener('storage', handleStorageChange)
    return () => {
      window.removeEventListener('gameMasterToggle', handleGameMasterToggle as EventListener)
      window.removeEventListener('storage', handleStorageChange)
    }
  }, [])

  // Filter tabs based on player/GM mode
  const tabs = isGameMaster 
    ? allTabs 
    : allTabs.filter(tab => playerTabs.includes(tab.id))

  // Reset active tab if it's not available in current mode
  useEffect(() => {
    if (!isGameMaster && !playerTabs.includes(activeTab)) {
      setActiveTab('campaigns')
    }
  }, [isGameMaster, activeTab])

  // Fetch campaigns when user, game, or GM mode changes
  const fetchCampaigns = async () => {
    if (!user) return
    
    setLoadingCampaigns(true)
    try {
      if (isGameMaster) {
        // GM: Fetch campaigns they own
        let query = supabase
          .from('campaigns')
          .select('*')
          .eq('owner_id', user.id)
          .order('created_at', { ascending: false })

        // Filter by game system (Tables & Tops shows all)
        if (selectedGame !== 'Tables & Tops') {
          query = query.eq('game_system', selectedGame)
        }

        const { data, error } = await query
        if (error) throw error
        setCampaigns(data || [])
      } else {
        // Player: Fetch campaigns they've joined
        let query = supabase
          .from('campaign_players')
          .select(`
            campaign_id,
            campaigns (
              id, name, description, image_url, game_system, 
              invite_code, is_public, max_players, created_at
            )
          `)
          .eq('player_id', user.id)

        const { data, error } = await query
        if (error) throw error
        
        // Extract campaigns from join result and filter by game
        let playerCampaigns = data?.map((cp: any) => cp.campaigns).filter(Boolean) || []
        
        // Filter by game system (Tables & Tops shows all)
        if (selectedGame !== 'Tables & Tops') {
          playerCampaigns = playerCampaigns.filter((c: Campaign) => c.game_system === selectedGame)
        }
        
        setCampaigns(playerCampaigns)
      }
    } catch (err) {
      console.error('Error fetching campaigns:', err)
    } finally {
      setLoadingCampaigns(false)
    }
  }

  useEffect(() => {
    if (user && gmLoaded) {
      fetchCampaigns()
    }
  }, [user, selectedGame, isGameMaster, gmLoaded])

  useEffect(() => {
    const checkUser = async () => {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) {
        router.push('/login')
      } else {
        setUser(session.user)
        // Fetch profile
        const { data: profileData } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', session.user.id)
          .single()
        setProfile(profileData)
        setLoading(false)
      }
    }
    checkUser()
  }, [router])

  if (loading || !gmLoaded) {
    return (
      <div style={{ display: 'flex', minHeight: '100vh', alignItems: 'center', justifyContent: 'center' }}>
        <p style={{ color: 'white' }}>Loading...</p>
      </div>
    )
  }

  const displayName = profile?.first_name || profile?.username || user?.email?.split('@')[0] || 'Adventurer'

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden' }}>
      <Sidebar />
      <main style={{ flex: 1, overflow: 'auto', display: 'flex', flexDirection: 'column' }}>
        {/* Page Title with background */}
        <div 
          style={{
            backgroundColor: 'rgba(0, 0, 0, 0.7)',
            backdropFilter: 'blur(12px)',
            WebkitBackdropFilter: 'blur(12px)',
            padding: '24px 40px',
            textAlign: 'center',
            flexShrink: 0,
          }}
        >
          <h1 style={{ 
            fontSize: '42px', 
            fontWeight: 'bold', 
            color: '#fff',
            marginBottom: '8px'
          }}>
            Dashboard
          </h1>
          <p style={{ 
            fontSize: '18px', 
            color: 'rgba(255, 255, 255, 0.6)'
          }}>
            Welcome back, {displayName}!
          </p>
        </div>

        {/* Content Area */}
        <div style={{ padding: '24px', flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
          {/* Tabs */}
          <div style={{
            display: 'flex',
            gap: '0',
            alignItems: 'flex-end',
            marginBottom: '0',
            overflowX: 'auto',
            flexShrink: 0,
          }}>
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                style={{
                  padding: activeTab === tab.id ? '16px 28px' : '12px 20px',
                  borderRadius: '12px 12px 0 0',
                  border: activeTab === tab.id 
                    ? '1px solid rgba(255, 255, 255, 0.15)' 
                    : '1px solid transparent',
                  borderBottom: 'none',
                  background: activeTab === tab.id 
                    ? 'rgba(0, 0, 0, 0.7)' 
                    : 'rgba(0, 0, 0, 0.3)',
                  color: activeTab === tab.id ? '#f59e0b' : 'rgba(255, 255, 255, 0.5)',
                  fontSize: activeTab === tab.id ? '15px' : '14px',
                  fontWeight: activeTab === tab.id ? '600' : '500',
                  cursor: 'pointer',
                  transition: 'all 0.25s ease',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  whiteSpace: 'nowrap',
                  transform: activeTab === tab.id ? 'translateY(1px)' : 'translateY(0)',
                  zIndex: activeTab === tab.id ? 10 : 1,
                  position: 'relative',
                  marginRight: '-1px',
                }}
                onMouseEnter={(e) => {
                  if (activeTab !== tab.id) {
                    e.currentTarget.style.background = 'rgba(0, 0, 0, 0.5)'
                    e.currentTarget.style.color = 'rgba(255, 255, 255, 0.8)'
                  }
                }}
                onMouseLeave={(e) => {
                  if (activeTab !== tab.id) {
                    e.currentTarget.style.background = 'rgba(0, 0, 0, 0.3)'
                    e.currentTarget.style.color = 'rgba(255, 255, 255, 0.5)'
                  }
                }}
              >
                <span>{tab.icon}</span>
                <span>{tab.label}</span>
              </button>
            ))}
          </div>

          {/* Tab Content - Flex container to fill space */}
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
            {activeTab === 'campaigns' && (
              <CampaignTab
                campaigns={campaigns}
                isLoading={loadingCampaigns}
                isGameMaster={isGameMaster}
                onCampaignClick={(id) => console.log('Open campaign:', id)}
                onCreateClick={() => setShowCreateModal(true)}
                onJoinClick={() => console.log('Join campaign')}
              />
            )}

            {activeTab === 'characters' && (
              <CharacterTab
                characters={[]}
                isLoading={false}
                onCharacterClick={(id) => console.log('Open character:', id)}
                onCreateClick={() => router.push('/character-forge')}
              />
            )}

            {/* Other Tabs - Generic Content */}
            {activeTab !== 'campaigns' && activeTab !== 'characters' && (
              <div style={{
                backgroundColor: 'rgba(0, 0, 0, 0.7)',
                backdropFilter: 'blur(12px)',
                WebkitBackdropFilter: 'blur(12px)',
                borderRadius: '0 12px 12px 12px',
                padding: '24px',
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                minHeight: 0,
                border: '1px solid rgba(255, 255, 255, 0.1)',
                borderTop: '1px solid rgba(255, 255, 255, 0.15)',
              }}>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '20px',
              }}>
                <h2 style={{ fontSize: '24px', fontWeight: '600', color: 'white' }}>
                  My {tabs.find(t => t.id === activeTab)?.label}
                </h2>
                <button
                  style={{
                    padding: '10px 20px',
                    borderRadius: '8px',
                    border: 'none',
                    background: 'linear-gradient(135deg, #f59e0b, #d97706)',
                    color: 'white',
                    fontSize: '14px',
                    fontWeight: '600',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    transition: 'transform 0.2s, box-shadow 0.2s',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-2px)'
                    e.currentTarget.style.boxShadow = '0 4px 12px rgba(245, 158, 11, 0.4)'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)'
                    e.currentTarget.style.boxShadow = 'none'
                  }}
                >
                  <span>+</span>
                  Create New
                </button>
              </div>
              <div style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                flex: 1,
                color: 'rgba(255, 255, 255, 0.5)',
              }}>
                <div style={{
                  fontSize: '64px',
                  marginBottom: '16px',
                  opacity: 0.5,
                }}>
                  {tabs.find(t => t.id === activeTab)?.icon}
                </div>
                <p style={{ fontSize: '18px', marginBottom: '8px' }}>
                  No {tabs.find(t => t.id === activeTab)?.label.toLowerCase()} yet
                </p>
                <p style={{ fontSize: '14px' }}>
                  Create your first {activeTab.slice(0, -1)} to get started!
                </p>
              </div>
            </div>
            )}
          </div>
        </div>

        {/* Description Bar - Full width at bottom like Character Forge */}
        <div style={{
          backgroundColor: 'rgba(0,0,0,0.7)',
          backdropFilter: 'blur(12px)',
          WebkitBackdropFilter: 'blur(12px)',
          borderRadius: '0',
          padding: '24px',
          border: '1px solid rgba(255,255,255,0.1)',
          flexShrink: 0,
          width: '100%'
        }}>
          <p style={{ 
            color: 'rgb(209, 213, 219)', 
            fontSize: '14px',
            marginBottom: '16px',
            lineHeight: '1.6'
          }}>
            {tabs.find(t => t.id === activeTab)?.description}
          </p>
        </div>
      </main>

      {/* Campaign Create Modal */}
      <NewCampaignModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onCreated={fetchCampaigns}
        selectedGame={selectedGame}
        userId={user?.id}
      />
    </div>
  )
}
