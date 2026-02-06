import Link from 'next/link';

export default function NavigationBar() {
  return (
    <header className="border-b border-gray-800" style={{ backgroundColor: 'rgba(0, 0, 0, 0.8)', height: '60px' }}>
      <div className="container mx-auto px-6 h-full">
        <div className="flex justify-between items-center h-full">
          {/* Left: Logo and Brand */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
              <span className="text-xl font-bold">T</span>
            </div>
            <span className="text-xl font-bold">Tables & Tops</span>
          </div>
          
          {/* Right: Auth Links */}
          <div className="flex items-center gap-1">
            <Link 
              href="/signup" 
              className="px-4 py-2 hover:text-blue-400 transition-colors"
            >
              Signup
            </Link>
            <span className="text-gray-500">|</span>
            <Link 
              href="/login" 
              className="px-4 py-2 hover:text-blue-400 transition-colors"
            >
              Login
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}
