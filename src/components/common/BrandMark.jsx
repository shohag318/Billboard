import React from 'react';
import { Tv } from 'lucide-react';
import { useBillboard } from '../../context/BillboardContext';

export default function BrandMark({ variant = 'dark', size = 'md', hideWordmark = false, wordmarkClassName = '' }) {
  const { siteConfig } = useBillboard();
  const brand = siteConfig?.brandName || 'Billboard';
  const isLight = variant === 'light';
  const markSize = size === 'sm' ? 'w-8 h-8 rounded-xl' : size === 'lg' ? 'w-12 h-12 rounded-2xl' : 'w-10 h-10 rounded-2xl';
  const textSize = size === 'sm' ? 'text-lg' : size === 'lg' ? 'text-2xl' : 'text-xl';

  return (
    <span className="inline-flex items-center gap-2.5 min-w-0">
      {siteConfig?.logoImage ? (
        <img
          src={siteConfig.logoImage}
          alt={brand}
          className={size === 'sm' ? 'h-8 w-auto max-w-[140px] object-contain rounded-xl' : 'h-10 w-auto max-w-[160px] object-contain rounded-2xl'}
        />
      ) : (
        <span
          className={`${markSize} shrink-0 flex items-center justify-center shadow-sm ${isLight ? 'bg-[#C7F284] text-[#10231A]' : 'bg-[#0E7A53] text-white'}`}
        >
          <Tv className={size === 'sm' ? 'w-4 h-4' : 'w-5 h-5'} strokeWidth={2.4} />
        </span>
      )}
      {!hideWordmark && (
        <span className={`font-display font-extrabold tracking-tight capitalize truncate ${textSize} ${wordmarkClassName} ${isLight ? 'text-white' : 'text-[#10231A]'}`}>
          {brand}<span className={isLight ? 'text-[#C7F284]' : 'text-[#0E7A53]'}>.</span>
        </span>
      )}
    </span>
  );
}
