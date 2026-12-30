import React, { useId } from 'react';

interface TalkXLogoProps {
  size?: number;
  showWordmark?: boolean;
  className?: string;
}

export const TalkXLogo: React.FC<TalkXLogoProps> = ({
  size = 32,
  showWordmark = false,
  className = '',
}) => {
  const gradId = useId();

  return (
    <div className={`inline-flex items-center gap-2.5 shrink-0 ${className}`}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <defs>
          <linearGradient id={gradId} x1="4" y1="4" x2="44" y2="44" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#7C5CFF" />
            <stop offset="55%" stopColor="#4F46E5" />
            <stop offset="100%" stopColor="#2563EB" />
          </linearGradient>
        </defs>
        <rect width="48" height="48" rx="14" fill={`url(#${gradId})`} />
        {/* Original geometric chat bubble fused with crisp X mark */}
        <path
          d="M12 18.5C12 14.91 14.91 12 18.5 12H29.5C33.09 12 36 14.91 36 18.5V27.5C36 31.09 33.09 34 29.5 34H22L15 39V33.1C13.19 32.02 12 30.04 12 27.5V18.5Z"
          fill="rgba(255,255,255,0.16)"
          stroke="#FFFFFF"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <path
          d="M19.5 18.5L28.5 27.5M28.5 18.5L19.5 27.5"
          stroke="#FFFFFF"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
      </svg>
      {showWordmark && (
        <span
          className="font-bold tracking-tight whitespace-nowrap shrink-0"
          style={{ fontFamily: '"Outfit", sans-serif', fontSize: Math.max(18, size * 0.62) }}
        >
          Talk<span className="tx-accent-text">X</span>
        </span>
      )}
    </div>
  );
};
