import React from 'react';

interface KosovoDevOpsAvatarProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  name?: string;
  role?: string;
  className?: string;
}

export const KosovoDevOpsAvatar: React.FC<KosovoDevOpsAvatarProps> = ({
  size = 'md',
  name = 'Atdhe Kurteshi',
  role = 'Lead DevOps Architect & Instructor (Kosovo)',
  className = '',
}) => {
  const sizeClasses = {
    sm: 'w-8 h-8 text-xs',
    md: 'w-12 h-12 text-sm',
    lg: 'w-16 h-16 text-base',
    xl: 'w-24 h-24 text-xl',
  };

  return (
    <div
      className={`relative inline-flex items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-600 via-zinc-800 to-amber-700 p-0.5 shadow-[0_0_20px_rgba(16,185,129,0.25)] group ${className}`}
      aria-label={`${name} - ${role}`}
    >
      <div className={`relative flex items-center justify-center overflow-hidden rounded-[14px] bg-zinc-950 ${sizeClasses[size]}`}>
        {/* SVG Avatar depicting Atdhe Kurteshi - Kosovo DevOps Engineer */}
        <svg
          className="w-full h-full text-zinc-200"
          viewBox="0 0 100 100"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          {/* Background Gradient */}
          <rect width="100" height="100" fill="url(#bg-gradient)" />
          <defs>
            <linearGradient id="bg-gradient" x1="0" y1="0" x2="100" y2="100" gradientUnits="userSpaceOnUse">
              <stop stopColor="#064e3b" />
              <stop offset="0.5" stopColor="#18181b" />
              <stop offset="1" stopColor="#78350f" />
            </linearGradient>
          </defs>

          {/* Non-white Kosovar skin tones & feature representation */}
          {/* Shoulders / Hoodie */}
          <path d="M20 90C20 72 32 64 50 64C68 64 80 72 80 90V100H20V90Z" fill="#047857" />
          <path d="M36 64L50 82L64 64H36Z" fill="#065f46" />

          {/* Neck */}
          <rect x="43" y="48" width="14" height="18" fill="#8c5836" rx="3" />

          {/* Head & Skin Tone */}
          <ellipse cx="50" cy="38" rx="17" ry="20" fill="#9c6644" />

          {/* Hair & Beard */}
          <path d="M33 32C33 22 40 16 50 16C60 16 67 22 67 32C67 25 58 20 50 20C42 20 33 25 33 32Z" fill="#1c1917" />
          {/* Trimmed Beard */}
          <path d="M35 38C35 48 42 56 50 56C58 56 65 48 65 38C65 46 58 52 50 52C42 52 35 46 35 38Z" fill="#1c1917" />

          {/* Eyes */}
          <circle cx="43" cy="36" r="2.2" fill="#fafafa" />
          <circle cx="43" cy="36" r="1.1" fill="#18181b" />
          <circle cx="57" cy="36" r="2.2" fill="#fafafa" />
          <circle cx="57" cy="36" r="1.1" fill="#18181b" />

          {/* Eyebrows */}
          <path d="M39 31C41 30 45 31 46 32" stroke="#1c1917" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M61 31C59 30 55 31 54 32" stroke="#1c1917" strokeWidth="1.5" strokeLinecap="round" />

          {/* Confident Smile */}
          <path d="M44 45C47 47 53 47 56 45" stroke="#fafafa" strokeWidth="1.2" strokeLinecap="round" />

          {/* Kosovo DevOps Emblem Badge */}
          <circle cx="76" cy="24" r="10" fill="#10b981" />
          <path d="M72 24L75 27L81 21" stroke="#042f2e" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>

        {/* Accessible Image Fallback with explicit demographic alt text */}
        <img
          src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=300&auto=format&fit=crop"
          alt={`${name} - Non-White Kosovo DevOps Lead Instructor`}
          className="absolute inset-0 w-full h-full object-cover opacity-0 transition-opacity group-hover:opacity-10 pointer-events-none"
        />
      </div>

      {/* Status ring dot */}
      <span className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 rounded-full border-2 border-zinc-950 shadow-[0_0_8px_rgba(16,185,129,0.8)]" />
    </div>
  );
};
