'use client';

import { usePathname } from 'next/navigation';
import NavigationBar from '@/components/layout/NavigationBar';
import Footer from '@/components/layout/Footer';

const noHeaderPages = ['/character-forge', '/environment-forge', '/dashboard', '/mode/dungeon-crawl', '/mode/dungeon-crawl/new'];
const noFooterPages = ['/character-forge', '/environment-forge', '/dashboard', '/mode/dungeon-crawl', '/mode/dungeon-crawl/new'];

export default function MainLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const hideHeader = noHeaderPages.includes(pathname);
  const hideFooter = noFooterPages.includes(pathname);

  return (
    <div 
      className="flex flex-col min-h-screen text-white"
      onContextMenu={(e) => e.preventDefault()}
      style={{
        backgroundImage: 'url(/images/backgrounds/home-bg.png)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
        backgroundAttachment: 'fixed'
      }}
    >
      {!hideHeader && <NavigationBar />}
      <main className="flex-1 relative z-10">
        {children}
      </main>
      {!hideFooter && <Footer />}
    </div>
  );
}
