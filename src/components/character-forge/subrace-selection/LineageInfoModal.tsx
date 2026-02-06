'use client';

import React, { useState, useEffect } from 'react';

// LocalStorage key for "do not show again" preference - per race
const getLineageInfoModalKey = (raceName: string) => `lineageInfoModalDismissed_${raceName.toLowerCase()}`;

// Race-specific lineage content
interface LineageContent {
  title: string;
  sections: {
    title: string;
    paragraphs: string[];
    italic?: string;
  }[];
}

const raceLineageContent: Record<string, LineageContent> = {
  tiefling: {
    title: 'Tiefling Lineage Traits',
    sections: [
      {
        title: 'Fiendish Legacy',
        paragraphs: [
          'You are the recipient of a legacy that grants you supernatural abilities. Choose a legacy from the Fiendish Legacies table. You gain the level 1 benefit of the chosen legacy.',
          'When you reach character levels 3 and 5, you learn a higher-level spell, as shown on the table. You always have that spell prepared. You can cast it once without a spell slot, and you regain the ability to cast it in that way when you finish a Long Rest. You can also cast the spell using any spell slots you have of the appropriate level.',
        ],
        italic: 'Intelligence, Wisdom, or Charisma is your spellcasting ability for the spells you cast with this trait (choose the ability when you select the legacy).',
      },
      {
        title: 'Otherworldly Presence',
        paragraphs: [
          'You know the Thaumaturgy cantrip. When you cast it with this trait, the spell uses the same spellcasting ability you use for your Fiendish Legacy trait.',
        ],
      },
    ],
  },
  elf: {
    title: 'Elven Lineage Traits',
    sections: [
      {
        title: 'Elven Lineage',
        paragraphs: [
          'You are part of a lineage that grants you supernatural abilities. Choose a lineage from the Elven Lineages table. You gain the level 1 benefit of the chosen lineage.',
          'When you reach character levels 3 and 5, you learn a higher-level spell, as shown on the table. You always have that spell prepared. You can cast it once without a spell slot, and you regain the ability to cast it in that way when you finish a Long Rest. You can also cast the spell using any spell slots you have of the appropriate level.',
        ],
        italic: 'Intelligence, Wisdom, or Charisma is your spellcasting ability for the spells you cast with this trait (choose the ability when you select the lineage).',
      },
      {
        title: 'Fey Ancestry',
        paragraphs: [
          'You have Advantage on saving throws you make to avoid or end the Charmed condition.',
        ],
      },
      {
        title: 'Keen Senses',
        paragraphs: [
          'You have proficiency in the Perception skill.',
        ],
      },
      {
        title: 'Trance',
        paragraphs: [
          'You don\'t need to sleep, and magic can\'t put you to sleep. You can finish a Long Rest in 4 hours if you spend those hours in a trancelike meditation, during which you retain consciousness.',
        ],
      },
    ],
  },
  dwarf: {
    title: 'Dwarven Lineage Traits',
    sections: [
      {
        title: 'Dwarven Resilience',
        paragraphs: [
          'You have Resistance to Poison damage. You also have Advantage on saving throws you make to avoid or end the Poisoned condition.',
        ],
      },
      {
        title: 'Dwarven Toughness',
        paragraphs: [
          'Your Hit Point maximum increases by 1, and it increases by 1 again whenever you gain a level.',
        ],
      },
      {
        title: 'Stonecunning',
        paragraphs: [
          'As a Bonus Action, you gain Tremorsense with a range of 60 feet for 10 minutes. You must be on a stone surface or touching a stone surface to use this Tremorsense. The stone can be natural or worked. You can use this Bonus Action a number of times equal to your Proficiency Bonus, and you regain all expended uses when you finish a Long Rest.',
        ],
      },
    ],
  },
  halfling: {
    title: 'Halfling Lineage Traits',
    sections: [
      {
        title: 'Brave',
        paragraphs: [
          'You have Advantage on saving throws you make to avoid or end the Frightened condition.',
        ],
      },
      {
        title: 'Halfling Nimbleness',
        paragraphs: [
          'You can move through the space of any creature that is a size larger than you, but you can\'t stop in the same space.',
        ],
      },
      {
        title: 'Luck',
        paragraphs: [
          'When you roll a 1 on the d20 of a D20 Test, you can reroll the die, and you must use the new roll.',
        ],
      },
      {
        title: 'Naturally Stealthy',
        paragraphs: [
          'You can take the Hide action even when you are obscured only by a creature that is at least one size larger than you.',
        ],
      },
    ],
  },
  human: {
    title: 'Human Lineage Traits',
    sections: [
      {
        title: 'Resourceful',
        paragraphs: [
          'You gain Heroic Inspiration whenever you finish a Long Rest.',
        ],
      },
      {
        title: 'Skillful',
        paragraphs: [
          'You gain proficiency in one skill of your choice.',
        ],
      },
      {
        title: 'Versatile',
        paragraphs: [
          'You gain an Origin feat of your choice.',
        ],
      },
    ],
  },
  dragonborn: {
    title: 'Dragonborn Lineage Traits',
    sections: [
      {
        title: 'Draconic Ancestry',
        paragraphs: [
          'Your lineage stems from a dragon progenitor. Choose the type of dragon from the Draconic Ancestors table. Your choice affects your Breath Weapon and Damage Resistance traits as well as your appearance.',
        ],
      },
      {
        title: 'Breath Weapon',
        paragraphs: [
          'When you take the Attack action on your turn, you can replace one of your attacks with an exhalation of magical energy in either a 15-foot Cone or a 30-foot Line that is 5 feet wide. Each creature in that area must make a Dexterity saving throw (DC 8 + your Constitution modifier + your Proficiency Bonus). On a failed save, a creature takes 1d10 damage of the type determined by your Draconic Ancestry. On a successful save, a creature takes half as much damage.',
          'This damage increases by 1d10 when you reach character levels 5 (2d10), 11 (3d10), and 17 (4d10). You can use this Breath Weapon a number of times equal to your Proficiency Bonus, and you regain all expended uses when you finish a Long Rest.',
        ],
      },
      {
        title: 'Damage Resistance',
        paragraphs: [
          'You have Resistance to the damage type determined by your Draconic Ancestry.',
        ],
      },
      {
        title: 'Darkvision',
        paragraphs: [
          'You have Darkvision with a range of 60 feet.',
        ],
      },
    ],
  },
  gnome: {
    title: 'Gnomish Lineage Traits',
    sections: [
      {
        title: 'Gnomish Lineage',
        paragraphs: [
          'You are part of a lineage that grants you supernatural abilities. Choose one of the following options: Forest Gnome or Rock Gnome.',
        ],
      },
      {
        title: 'Darkvision',
        paragraphs: [
          'You have Darkvision with a range of 60 feet.',
        ],
      },
      {
        title: 'Gnomish Cunning',
        paragraphs: [
          'You have Advantage on Intelligence, Wisdom, and Charisma saving throws.',
        ],
      },
    ],
  },
  goliath: {
    title: 'Goliath Lineage Traits',
    sections: [
      {
        title: 'Giant Ancestry',
        paragraphs: [
          'You are descended from Giants. Choose one of the following benefits—a supernatural boon from your ancestry.',
        ],
      },
      {
        title: 'Large Form',
        paragraphs: [
          'Starting at character level 5, you can change your size to Large as a Bonus Action if you\'re in a big enough space. This transformation lasts for 10 minutes or until you end it (no action required). For that duration, you have Advantage on Strength checks, and your Speed increases by 10 feet. Once you use this trait, you can\'t use it again until you finish a Long Rest.',
        ],
      },
      {
        title: 'Powerful Build',
        paragraphs: [
          'You have Advantage on any saving throw you make to end the Grappled condition. You also count as one size larger when determining your carrying capacity.',
        ],
      },
    ],
  },
  orc: {
    title: 'Orc Lineage Traits',
    sections: [
      {
        title: 'Adrenaline Rush',
        paragraphs: [
          'You can take the Dash action as a Bonus Action. When you do so, you gain a number of Temporary Hit Points equal to your Proficiency Bonus. You can use this trait a number of times equal to your Proficiency Bonus, and you regain all expended uses when you finish a Short or Long Rest.',
        ],
      },
      {
        title: 'Darkvision',
        paragraphs: [
          'You have Darkvision with a range of 120 feet.',
        ],
      },
      {
        title: 'Relentless Endurance',
        paragraphs: [
          'When you are reduced to 0 Hit Points but not killed outright, you can drop to 1 Hit Point instead. Once you use this trait, you can\'t do so again until you finish a Long Rest.',
        ],
      },
    ],
  },
  'half-elf': {
    title: 'Half-Elf Lineage Traits',
    sections: [
      {
        title: 'Fey Ancestry',
        paragraphs: [
          'You have Advantage on saving throws you make to avoid or end the Charmed condition.',
        ],
      },
      {
        title: 'Darkvision',
        paragraphs: [
          'You have Darkvision with a range of 60 feet.',
        ],
      },
      {
        title: 'Skill Versatility',
        paragraphs: [
          'You gain proficiency in two skills of your choice.',
        ],
      },
    ],
  },
  'half-orc': {
    title: 'Half-Orc Lineage Traits',
    sections: [
      {
        title: 'Darkvision',
        paragraphs: [
          'You have Darkvision with a range of 60 feet.',
        ],
      },
      {
        title: 'Relentless Endurance',
        paragraphs: [
          'When you are reduced to 0 Hit Points but not killed outright, you can drop to 1 Hit Point instead. Once you use this trait, you can\'t do so again until you finish a Long Rest.',
        ],
      },
      {
        title: 'Savage Attacks',
        paragraphs: [
          'When you score a Critical Hit with an attack roll and deal damage, you can add one extra die to the damage.',
        ],
      },
    ],
  },
};

