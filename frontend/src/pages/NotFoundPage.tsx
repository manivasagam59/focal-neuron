import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

export const NotFoundPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-[#070709] flex flex-col items-center justify-center p-4 relative overflow-hidden">
      {/* Decorative background glow */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-emerald-500/5 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-cyan-500/5 rounded-full blur-[100px] pointer-events-none" />

      {/* SVG Illustration */}
      <div className="relative z-10 w-full max-w-md mb-8 flex justify-center">
        <svg viewBox="0 0 400 300" className="w-full max-w-sm drop-shadow-2xl" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="grad1" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#10b981" stopOpacity="0.2" />
              <stop offset="100%" stopColor="#06b6d4" stopOpacity="0.05" />
            </linearGradient>
            <linearGradient id="grad2" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#10b981" />
              <stop offset="100%" stopColor="#06b6d4" />
            </linearGradient>
            <filter id="glow">
              <feGaussianBlur stdDeviation="4" result="coloredBlur"/>
              <feMerge>
                <feMergeNode in="coloredBlur"/>
                <feMergeNode in="SourceGraphic"/>
              </feMerge>
            </filter>
          </defs>

          {/* Background shapes */}
          <circle cx="200" cy="150" r="120" fill="url(#grad1)" />
          
          {/* Main 404 Text */}
          <text x="200" y="165" fontFamily="monospace" fontSize="80" fontWeight="900" fill="url(#grad2)" textAnchor="middle" filter="url(#glow)">
            404
          </text>
          
          {/* Decorative floating elements */}
          <path d="M 120 80 Q 140 50 160 80 T 200 80" fill="none" stroke="#374151" strokeWidth="2" strokeLinecap="round" />
          <path d="M 280 220 Q 260 250 240 220 T 200 220" fill="none" stroke="#374151" strokeWidth="2" strokeLinecap="round" />
          
          <circle cx="90" cy="120" r="4" fill="#10b981" className="animate-pulse" />
          <circle cx="310" cy="180" r="6" fill="#06b6d4" className="animate-pulse" />
          <circle cx="150" cy="230" r="3" fill="#9ca3af" />
          <circle cx="260" cy="70" r="5" fill="#4b5563" />
        </svg>
      </div>

      <div className="z-10 text-center space-y-6 max-w-md">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Page Not Found</h1>
          <p className="text-gray-400 text-sm">
            We couldn't find the study room or page you're looking for. It might have been deleted or the link might be broken.
          </p>
        </div>

        <Link 
          to="/"
          className="inline-flex items-center gap-2 px-6 py-3 bg-[#1e1f20] hover:bg-[#28292a] border border-[#3c4043] text-white text-sm font-semibold rounded-2xl transition-all hover:scale-105 active:scale-95 shadow-lg"
        >
          <ArrowLeft size={16} className="text-emerald-400" />
          Return to Dashboard
        </Link>
      </div>
    </div>
  );
};
