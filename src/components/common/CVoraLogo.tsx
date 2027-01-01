import React from 'react';

interface CVoraLogoProps {
  variant?: 'full' | 'icon';
  theme?: 'light' | 'dark';
  size?: 'sm' | 'md' | 'lg';
  hideTextOnMobile?: boolean;
  className?: string;
}

export const CVoraLogo: React.FC<CVoraLogoProps> = ({
  variant = 'full',
  theme = 'light',
  size = 'md',
  hideTextOnMobile = false,
  className = '',
}) => {
  const iconDims = size === 'sm' ? 28 : size === 'lg' ? 42 : 34;
  const textSize = size === 'sm' ? 'text-lg' : size === 'lg' ? 'text-2xl' : 'text-xl';
  const wordColor = theme === 'dark' ? 'text-white' : 'text-[#14243A]';
  const accentColor = theme === 'dark' ? '#60A5FA' : '#2563EB';

  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <svg
        width={iconDims}
        height={iconDims}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          width="64"
          height="64"
          rx="14"
          fill={theme === 'dark' ? '#1E3350' : '#14243A'}
        />
        <path
          d="M21 13h16l10 10v28a4 4 0 0 1-4 4H21a4 4 0 0 1-4-4V17a4 4 0 0 1 4-4z"
          fill={theme === 'dark' ? '#14243A' : '#1E3350'}
          stroke="#60A5FA"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <path
          d="M37 13v10h10"
          fill="none"
          stroke="#60A5FA"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        {/* Clean geometric C + V monogram */}
        <path
          d="M31.2 27.2c-4.5 0-8 3.4-8 7.8s3.5 7.8 8 7.8c2.3 0 4.4-0.9 5.8-2.4"
          stroke="#FFFFFF"
          strokeWidth="3.8"
          strokeLinecap="round"
        />
        <path
          d="M31.6 34.8l3.5 5 6.4-9"
          stroke={accentColor}
          strokeWidth="3.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="41.5" cy="30.8" r="2.1" fill="#60A5FA" />
      </svg>

      {variant === 'full' && (
        <span
          className={`font-bold tracking-tight leading-none ${textSize} ${wordColor} ${
            hideTextOnMobile ? 'hidden sm:inline' : ''
          }`}
          style={{ fontFamily: "'Plus Jakarta Sans', 'Inter', sans-serif" }}
        >
          CV<span style={{ color: accentColor }}>ora</span>
        </span>
      )}
    </span>
  );
};
