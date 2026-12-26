import React from 'react';

interface FixMateLogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showTagline?: boolean;
  showSwoosh?: boolean;
  layout?: 'horizontal' | 'stacked';
  className?: string;
}

export function FixMateLogo({
  size = 'md',
  showTagline = false,
  showSwoosh = true,
  layout = 'horizontal',
  className = '',
}: FixMateLogoProps) {
  const iconDims = {
    sm: 'w-8 h-7',
    md: 'w-10 h-9',
    lg: 'w-14 h-12',
    xl: 'w-20 h-16',
  }[size];

  const textSizes = {
    sm: 'text-xl',
    md: 'text-2xl',
    lg: 'text-3xl sm:text-4xl',
    xl: 'text-4xl sm:text-5xl',
  }[size];

  const taglineSizes = {
    sm: 'text-[10px]',
    md: 'text-[11px]',
    lg: 'text-xs sm:text-sm',
    xl: 'text-sm sm:text-base',
  }[size];

  const mark = (
    <svg
      viewBox="0 0 120 82"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`${iconDims} shrink-0`}
      aria-hidden="true"
    >
      {/* House roof & angled body in FixMate Orange #FF6B00 */}
      <path
        d="M12 43L52 12L86 38V30L52 3L4 40L21 40L21 71C21 73 22.8 74.4 24.8 73.9L68 62L68 54L29 64V36L52 18L78 39V44L87 37L87 37"
        fill="#FF6B00"
      />
      {/* Crisp white 4-pane window */}
      <rect x="41" y="34" width="9" height="9" rx="1" fill="#FFFFFF" />
      <rect x="53" y="34" width="9" height="9" rx="1" fill="#FFFFFF" />
      <rect x="41" y="46" width="9" height="9" rx="1" fill="#FFFFFF" />
      <rect x="53" y="46" width="9" height="9" rx="1" fill="#FFFFFF" />
      {/* Bold white angled wrench */}
      <path
        d="M107.2 26.8C110.2 31.4 109.7 37.8 105.7 41.8C102.4 45.1 97.6 46 93.4 44.6L67.6 70.4H53.5L86.4 37.5C85 33.3 85.9 28.5 89.2 25.2C93.2 21.2 99.6 20.7 104.2 23.7L95.8 32.1L98.8 35.1L107.2 26.8Z"
        fill="#FFFFFF"
      />
    </svg>
  );

  return (
    <div
      className={`inline-flex ${
        layout === 'stacked' ? 'flex-col items-center text-center gap-1' : 'items-center gap-2.5'
      } ${className}`}
    >
      {mark}
      <div className="flex flex-col leading-none">
        <span
          className={`font-extrabold italic tracking-tight ${textSizes}`}
          style={{ fontFamily: '"Montserrat", sans-serif' }}
        >
          <span className="text-white">Fix</span>
          <span className="text-[#FF6B00]">Mate</span>
        </span>
        {showSwoosh && (
          <svg
            viewBox="0 0 180 12"
            fill="none"
            className="w-full h-2 mt-0.5"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path d="M2 10Q90 -2 178 10Q90 4 2 10Z" fill="#FF6B00" />
          </svg>
        )}
        {showTagline && (
          <span
            className={`mt-1 italic font-semibold tracking-wide text-slate-200 ${taglineSizes}`}
            style={{ fontFamily: '"Montserrat", sans-serif' }}
          >
            Find <span className="text-[#FF6B00] mx-0.5">•</span> Book{' '}
            <span className="text-[#FF6B00] mx-0.5">•</span> Get It Fixed
          </span>
        )}
      </div>
    </div>
  );
}

