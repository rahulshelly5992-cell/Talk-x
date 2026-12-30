import React, { useState } from 'react';

interface AvatarProps {
  src?: string;
  name: string;
  initials: string;
  color?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  online?: boolean;
  hideOnline?: boolean;
  ring?: boolean;
}

const SIZE_MAP = {
  sm: 'w-9 h-9 text-xs',
  md: 'w-11 h-11 text-sm',
  lg: 'w-14 h-14 text-base',
  xl: 'w-20 h-20 text-xl',
};

export const Avatar: React.FC<AvatarProps> = ({
  src,
  name,
  initials,
  color = '#6366f1',
  size = 'md',
  online = false,
  hideOnline = false,
  ring = false,
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div className={`relative inline-flex shrink-0 ${ring ? 'p-[2px] rounded-full tx-accent-bg' : ''}`}>
      <div
        className={`${SIZE_MAP[size]} rounded-full overflow-hidden flex items-center justify-center font-semibold text-white shrink-0 ${ring ? 'ring-2 ring-[var(--tx-surface)]' : ''}`}
        style={{ background: imgFailed || !src ? color : undefined }}
      >
        {src && !imgFailed ? (
          <img
            src={src}
            alt={name}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="w-full h-full object-cover"
          />
        ) : (
          <span aria-hidden="true">{initials}</span>
        )}
      </div>
      {online && !hideOnline && (
        <span
          aria-label="Online"
          className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-emerald-500 ring-2 ring-[var(--tx-surface)]"
        />
      )}
    </div>
  );
};
