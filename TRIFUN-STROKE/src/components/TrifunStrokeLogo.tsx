import React from 'react';

interface TrifunStrokeLogoProps {
  className?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'hero';
  variant?: 'emblem' | 'full';
  darkTheme?: boolean;
}

export const TrifunStrokeLogo: React.FC<TrifunStrokeLogoProps> = ({
  className = '',
  size = 'md',
  variant = 'emblem',
  darkTheme = true,
}) => {
  const sizeMap = {
    xs: 'w-7 h-7',
    sm: 'w-9 h-9',
    md: 'w-12 h-12',
    lg: 'w-20 h-20 sm:w-24 sm:h-24',
    xl: 'w-36 h-36 sm:w-44 sm:h-44',
    hero: 'w-52 h-52 sm:w-64 sm:h-64',
  };

  const src = variant === 'emblem' 
    ? '/icon.svg' 
    : (darkTheme ? '/logo-dark.svg' : '/logo.svg');

  return (
    <div className={`relative inline-flex items-center justify-center select-none shrink-0 ${sizeMap[size]} ${className}`}>
      <img
        src={src}
        alt="Trifun Stroke Logo"
        className="w-full h-full object-contain drop-shadow-[0_8px_24px_rgba(56,189,248,0.35)]"
        referrerPolicy="no-referrer"
      />
    </div>
  );
};
