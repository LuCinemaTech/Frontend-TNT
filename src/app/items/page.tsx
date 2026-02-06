'use client';

import { useState, useEffect } from 'react';
import { useGame } from '@/context/GameContext';
import { itemsApi } from '@/utils/api';

interface Item {
  name: string;
  description: string;
  game?: string;
}

interface ItemsByCategory {
  [category: string]: Item[];
}

export default function ItemsPage() {
  const { selectedGame } = useGame();
  const [itemsByCategory, setItemsByCategory] = useState<ItemsByCategory>({});
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState('All');
  const [selectedItem, setSelectedItem] = useState<Item | null>(null);
  const [loading, setLoading] = useState(true);

  // Load items data on mount
  useEffect(() => {
    itemsApi.getAll()
      .then((data: any[]) => {
        // Group items by category
        const grouped: ItemsByCategory = {};
        data.forEach(item => {
          const category = item.category || 'Miscellaneous';
          if (!grouped[category]) {
            grouped[category] = [];
          }
          grouped[category].push({
            name: item.name,
            description: item.description,
            game: item.game,
          });
        });
        setItemsByCategory(grouped);
        setLoading(false);
      })
      .catch(error => {
        console.error('Error loading items:', error);
        setLoading(false);
      });
  }, []);

  // Get categories that have items for the selected game
  const getAvailableCategories = () => {
    const availableCategories: string[] = ['All'];
    
    Object.entries(itemsByCategory).forEach(([category, items]) => {
      const hasItemsForGame = selectedGame === 'Tables & Tops' 
        ? items.length > 0 
        : items.some(item => item.game === selectedGame);
      
      if (hasItemsForGame) {
        availableCategories.push(category);
      }
    });
    
    return availableCategories;
  };

  const categories = getAvailableCategories();

  // Reset to 'All' tab if current tab is no longer available
  useEffect(() => {
    if (!categories.includes(activeTab)) {
      setActiveTab('All');
    }
  }, [selectedGame, categories, activeTab]);

  // Get filtered items based on active tab, search, and game
  const getFilteredItems = () => {
    let allItems: Item[] = [];
    
    if (activeTab === 'All') {
      // Combine all items from all categories
      Object.values(itemsByCategory).forEach(items => {
        allItems = [...allItems, ...items];
      });
    } else {
      allItems = itemsByCategory[activeTab] || [];
    }

    // Filter by game system
    if (selectedGame !== 'Tables & Tops') {
      allItems = allItems.filter(item => item.game === selectedGame);
    }

    if (searchTerm.trim() === '') {
      return allItems;
    }

    return allItems.filter(item =>
      item.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
  };

  const filteredItems = getFilteredItems();

  return (
    <div className="min-h-screen">
      <div className="py-8">
        <h1 className="text-4xl font-bold mb-6 text-center">Items</h1>
        
        {/* Search Bar */}
        <div className="flex justify-center" style={{ marginBottom: '20px' }}>
          <input
            type="text"
            placeholder="Search items..."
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
            <p className="text-gray-300">Loading items...</p>
          </div>
        ) : (
          <>
            {/* Tabs */}
            <div className="flex justify-center gap-4 mb-6">
              {categories.map(category => (
                <button
                  key={category}
                  onClick={() => {
                    setActiveTab(category);
                    setSelectedItem(null);
                  }}
                  style={{ 
                    backgroundColor: activeTab === category ? 'rgba(0, 0, 0, 0.9)' : 'rgba(0, 0, 0, 0.6)',
                    backdropFilter: 'blur(12px)',
                    WebkitBackdropFilter: 'blur(12px)',
                    boxShadow: activeTab === category ? 'inset 0 4px 12px rgba(0, 0, 0, 0.6), inset 0 1px 3px rgba(0, 0, 0, 0.4)' : 'none',
                    color: activeTab === category ? '#fff' : 'rgba(255, 255, 255, 0.6)',
                    border: activeTab === category ? '1px solid rgba(255, 255, 255, 0.3)' : '1px solid transparent',
                    borderRadius: '4px',
                    padding: '14px 28px',
                    fontSize: '16px',
                    cursor: 'pointer',
                    transition: 'all 0.2s'
                  }}
                >
                  {category}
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
                <p className="text-gray-400 text-sm">{filteredItems.length} items found</p>
              </div>

              {/* Items Stacked Vertically in Center */}
              <div className="flex flex-col items-center">
              {filteredItems.map((item, index) => (
                <div
                  key={index}
                  onClick={() => setSelectedItem(item)}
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
                  {/* Left: Image Square */}
                  <div 
                    className="flex-shrink-0"
                    style={{
                      width: '160px',
                      height: '160px',
                      backgroundColor: 'rgba(255, 255, 255, 0.05)',
                      border: '2px solid rgba(255, 255, 255, 0.2)',
                      borderRadius: '6px'
                    }}
                  >
                    {/* Image placeholder */}
                  </div>

                  {/* Right: Info and Description */}
                  <div className="flex-1 flex flex-col justify-between" style={{ gap: '12px' }}>
                    {/* Top Section: Compact Info and GP */}
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="text-xl font-bold text-white leading-tight">{item.name}</h3>
                        <p className="text-gray-400 text-xs mt-1">Common</p>
                      </div>
                      <span className="text-yellow-400 font-semibold text-sm whitespace-nowrap">GP: --</span>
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
                      <p className="text-gray-300 text-xs leading-relaxed">{item.description}</p>
                    </div>
                  </div>
                </div>
              ))}
              </div>
            </div>

            {/* Item Description Modal */}
            {selectedItem && (
              <div
                className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center p-4 z-50"
                onClick={() => setSelectedItem(null)}
              >
                <div
                  className="rounded-lg shadow-xl max-w-2xl w-full max-h-[80vh] overflow-y-auto p-6"
                  style={{ backgroundColor: 'rgba(0, 0, 0, 0.95)', backdropFilter: 'blur(12px)', WebkitBackdropFilter: 'blur(12px)' }}
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="flex justify-between items-start mb-4">
                    <h2 className="text-2xl font-bold text-white">{selectedItem.name}</h2>
                    <button
                      onClick={() => setSelectedItem(null)}
                      className="text-gray-300 hover:text-white text-3xl font-bold"
                    >
                      ×
                    </button>
                  </div>
                  <p className="text-gray-200 whitespace-pre-wrap">{selectedItem.description}</p>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
