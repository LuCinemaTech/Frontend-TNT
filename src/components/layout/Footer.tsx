import Link from 'next/link';
import { FaGithub, FaYoutube, FaFacebook } from 'react-icons/fa';

export default function Footer() {
  return (
    <footer style={{ backgroundColor: 'rgba(0, 0, 0, 0.8)', height: '60px', position: 'relative' }}>
      <div className="h-full flex items-center">
        {/* Social Links - Absolutely centered on page */}
        <div 
          className="flex items-center" 
          style={{ 
            gap: '32px',
            position: 'absolute',
            left: '50%',
            transform: 'translateX(-50%)'
          }}
        >
          <a 
            href="https://github.com" 
            target="_blank"
            rel="noopener noreferrer"
            className="text-gray-400 hover:text-blue-400 transition-colors no-underline"
            style={{ textDecoration: 'none', color: 'inherit' }}
            aria-label="GitHub"
          >
            <FaGithub size={24} />
          </a>
          <a 
            href="https://youtube.com" 
            target="_blank"
            rel="noopener noreferrer"
            className="text-gray-400 hover:text-blue-400 transition-colors no-underline"
            style={{ textDecoration: 'none', color: 'inherit' }}
            aria-label="YouTube"
          >
            <FaYoutube size={28} />
          </a>
          <a 
            href="https://facebook.com" 
            target="_blank"
            rel="noopener noreferrer"
            className="text-gray-400 hover:text-blue-400 transition-colors no-underline"
            style={{ textDecoration: 'none', color: 'inherit' }}
            aria-label="Facebook"
          >
            <FaFacebook size={24} />
          </a>
        </div>
        
        {/* Copyright - Fixed distance left of icons */}
        <span 
          className="text-gray-400"
          style={{
            position: 'absolute',
            left: 'calc(50% - 200px)',
            transform: 'translateX(-100%)'
          }}
        >
          Copyright © 2025 Heliomatics
        </span>
        
        {/* Terms - Fixed distance right of icons */}
        <Link 
          href="/terms-of-service" 
          className="text-gray-400"
          style={{ 
            textDecoration: 'none', 
            color: 'inherit',
            position: 'absolute',
            left: 'calc(50% + 200px)'
          }}
        >
          Terms of Service
        </Link>
      </div>
    </footer>
  );
}
