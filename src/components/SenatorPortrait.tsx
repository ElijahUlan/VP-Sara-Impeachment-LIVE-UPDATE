import { useEffect, useState } from 'react';
import { POSITION_CATEGORY_MAP } from '../data/senatorsData';
import type { SenatorProfile } from '../lib/senateDivideTypes';

interface SenatorPortraitProps {
  senator: SenatorProfile;
  size?: 'xs' | 'sm' | 'md' | 'lg';
}

export function SenatorPortrait({
  senator,
  size = 'md',
}: SenatorPortraitProps) {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [senator.portraitUrl]);

  const category = POSITION_CATEGORY_MAP[senator.primaryCategory];
  const rollCall = String(senator.rollCallOrder).padStart(2, '0');

  const sizeClasses =
    size === 'xs'
      ? 'w-8 h-8 text-xs'
      : size === 'sm'
        ? 'w-10 h-10 text-sm'
        : size === 'lg'
          ? 'w-24 h-28 sm:w-28 sm:h-32 text-3xl'
          : 'w-14 h-14 text-xl';

  return (
    <div
      className={`relative shrink-0 bg-[#141821] border border-[#2A3140] rounded-sm overflow-hidden select-none flex flex-col items-center justify-center ${sizeClasses}`}
    >
      <div
        className="absolute top-0 inset-x-0 h-[2px] z-10"
        style={{ backgroundColor: category.accentColor }}
        aria-hidden="true"
      />
      {!imgFailed && senator.portraitUrl ? (
        <img
          src={senator.portraitUrl}
          alt={`Official portrait of Senator ${senator.fullName}`}
          loading={size === 'lg' ? 'eager' : 'lazy'}
          decoding="async"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover object-top bg-[#141821]"
        />
      ) : (
        <div
          className="flex flex-col items-center justify-center w-full h-full"
          aria-hidden="true"
        >
          <span className="font-display font-bold tracking-tight text-[#F5F6F8] leading-none">
            {senator.initials}
          </span>
          {size !== 'xs' && size !== 'sm' && (
            <span className="mt-0.5 font-mono text-[9px] text-[#7C8496] leading-none tabular-nums">
              #{rollCall}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
