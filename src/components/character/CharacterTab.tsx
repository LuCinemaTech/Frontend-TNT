'use client'

interface Character {
  id: string
  name: string
  race: string
  class: string
  level: number
  image_url: string | null
  campaign_id: string | null
  created_at: string
}

interface CharacterTabProps {
  characters: Character[]
  isLoading: boolean
  onCharacterClick: (characterId: string) => void
  onCreateClick: () => void
}

export default function CharacterTab({
  characters,
  isLoading,
  onCharacterClick,
  onCreateClick,
}: CharacterTabProps) {
  return (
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
      {/* Header */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '20px',
      }}>
        <h2 style={{ fontSize: '24px', fontWeight: '600', color: 'white' }}>
          My Characters
        </h2>
        
        <button
          onClick={onCreateClick}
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
          Create Character
        </button>
      </div>

      {/* Content */}
      {isLoading ? (
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '60px 20px',
          color: 'rgba(255, 255, 255, 0.5)',
        }}>
          Loading characters...
        </div>
      ) : characters.length > 0 ? (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))',
          gap: '20px',
        }}>
          {characters.map((character) => (
            <div
              key={character.id}
              onClick={() => onCharacterClick(character.id)}
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.05)',
                borderRadius: '12px',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                overflow: 'hidden',
                cursor: 'pointer',
                transition: 'all 0.3s ease',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-4px)'
                e.currentTarget.style.borderColor = 'rgba(245, 158, 11, 0.5)'
                e.currentTarget.style.boxShadow = '0 8px 24px rgba(0, 0, 0, 0.4)'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)'
                e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.1)'
                e.currentTarget.style.boxShadow = 'none'
              }}
            >
              {/* Character Image */}
              <div style={{
                height: '160px',
                backgroundColor: 'rgba(0, 0, 0, 0.3)',
                backgroundImage: character.image_url ? `url(${character.image_url})` : 'none',
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}>
                {!character.image_url && (
                  <span style={{ fontSize: '48px', opacity: 0.3 }}>⚔️</span>
                )}
              </div>

              {/* Character Info */}
              <div style={{ padding: '16px' }}>
                <h3 style={{
                  fontSize: '18px',
                  fontWeight: '600',
                  color: 'white',
                  marginBottom: '8px',
                }}>
                  {character.name}
                </h3>
                <p style={{
                  fontSize: '14px',
                  color: 'rgba(255, 255, 255, 0.6)',
                  marginBottom: '4px',
                }}>
                  {character.race} {character.class}
                </p>
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                }}>
                  <span style={{
                    padding: '4px 8px',
                    backgroundColor: 'rgba(245, 158, 11, 0.2)',
                    borderRadius: '4px',
                    color: '#f59e0b',
                    fontSize: '12px',
                    fontWeight: '600',
                  }}>
                    Level {character.level}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* Empty State */
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '60px 20px',
          color: 'rgba(255, 255, 255, 0.5)',
        }}>
          <div style={{
            fontSize: '64px',
            marginBottom: '16px',
            opacity: 0.5,
          }}>
            ⚔️
          </div>
          <p style={{ fontSize: '18px', marginBottom: '8px' }}>
            No characters yet
          </p>
          <p style={{ fontSize: '14px' }}>
            Create your first character to join campaigns!
          </p>
        </div>
      )}
    </div>
  )
}
