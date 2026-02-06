'use client';

import React from 'react';

interface ItemCardProps {
  name: string;
  quantity?: number;
  description?: string;
  value?: string; // e.g., "15 gp"
  weight?: string;
  type?: 'weapon' | 'armor' | 'tool' | 'gear' | 'currency' | 'consumable' | 'container';
  isSelected?: boolean;
  onClick?: () => void;
  compact?: boolean;
}

const TYPE_COLORS: Record<string, { bg: string; border: string; icon: string }> = {
  weapon: { bg: 'rgba(220, 38, 38, 0.15)', border: '#dc2626', icon: '⚔️' },
  armor: { bg: 'rgba(59, 130, 246, 0.15)', border: '#3b82f6', icon: '🛡️' },
  tool: { bg: 'rgba(168, 85, 247, 0.15)', border: '#a855f7', icon: '🔧' },
  gear: { bg: 'rgba(34, 197, 94, 0.15)', border: '#22c55e', icon: '🎒' },
  currency: { bg: 'rgba(251, 191, 36, 0.15)', border: '#fbbf24', icon: '💰' },
  consumable: { bg: 'rgba(236, 72, 153, 0.15)', border: '#ec4899', icon: '🧪' },
  container: { bg: 'rgba(107, 114, 128, 0.15)', border: '#6b7280', icon: '📦' },
};

export default function ItemCard({
  name,
  quantity = 1,
  description,
  value,
  weight,
  type = 'gear',
  isSelected = false,
  onClick,
  compact = false,
}: ItemCardProps) {
  const typeStyle = TYPE_COLORS[type] || TYPE_COLORS.gear;

  return (
    <div
      onClick={onClick}
      style={{
        backgroundColor: isSelected ? typeStyle.bg : 'rgba(0, 0, 0, 0.4)',
        backdropFilter: 'blur(4px)',
        WebkitBackdropFilter: 'blur(4px)',
        borderRadius: compact ? '6px' : '8px',
        border: `1px solid ${isSelected ? typeStyle.border : 'rgba(255, 255, 255, 0.1)'}`,
        padding: compact ? '8px 10px' : '10px 12px',
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        cursor: onClick ? 'pointer' : 'default',
        transition: 'all 0.2s ease',
      }}
      onMouseEnter={(e) => {
        if (onClick) {
          e.currentTarget.style.backgroundColor = typeStyle.bg;
          e.currentTarget.style.borderColor = `${typeStyle.border}60`;
        }
      }}
      onMouseLeave={(e) => {
        if (onClick && !isSelected) {
          e.currentTarget.style.backgroundColor = 'rgba(0, 0, 0, 0.4)';
          e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.1)';
        }
      }}
    >
      {/* Icon */}
      <span
        style={{
          fontSize: compact ? '14px' : '18px',
          flexShrink: 0,
        }}
      >
        {typeStyle.icon}
      </span>

      {/* Content */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <span
            style={{
              color: isSelected ? typeStyle.border : 'rgba(255, 255, 255, 0.9)',
              fontSize: compact ? '12px' : '13px',
              fontWeight: '600',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {name}
          </span>
          {quantity > 1 && (
            <span
              style={{
                color: 'rgba(255, 255, 255, 0.5)',
                fontSize: compact ? '10px' : '11px',
                fontWeight: '500',
              }}
            >
              ×{quantity}
            </span>
          )}
        </div>

        {description && !compact && (
          <p
            style={{
              margin: '4px 0 0 0',
              color: 'rgba(255, 255, 255, 0.6)',
              fontSize: '11px',
              lineHeight: '1.4',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
            }}
          >
            {description}
          </p>
        )}
      </div>

      {/* Value/Weight */}
      {(value || weight) && (
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'flex-end',
            gap: '2px',
            flexShrink: 0,
          }}
        >
          {value && (
            <span
              style={{
                color: '#fbbf24',
                fontSize: compact ? '10px' : '11px',
                fontWeight: '600',
              }}
            >
              {value}
            </span>
          )}
          {weight && (
            <span
              style={{
                color: 'rgba(255, 255, 255, 0.4)',
                fontSize: compact ? '9px' : '10px',
              }}
            >
              {weight}
            </span>
          )}
        </div>
      )}
    </div>
  );
}

// Helper component for displaying equipment lists
interface EquipmentListProps {
  equipment: string;
  compact?: boolean;
}

export function EquipmentList({ equipment, compact = false }: EquipmentListProps) {
  // Parse equipment string into items
  const parseEquipment = (equipStr: string): { name: string; quantity: number; value?: string }[] => {
    const items: { name: string; quantity: number; value?: string }[] = [];
    
    // Split by comma or 'and'
    const parts = equipStr.split(/,\s*(?:and\s+)?|(?:\s+and\s+)/i);
    
    parts.forEach(part => {
      const trimmed = part.trim();
      if (!trimmed) return;
      
      // Check for gold/silver/copper
      const coinMatch = trimmed.match(/^(\d+)\s*(gp|sp|cp)$/i);
      if (coinMatch) {
        items.push({
          name: `${coinMatch[1]} ${coinMatch[2].toLowerCase()}`,
          quantity: 1,
          value: `${coinMatch[1]} ${coinMatch[2].toLowerCase()}`,
        });
        return;
      }
      
      // Check for quantity prefix
      const qtyMatch = trimmed.match(/^(\d+)\s+(.+)$/);
      if (qtyMatch) {
        items.push({
          name: qtyMatch[2],
          quantity: parseInt(qtyMatch[1]),
        });
      } else {
        // Check for "a" or "an" prefix
        const articleMatch = trimmed.match(/^(?:a|an)\s+(.+)$/i);
        items.push({
          name: articleMatch ? articleMatch[1] : trimmed,
          quantity: 1,
        });
      }
    });
    
    return items;
  };

  const items = parseEquipment(equipment);

  // Determine item type based on name
  const getItemType = (name: string): ItemCardProps['type'] => {
    const nameLower = name.toLowerCase();
    if (nameLower.includes('gp') || nameLower.includes('sp') || nameLower.includes('cp')) return 'currency';
    if (nameLower.includes('sword') || nameLower.includes('dagger') || nameLower.includes('bow') || nameLower.includes('staff')) return 'weapon';
    if (nameLower.includes('armor') || nameLower.includes('shield')) return 'armor';
    if (nameLower.includes('tool') || nameLower.includes('kit')) return 'tool';
    if (nameLower.includes('potion') || nameLower.includes('vial')) return 'consumable';
    if (nameLower.includes('pack') || nameLower.includes('pouch') || nameLower.includes('bag')) return 'container';
    return 'gear';
  };

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: compact ? '4px' : '6px',
      }}
    >
      {items.map((item, index) => (
        <ItemCard
          key={index}
          name={item.name}
          quantity={item.quantity}
          value={item.value}
          type={getItemType(item.name)}
          compact={compact}
        />
      ))}
    </div>
  );
}