// Default content for races not in the list
const defaultLineageContent: LineageContent = {
  title: 'Lineage Traits',
  sections: [
    {
      title: 'Lineage Features',
      paragraphs: [
        'Each lineage grants unique traits and abilities that reflect your heritage.',
      ],
    },
  ],
};

interface LineageInfoModalProps {
  isOpen: boolean;
  onClose: () => void;
  raceName?: string;
}

export default function LineageInfoModal({ isOpen, onClose, raceName = 'tiefling' }: LineageInfoModalProps) {
  const [doNotShowAgain, setDoNotShowAgain] = useState(false);
  const modalKey = getLineageInfoModalKey(raceName);

  const handleClose = () => {
    if (doNotShowAgain) {
      localStorage.setItem(modalKey, 'true');
    }
    onClose();
  };

  // Get content for this race
  const content = raceLineageContent[raceName.toLowerCase()] || defaultLineageContent;

  if (!isOpen) return null;

  return (
    <>
      {/* Dark overlay */}
      <div
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.4)',
          zIndex: 9999,
          animation: 'fadeIn 0.3s ease-out',
        }}
        onClick={handleClose}
      />
      {/* Modal container */}
      <div
        style={{
          position: 'fixed',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          backgroundColor: 'rgba(0, 0, 0, 0.85)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          borderRadius: 'clamp(12px, 1vw, 20px)',
          padding: 'clamp(20px, 1.8vw, 40px)',
          border: '2px solid rgba(255, 107, 53, 0.5)',
          boxShadow: '0 20px 60px rgba(0,0,0,0.5), 0 0 40px rgba(255, 107, 53, 0.2)',
          width: 'min(900px, 90vw)',
          maxHeight: '80vh',
          overflowY: 'auto',
          zIndex: 10000,
          animation: 'slideUp 0.3s ease-out',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          marginBottom: 'clamp(10px, 0.8vw, 18px)',
        }}>
          <h2 style={{
            color: '#ff6b35',
            fontSize: 'clamp(16px, 1.2vw, 26px)',
            fontWeight: '700',
            textTransform: 'uppercase',
            letterSpacing: '3px',
          }}>
            {content.title}
          </h2>
          <button
            onClick={handleClose}
            style={{
              background: 'none',
              border: 'none',
              color: 'rgba(255, 255, 255, 0.6)',
              fontSize: 'clamp(20px, 1.5vw, 32px)',
              cursor: 'pointer',
              padding: '4px 8px',
              transition: 'color 0.2s ease',
            }}
            onMouseEnter={(e) => e.currentTarget.style.color = '#ff6b35'}
            onMouseLeave={(e) => e.currentTarget.style.color = 'rgba(255, 255, 255, 0.6)'}
          >
            ×
          </button>
        </div>

        {/* Dynamic sections */}
        {content.sections.map((section, index) => (
          <div
            key={index}
            style={{
              backgroundColor: index === 0 ? 'rgba(255, 107, 53, 0.1)' : 'rgba(255, 255, 255, 0.05)',
              borderRadius: 'clamp(6px, 0.5vw, 12px)',
              padding: 'clamp(12px, 0.9vw, 22px)',
              marginBottom: 'clamp(10px, 0.8vw, 18px)',
              borderLeft: index === 0 ? '3px solid #ff6b35' : 'none',
            }}
          >
            <h3 style={{
              color: '#ff6b35',
              fontSize: 'clamp(12px, 0.85vw, 18px)',
              fontWeight: '600',
              textTransform: 'uppercase',
              letterSpacing: '2px',
              marginBottom: 'clamp(6px, 0.5vw, 12px)',
            }}>
              {section.title}
            </h3>
            {section.paragraphs.map((paragraph, pIndex) => (
              <p
                key={pIndex}
                style={{
                  color: 'rgba(255, 255, 255, 0.9)',
                  fontSize: 'clamp(11px, 0.75vw, 15px)',
                  lineHeight: '1.7',
                  marginBottom: pIndex < section.paragraphs.length - 1 ? 'clamp(8px, 0.6vw, 14px)' : section.italic ? 'clamp(8px, 0.6vw, 14px)' : 0,
                }}
              >
                {paragraph}
              </p>
            ))}
            {section.italic && (
              <p style={{
                color: 'rgba(255, 255, 255, 0.7)',
                fontSize: 'clamp(10px, 0.7vw, 14px)',
                lineHeight: '1.6',
                fontStyle: 'italic',
              }}>
                {section.italic}
              </p>
            )}
          </div>
        ))}

        {/* Footer with checkbox and button */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          paddingTop: 'clamp(8px, 0.6vw, 16px)',
          borderTop: '1px solid rgba(255, 107, 53, 0.2)',
        }}>
          <label style={{
            display: 'flex',
            alignItems: 'center',
            gap: 'clamp(6px, 0.5vw, 12px)',
            cursor: 'pointer',
            color: 'rgba(255, 255, 255, 0.7)',
            fontSize: 'clamp(11px, 0.75vw, 14px)',
          }}>
            <input
              type="checkbox"
              checked={doNotShowAgain}
              onChange={(e) => setDoNotShowAgain(e.target.checked)}
              style={{
                width: 'clamp(14px, 0.9vw, 18px)',
                height: 'clamp(14px, 0.9vw, 18px)',
                accentColor: '#ff6b35',
                cursor: 'pointer',
              }}
            />
            Do not show again
          </label>
          <button
            onClick={handleClose}
            style={{
              backgroundColor: '#ff6b35',
              color: '#fff',
              border: 'none',
              borderRadius: 'clamp(4px, 0.4vw, 10px)',
              padding: 'clamp(8px, 0.6vw, 14px) clamp(16px, 1.2vw, 28px)',
              fontSize: 'clamp(11px, 0.75vw, 15px)',
              fontWeight: '600',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = '#ff8c5a';
              e.currentTarget.style.transform = 'scale(1.02)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = '#ff6b35';
              e.currentTarget.style.transform = 'scale(1)';
            }}
          >
            Got it!
          </button>
        </div>
      </div>

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes slideUp {
          from { 
            opacity: 0;
            transform: translate(-50%, -50%) translateY(20px);
          }
          to { 
            opacity: 1;
            transform: translate(-50%, -50%) translateY(0);
          }
        }
      `}</style>
    </>
  );
}

// Helper function to check if modal should be shown for a specific race
export function shouldShowLineageInfoModal(raceName: string): boolean {
  if (typeof window === 'undefined') return true;
  return localStorage.getItem(getLineageInfoModalKey(raceName)) !== 'true';
}

// Helper function to reset the "do not show again" preference for a race
export function resetLineageInfoModalPreference(raceName: string): void {
  if (typeof window !== 'undefined') {
    localStorage.removeItem(getLineageInfoModalKey(raceName));
  }
}
