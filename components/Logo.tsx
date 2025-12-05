import React from 'react';

export const Logo: React.FC<{ className?: string }> = ({ className = "w-8 h-8" }) => (
  <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
    <defs>
      <linearGradient id="leafGradient" x1="20" y1="15" x2="80" y2="85" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="currentColor" stopOpacity="0.8" />
        <stop offset="100%" stopColor="currentColor" stopOpacity="1" />
      </linearGradient>
    </defs>
    
    {/* Background Circle - Zen/Plate concept */}
    <circle cx="50" cy="50" r="44" className="stroke-current opacity-20" strokeWidth="6" />
    
    {/* Stylized Leaf */}
    <path 
      d="M50 88C50 88 20 70 20 45C20 25 35 15 50 15C65 15 80 25 80 45C80 70 50 88 50 88Z" 
      fill="url(#leafGradient)" 
      className="drop-shadow-sm"
    />
    
    {/* Leaf Veins - Negative space */}
    <path d="M50 86V38" className="stroke-white dark:stroke-gray-900" strokeWidth="5" strokeLinecap="round" />
    <path d="M50 62L72 44" className="stroke-white dark:stroke-gray-900" strokeWidth="5" strokeLinecap="round" />
    <path d="M50 52L32 38" className="stroke-white dark:stroke-gray-900" strokeWidth="5" strokeLinecap="round" />
  </svg>
);

export default Logo;