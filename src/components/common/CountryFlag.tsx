import React from 'react';
import { Globe } from 'lucide-react';

interface CountryFlagProps {
  code: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<CountryFlagProps['size']>, string> = {
  xs: 'w-4 h-3',
  sm: 'w-5 h-3.5',
  md: 'w-6 h-4',
  lg: 'w-8 h-5.5',
  xl: 'w-10 h-7',
};

export const CountryFlag: React.FC<CountryFlagProps> = ({
  code,
  size = 'md',
  className = '',
}) => {
  const dim = SIZE_CLASSES[size];
  const baseClass = `${dim} rounded-[3px] shrink-0 overflow-hidden shadow-[0_0_0_1px_rgba(15,23,42,0.12)] inline-block ${className}`;

  switch (code) {
    case 'uk':
      return (
        <svg viewBox="0 0 60 40" className={baseClass} aria-hidden="true">
          <rect width="60" height="40" fill="#012169" />
          <path d="M0 0L60 40M60 0L0 40" stroke="#FFFFFF" strokeWidth="7" />
          <path d="M0 0L60 40M60 0L0 40" stroke="#C8102E" strokeWidth="3.2" />
          <path d="M30 0V40M0 20H60" stroke="#FFFFFF" strokeWidth="11" />
          <path d="M30 0V40M0 20H60" stroke="#C8102E" strokeWidth="6.4" />
        </svg>
      );

    case 'usa':
      return (
        <svg viewBox="0 0 60 40" className={baseClass} aria-hidden="true">
          <rect width="60" height="40" fill="#FFFFFF" />
          {[0, 6.15, 12.3, 18.46, 24.6, 30.76, 36.92].map((y) => (
            <rect key={y} y={y} width="60" height="3.08" fill="#B22234" />
          ))}
          <rect width="24" height="21.5" fill="#3C3B6E" />
          {[4, 9, 14, 19].map((cx) =>
            [4, 9, 14, 18].map((cy) => (
              <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="1.05" fill="#FFFFFF" />
            ))
          )}
        </svg>
      );

    case 'canada':
      return (
        <svg viewBox="0 0 60 40" className={baseClass} aria-hidden="true">
          <rect width="60" height="40" fill="#FFFFFF" />
          <rect width="14" height="40" fill="#D52B1E" />
          <rect x="46" width="14" height="40" fill="#D52B1E" />
          <path
            d="M30 8l2.2 5.4 4.1-1.3-1.6 5.2 3.3 1.4-2.1 2.2 1.2 4-5.9-0.7v4.8h-2.4v-4.8l-5.9 0.7 1.2-4-2.1-2.2 3.3-1.4-1.6-5.2 4.1 1.3z"
            fill="#D52B1E"
          />
        </svg>
      );

    case 'australia':
      return (
        <svg viewBox="0 0 60 40" className={baseClass} aria-hidden="true">
          <rect width="60" height="40" fill="#00008B" />
          <rect width="28" height="20" fill="#012169" />
          <path d="M0 0L28 20M28 0L0 20" stroke="#FFFFFF" strokeWidth="3.5" />
          <path d="M0 0L28 20M28 0L0 20" stroke="#C8102E" strokeWidth="1.6" />
          <path d="M14 0V20M0 10H28" stroke="#FFFFFF" strokeWidth="5.4" />
          <path d="M14 0V20M0 10H28" stroke="#C8102E" strokeWidth="3" />
          <circle cx="14" cy="30" r="3.2" fill="#FFFFFF" />
          <circle cx="45" cy="9" r="1.8" fill="#FFFFFF" />
          <circle cx="38" cy="18" r="1.8" fill="#FFFFFF" />
          <circle cx="52" cy="16" r="1.8" fill="#FFFFFF" />
          <circle cx="46" cy="29" r="2.2" fill="#FFFFFF" />
        </svg>
      );

    case 'nz':
      return (
        <svg viewBox="0 0 60 40" className={baseClass} aria-hidden="true">
          <rect width="60" height="40" fill="#00247D" />
          <path d="M0 0L28 20M28 0L0 20" stroke="#FFFFFF" strokeWidth="3.5" />
          <path d="M0 0L28 20M28 0L0 20" stroke="#CC142B" strokeWidth="1.6" />
          <path d="M14 0V20M0 10H28" stroke="#FFFFFF" strokeWidth="5.4" />
          <path d="M14 0V20M0 10H28" stroke="#CC142B" strokeWidth="3" />
          <circle cx="45" cy="9" r="2.2" fill="#CC142B" stroke="#FFFFFF" strokeWidth="0.9" />
          <circle cx="39" cy="18" r="2.1" fill="#CC142B" stroke="#FFFFFF" strokeWidth="0.9" />
          <circle cx="51" cy="16" r="1.9" fill="#CC142B" stroke="#FFFFFF" strokeWidth="0.9" />
          <circle cx="45" cy="29" r="2.5" fill="#CC142B" stroke="#FFFFFF" strokeWidth="0.9" />
        </svg>
      );

    case 'de':
      return (
        <svg viewBox="0 0 60 40" className={baseClass} aria-hidden="true">
          <rect width="60" height="13.34" fill="#111111" />
          <rect y="13.33" width="60" height="13.34" fill="#DD0000" />
          <rect y="26.66" width="60" height="13.34" fill="#FFCE00" />
        </svg>
      );

    case 'fr':
      return (
        <svg viewBox="0 0 60 40" className={baseClass} aria-hidden="true">
          <rect width="20" height="40" fill="#002395" />
          <rect x="20" width="20" height="40" fill="#FFFFFF" />
          <rect x="40" width="20" height="40" fill="#ED2939" />
        </svg>
      );

    case 'ie':
      return (
        <svg viewBox="0 0 60 40" className={baseClass} aria-hidden="true">
          <rect width="20" height="40" fill="#169B62" />
          <rect x="20" width="20" height="40" fill="#FFFFFF" />
          <rect x="40" width="20" height="40" fill="#FF883E" />
        </svg>
      );

    case 'nl':
      return (
        <svg viewBox="0 0 60 40" className={baseClass} aria-hidden="true">
          <rect width="60" height="13.34" fill="#AE1C28" />
          <rect y="13.33" width="60" height="13.34" fill="#FFFFFF" />
          <rect y="26.66" width="60" height="13.34" fill="#21468B" />
        </svg>
      );

    case 'ch':
      return (
        <svg viewBox="0 0 60 40" className={baseClass} aria-hidden="true">
          <rect width="60" height="40" fill="#D52B1E" />
          <rect x="26" y="8" width="8" height="24" fill="#FFFFFF" />
          <rect x="18" y="16" width="24" height="8" fill="#FFFFFF" />
        </svg>
      );

    case 'sg':
      return (
        <svg viewBox="0 0 60 40" className={baseClass} aria-hidden="true">
          <rect width="60" height="20" fill="#EF3340" />
          <rect y="20" width="60" height="20" fill="#FFFFFF" />
          <circle cx="15" cy="10" r="6.5" fill="#FFFFFF" />
          <circle cx="17.5" cy="10" r="5.5" fill="#EF3340" />
          <circle cx="20" cy="7.2" r="1" fill="#FFFFFF" />
          <circle cx="23" cy="9.2" r="1" fill="#FFFFFF" />
          <circle cx="22" cy="12.6" r="1" fill="#FFFFFF" />
          <circle cx="18.5" cy="12.6" r="1" fill="#FFFFFF" />
          <circle cx="17.5" cy="9.2" r="1" fill="#FFFFFF" />
        </svg>
      );

    case 'ae':
      return (
        <svg viewBox="0 0 60 40" className={baseClass} aria-hidden="true">
          <rect width="60" height="13.34" fill="#00732F" />
          <rect y="13.33" width="60" height="13.34" fill="#FFFFFF" />
          <rect y="26.66" width="60" height="13.34" fill="#000000" />
          <rect width="15" height="40" fill="#FF0000" />
        </svg>
      );

    case 'in':
      return (
        <svg viewBox="0 0 60 40" className={baseClass} aria-hidden="true">
          <rect width="60" height="13.34" fill="#FF9933" />
          <rect y="13.33" width="60" height="13.34" fill="#FFFFFF" />
          <rect y="26.66" width="60" height="13.34" fill="#138808" />
          <circle cx="30" cy="20" r="4.2" fill="none" stroke="#000080" strokeWidth="1.2" />
          <circle cx="30" cy="20" r="1" fill="#000080" />
        </svg>
      );

    case 'lk':
      return (
        <svg viewBox="0 0 60 40" className={baseClass} aria-hidden="true">
          <rect width="60" height="40" fill="#FFBE29" />
          <rect x="3" y="3" width="9" height="34" fill="#00534E" />
          <rect x="12" y="3" width="9" height="34" fill="#EB7400" />
          <rect x="24" y="3" width="33" height="34" fill="#8D153A" />
          <rect x="35" y="13" width="11" height="14" rx="2" fill="#FFBE29" />
        </svg>
      );

    case 'jp':
      return (
        <svg viewBox="0 0 60 40" className={baseClass} aria-hidden="true">
          <rect width="60" height="40" fill="#FFFFFF" />
          <circle cx="30" cy="20" r="10.5" fill="#BC002D" />
        </svg>
      );

    case 'kr':
      return (
        <svg viewBox="0 0 60 40" className={baseClass} aria-hidden="true">
          <rect width="60" height="40" fill="#FFFFFF" />
          <circle cx="30" cy="20" r="9.2" fill="#0047A0" />
          <path d="M20.8 20A9.2 9.2 0 0 1 39.2 20A4.6 4.6 0 0 1 30 20A4.6 4.6 0 0 0 20.8 20Z" fill="#CD2E3A" />
          <g stroke="#111111" strokeWidth="1.6">
            <line x1="11" y1="12" x2="17" y2="7" />
            <line x1="43" y1="7" x2="49" y2="12" />
            <line x1="11" y1="28" x2="17" y2="33" />
            <line x1="43" y1="33" x2="49" y2="28" />
          </g>
        </svg>
      );

    case 'se':
      return (
        <svg viewBox="0 0 60 40" className={baseClass} aria-hidden="true">
          <rect width="60" height="40" fill="#006AA7" />
          <rect x="17" width="8" height="40" fill="#FECC00" />
          <rect y="16" width="60" height="8" fill="#FECC00" />
        </svg>
      );

    case 'no':
      return (
        <svg viewBox="0 0 60 40" className={baseClass} aria-hidden="true">
          <rect width="60" height="40" fill="#BA0C2F" />
          <rect x="16" width="10" height="40" fill="#FFFFFF" />
          <rect y="15" width="60" height="10" fill="#FFFFFF" />
          <rect x="18.5" width="5" height="40" fill="#00205B" />
          <rect y="17.5" width="60" height="5" fill="#00205B" />
        </svg>
      );

    case 'dk':
      return (
        <svg viewBox="0 0 60 40" className={baseClass} aria-hidden="true">
          <rect width="60" height="40" fill="#C60C30" />
          <rect x="17" width="7" height="40" fill="#FFFFFF" />
          <rect y="16.5" width="60" height="7" fill="#FFFFFF" />
        </svg>
      );

    default:
      return (
        <span
          className={`${dim} rounded-[3px] shrink-0 bg-blue-50 border border-blue-200 inline-flex items-center justify-center text-[#2563EB] ${className}`}
          aria-hidden="true"
        >
          <Globe className="w-3/4 h-3/4" />
        </span>
      );
  }
};
