'use client';

import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function Home() {
  const router = useRouter();
  const [showTeam, setShowTeam] = useState(false);
  const [scrollPosition, setScrollPosition] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [startX, setStartX] = useState(0);
  const [velocity, setVelocity] = useState(0);
  const [lastX, setLastX] = useState(0);
  const [lastTime, setLastTime] = useState(0);
  const carouselRef = useRef<HTMLDivElement>(null);
  const animationRef = useRef<number | null>(null);

  const toggleTeam = () => {
    setShowTeam(!showTeam);
  };

  const forgeOptions = [
    { name: 'Character Forge', icon: '🧙', description: 'Create and manage characters', color: '#ff6b35', image: '/images/backgrounds/character-forge-bg.png', href: '/character-forge' },
    { name: 'Campaign Forge', icon: '📜', description: 'Build epic campaigns', color: '#f7931e', image: '/images/backgrounds/home-bg.png', href: '/campaign-forge' },
    { name: 'Environment Forge', icon: '🏰', description: 'Design immersive worlds', color: '#4a9eff', image: '/images/backgrounds/home-bg.png', href: '/environment-forge' },
    { name: 'Creature Forge', icon: '🐉', description: 'Craft unique creatures', color: '#9932cc', image: '/images/backgrounds/creature-forge-bg.png', href: '/creature-forge' },
    { name: 'Spell Forge', icon: '✨', description: 'Craft powerful spells', color: '#00d4aa', image: '/images/backgrounds/home-bg.png', href: '/spell-forge' },
    { name: 'Item Forge', icon: '⚔️', description: 'Create legendary items', color: '#ff4757', image: '/images/backgrounds/home-bg.png', href: '/item-forge' },
  ];

  const cardWidth = 380;
  const cardGap = 30;
  const totalWidth = forgeOptions.length * (cardWidth + cardGap);

  // Snap to nearest card position
  const snapToCard = (position: number) => {
    const cardUnit = cardWidth + cardGap;
    const snappedIndex = Math.round(-position / cardUnit);
    return -snappedIndex * cardUnit;
  };

  // Handle mouse down
  const handleMouseDown = (e: React.MouseEvent) => {
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
    }
    setIsDragging(true);
    setStartX(e.clientX - scrollPosition);
    setLastX(e.clientX);
    setLastTime(Date.now());
    setVelocity(0);
  };

  // Handle mouse move
  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    
    const currentTime = Date.now();
    const deltaTime = currentTime - lastTime;
    const deltaX = e.clientX - lastX;
    
    if (deltaTime > 0) {
      setVelocity(deltaX / deltaTime * 20);
    }
    
    setLastX(e.clientX);
    setLastTime(currentTime);
    
    const newPosition = e.clientX - startX;
    setScrollPosition(newPosition);
  };

  // Handle mouse up - apply momentum then snap
  const handleMouseUp = () => {
    if (!isDragging) return;
    setIsDragging(false);
    
    let currentVelocity = velocity;
    let currentPosition = scrollPosition;
    
    const applyMomentum = () => {
      currentVelocity = currentVelocity * 0.96;
      
      // When velocity is low enough, snap to position
      if (Math.abs(currentVelocity) < 2) {
        const targetPosition = snapToCard(currentPosition);
        
        // Animate to snap position
        const animateSnap = () => {
          setScrollPosition(prev => {
            const target = snapToCard(prev);
            const diff = target - prev;
            
            if (Math.abs(diff) < 1) {
              return target;
            }
            
            animationRef.current = requestAnimationFrame(animateSnap);
            return prev + diff * 0.2;
          });
        };
        
        animationRef.current = requestAnimationFrame(animateSnap);
        return;
      }
      
      currentPosition = currentPosition + currentVelocity;
      
      // Wrap around
      if (currentPosition > 0) currentPosition = -totalWidth + currentPosition;
      if (currentPosition < -totalWidth) currentPosition = currentPosition + totalWidth;
      
      setScrollPosition(currentPosition);
      animationRef.current = requestAnimationFrame(applyMomentum);
    };
    
    if (Math.abs(velocity) > 0.5) {
      animationRef.current = requestAnimationFrame(applyMomentum);
    } else {
      // Just snap if no momentum
      const animateSnap = () => {
        setScrollPosition(prev => {
          const target = snapToCard(prev);
          const diff = target - prev;
          
          if (Math.abs(diff) < 1) {
            return target;
          }
          
          animationRef.current = requestAnimationFrame(animateSnap);
          return prev + diff * 0.2;
        });
      };
      animationRef.current = requestAnimationFrame(animateSnap);
    }
  };

  // Handle mouse leave
  const handleMouseLeave = () => {
    if (isDragging) {
      handleMouseUp();
    }
  };

  // Cleanup animation on unmount
  useEffect(() => {
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, []);

  // Arrow navigation - smooth slide
  const nextSlide = () => {
    if (animationRef.current) cancelAnimationFrame(animationRef.current);
    
    let targetOffset = -(cardWidth + cardGap);
    let currentOffset = 0;
    
    const animateSlide = () => {
      const remaining = targetOffset - currentOffset;
      const step = remaining * 0.15;
      
      if (Math.abs(remaining) < 1) {
        setScrollPosition(prev => prev + targetOffset - currentOffset);
        return;
      }
      
      currentOffset += step;
      setScrollPosition(prev => {
        let newPos = prev + step;
        if (newPos < -totalWidth) newPos = newPos + totalWidth;
        return newPos;
      });
      
      animationRef.current = requestAnimationFrame(animateSlide);
    };
    
    animationRef.current = requestAnimationFrame(animateSlide);
  };

  const prevSlide = () => {
    if (animationRef.current) cancelAnimationFrame(animationRef.current);
    
    let targetOffset = cardWidth + cardGap;
    let currentOffset = 0;
    
    const animateSlide = () => {
      const remaining = targetOffset - currentOffset;
      const step = remaining * 0.15;
      
      if (Math.abs(remaining) < 1) {
        setScrollPosition(prev => prev + targetOffset - currentOffset);
        return;
      }
      
      currentOffset += step;
      setScrollPosition(prev => {
        let newPos = prev + step;
        if (newPos > 0) newPos = -totalWidth + newPos;
        return newPos;
      });
      
      animationRef.current = requestAnimationFrame(animateSlide);
    };
    
    animationRef.current = requestAnimationFrame(animateSlide);
  };

  return (
    <div>
      {/* Forge Carousel Section */}
      <div className="container mx-auto px-6" style={{ paddingTop: '40px', paddingBottom: '20px' }}>
        <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
          <div className="flex items-center justify-center gap-6">
            {/* Previous Button */}
            <button
              onClick={prevSlide}
              style={{
                background: 'rgba(0, 0, 0, 0.6)',
                border: '1px solid rgba(255, 255, 255, 0.2)',
                borderRadius: '50%',
                width: '60px',
                height: '60px',
                color: '#fff',
                fontSize: '28px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'all 0.2s',
                flexShrink: 0
              }}
              className="hover:opacity-80"
            >
              ‹
            </button>

            {/* Carousel Container */}
            <div 
              style={{ 
                overflow: 'hidden', 
                width: '1200px',
                cursor: isDragging ? 'grabbing' : 'grab'
              }}
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              onMouseLeave={handleMouseLeave}
            >
              <div
                ref={carouselRef}
                style={{
                  display: 'flex',
                  gap: `${cardGap}px`,
                  transform: `translateX(${scrollPosition}px)`,
                  userSelect: 'none'
                }}
              >
                {/* Duplicate items for infinite scroll effect */}
                {[...forgeOptions, ...forgeOptions, ...forgeOptions].map((item, index) => (
                  <div
                    key={`${item.name}-${index}`}
                    onClick={() => { if (!isDragging) router.push(item.href); }}
                    style={{
                      background: 'rgba(0, 0, 0, 0.6)',
                      backdropFilter: 'blur(10px)',
                      border: `2px solid ${item.color}40`,
                      borderRadius: '6px',
                      width: `${cardWidth}px`,
                      minWidth: `${cardWidth}px`,
                      height: '340px',
                      textAlign: 'center',
                      cursor: isDragging ? 'grabbing' : 'pointer',
                      transition: 'border-color 0.3s',
                      display: 'flex',
                      flexDirection: 'column',
                      overflow: 'hidden'
                    }}
                  >
                    {/* Image at top */}
                    <div style={{
                      width: '100%',
                      height: '180px',
                      backgroundImage: `url(${item.image})`,
                      backgroundSize: 'cover',
                      backgroundPosition: 'center top',
                      flexShrink: 0
                    }} />
                    {/* Content below */}
                    <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', flex: 1 }}>
                      <h3 style={{ color: item.color, fontWeight: '600', fontSize: '24px', marginBottom: '10px' }}>
                        {item.name}
                      </h3>
                      <p style={{ color: 'rgba(255, 255, 255, 0.6)', fontSize: '15px' }}>
                        {item.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Next Button */}
            <button
              onClick={nextSlide}
              style={{
                background: 'rgba(0, 0, 0, 0.6)',
                border: '1px solid rgba(255, 255, 255, 0.2)',
                borderRadius: '50%',
                width: '60px',
                height: '60px',
                color: '#fff',
                fontSize: '28px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'all 0.2s',
                flexShrink: 0
              }}
              className="hover:opacity-80"
            >
              ›
            </button>
          </div>
        </div>
      </div>

      {/* Hero Section - Moved Lower */}
      <div className="container mx-auto px-6" style={{ paddingTop: '40px', paddingBottom: '50px' }}>
        <div className="text-center max-w-4xl mx-auto" style={{
          background: 'rgba(0, 0, 0, 0.6)',
          backdropFilter: 'blur(10px)',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          borderRadius: '20px',
          padding: '50px 40px'
        }}>
          <h1 className="text-6xl font-bold mb-4" style={{ 
            background: 'linear-gradient(135deg, #ff6b35, #f7931e, #ffcc00)', 
            WebkitBackgroundClip: 'text', 
            WebkitTextFillColor: 'transparent'
          }}>
            Welcome to T&T
          </h1>
          <p className="text-3xl font-light mb-6" style={{ color: 'rgba(255, 255, 255, 0.95)' }}>
            For All Your Tabletop Needs
          </p>
          <p className="text-lg mb-8 max-w-2xl mx-auto" style={{ color: 'rgba(255, 255, 255, 0.8)', lineHeight: '1.8' }}>
            Tables & Tops is your ultimate companion for tabletop roleplaying games. 
            Whether you're a seasoned Game Master or just starting your first campaign, 
            we provide the tools you need to create unforgettable adventures.
          </p>
          <p className="text-lg mb-10 max-w-2xl mx-auto" style={{ color: 'rgba(255, 255, 255, 0.8)', lineHeight: '1.8' }}>
            Browse our extensive library of spells, enemies, and items across multiple game systems. 
            Manage your campaigns, track your characters, and bring your stories to life—all in one place.
          </p>
          <div className="flex gap-4 justify-center flex-wrap">
            <a
              href="/signup"
              className="px-8 py-4 rounded-lg text-lg font-semibold transition-all transform hover:scale-105"
              style={{ 
                background: 'linear-gradient(135deg, #ff6b35, #f7931e)', 
                color: '#fff',
                boxShadow: '0 4px 15px rgba(255, 107, 53, 0.4)'
              }}
            >
              Get Started Free
            </a>
            <button
              onClick={toggleTeam}
              className="px-8 py-4 rounded-lg text-lg font-semibold transition-all hover:opacity-80"
              style={{ 
                background: 'rgba(255, 255, 255, 0.1)', 
                color: '#fff',
                border: '1px solid rgba(255, 255, 255, 0.2)'
              }}
            >
              {showTeam ? 'Hide Team' : 'Meet the Team'}
            </button>
          </div>
        </div>
      </div>

      {/* Team Section - Only shows when showTeam is true */}
      {showTeam && (
      <div id="team" className="container mx-auto px-6 py-20">
        <div style={{
          background: 'rgba(0, 0, 0, 0.6)',
          backdropFilter: 'blur(10px)',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          borderRadius: '20px',
          padding: '40px',
          maxWidth: '900px',
          margin: '0 auto'
        }}>
          <h2 className="text-4xl font-bold text-center mb-4" style={{ color: 'rgba(255, 255, 255, 0.95)' }}>
            Meet the Team
          </h2>
          <p className="text-center mb-12 max-w-2xl mx-auto" style={{ color: 'rgba(255, 255, 255, 0.7)' }}>
            The passionate people behind Tables & Tops
          </p>
          <div className="flex justify-center gap-8 flex-wrap">
            {/* Team Member 1 */}
            <div style={{ 
              background: 'rgba(255, 255, 255, 0.05)', 
              border: '1px solid rgba(255, 255, 255, 0.1)',
              borderRadius: '16px',
              padding: '40px',
              textAlign: 'center',
              minWidth: '280px',
              flex: '1',
              maxWidth: '350px'
            }}>
              <div style={{ 
                width: '120px', 
                height: '120px', 
                borderRadius: '50%', 
                background: 'linear-gradient(135deg, #ff6b35, #f7931e)',
              margin: '0 auto 20px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '48px'
            }}>
              👨‍💻
            </div>
            <h3 className="text-2xl font-bold mb-2" style={{ color: '#fff' }}>Kerry Demicera</h3>
            <p style={{ 
              color: '#f7931e', 
              fontWeight: '600',
              fontSize: '14px',
              textTransform: 'uppercase',
              letterSpacing: '1px',
              marginBottom: '16px'
            }}>
              Founder & Developer
            </p>
            <p style={{ color: 'rgba(255, 255, 255, 0.6)', fontSize: '14px', lineHeight: '1.6' }}>
              Bringing the vision of Tables & Tops to life through code and creativity.
            </p>
          </div>

          {/* Team Member 2 */}
            <div style={{ 
              background: 'rgba(255, 255, 255, 0.05)', 
              border: '1px solid rgba(255, 255, 255, 0.1)',
              borderRadius: '16px',
              padding: '40px',
              textAlign: 'center',
              minWidth: '280px',
              flex: '1',
              maxWidth: '350px'
            }}>
            <div style={{ 
              width: '120px', 
              height: '120px', 
              borderRadius: '50%', 
              background: 'linear-gradient(135deg, #4a9eff, #667eea)',
              margin: '0 auto 20px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '48px'
            }}>
              🎯
            </div>
            <h3 className="text-2xl font-bold mb-2" style={{ color: '#fff' }}>Slade Munro</h3>
            <p style={{ 
              color: '#4a9eff', 
              fontWeight: '600',
              fontSize: '14px',
              textTransform: 'uppercase',
              letterSpacing: '1px',
              marginBottom: '16px'
            }}>
              Consultant
            </p>
            <p style={{ color: 'rgba(255, 255, 255, 0.6)', fontSize: '14px', lineHeight: '1.6' }}>
              Providing expert guidance and insights to shape the future of T&T.
            </p>
            </div>
          </div>
        </div>
      </div>
      )}
    </div>
  );
}
