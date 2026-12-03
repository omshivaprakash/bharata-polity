import React from 'react';

interface PolityLogoProps {
  className?: string;
}

/**
 * Custom civic emblem combining India's Parliament (Sansad) hemicycle,
 * the four color-coded regional power blocs, the constitutional majority needle,
 * colonnade pillars, and a central Dharma Chakra hub.
 */
export const PolityLogo: React.FC<PolityLogoProps> = ({ className = 'h-7 w-7 sm:h-8 sm:w-8' }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 32 32"
    fill="none"
    aria-hidden="true"
    className={`shrink-0 ${className}`}
  >
    <rect
      x="1"
      y="1"
      width="30"
      height="30"
      rx="8"
      fill="var(--accent)"
      stroke="var(--border-strong)"
      strokeOpacity="0.4"
      strokeWidth="1"
    />

    {/* Constitutional Majority Needle (272 Mark) */}
    <line x1="16" y1="5.2" x2="16" y2="9.4" stroke="#fde047" strokeWidth="1.5" strokeLinecap="round" />

    {/* 4 Regional Bloc Hemicycle Arcs: North-Central, West, East/NE, South */}
    <path d="M 5.5 19.5 A 10.5 10.5 0 0 1 7.73 13.04" stroke="#fb923c" strokeWidth="2.4" strokeLinecap="round" />
    <path d="M 8.71 11.95 A 10.5 10.5 0 0 1 15.08 9.04" stroke="#818cf8" strokeWidth="2.4" strokeLinecap="round" />
    <path d="M 16.92 9.04 A 10.5 10.5 0 0 1 23.29 11.95" stroke="#f87171" strokeWidth="2.4" strokeLinecap="round" />
    <path d="M 24.27 13.04 A 10.5 10.5 0 0 1 26.5 19.5" stroke="#34d399" strokeWidth="2.4" strokeLinecap="round" />

    {/* Sansad Canopy & Colonnade Pillars */}
    <path
      d="M 9.6 19.5 A 6.4 6.4 0 0 1 22.4 19.5"
      stroke="#ffffff"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeOpacity="0.95"
    />
    <line x1="7.5" y1="25.2" x2="24.5" y2="25.2" stroke="#ffffff" strokeWidth="1.6" strokeLinecap="round" />
    <line x1="10.4" y1="20.4" x2="10.4" y2="24.6" stroke="#ffffff" strokeWidth="1.4" strokeLinecap="round" strokeOpacity="0.9" />
    <line x1="13.4" y1="20.4" x2="13.4" y2="24.6" stroke="#ffffff" strokeWidth="1.4" strokeLinecap="round" strokeOpacity="0.9" />
    <line x1="18.6" y1="20.4" x2="18.6" y2="24.6" stroke="#ffffff" strokeWidth="1.4" strokeLinecap="round" strokeOpacity="0.9" />
    <line x1="21.6" y1="20.4" x2="21.6" y2="24.6" stroke="#ffffff" strokeWidth="1.4" strokeLinecap="round" strokeOpacity="0.9" />

    {/* Dharma Chakra Core */}
    <circle cx="16" cy="17.6" r="2.7" stroke="#ffffff" strokeWidth="1.2" />
    <circle cx="16" cy="17.6" r="0.7" fill="#fde047" />
    <path
      d="M 16 15.2 V 20 M 13.6 17.6 H 18.4 M 14.3 15.9 L 17.7 19.3 M 17.7 15.9 L 14.3 19.3"
      stroke="#ffffff"
      strokeWidth="0.65"
      strokeOpacity="0.85"
    />
  </svg>
);
