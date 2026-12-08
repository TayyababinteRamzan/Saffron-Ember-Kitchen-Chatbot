import { useState } from 'react';
import type { MenuItem } from '../types/restaurant.ts';

interface DishVisualProps {
  item: MenuItem;
  className?: string;
}

export function DishVisual({ item, className = 'aspect-[4/3]' }: DishVisualProps) {
  const [imgError, setImgError] = useState(false);

  if (item.imageUrl && !imgError) {
    return (
      <div className={`relative overflow-hidden bg-stone-100 ${className}`}>
        <img
          src={item.imageUrl}
          alt={item.name}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative flex flex-col items-center justify-center overflow-hidden bg-stone-100 p-6 text-stone-700 ${className}`}
      role="img"
      aria-label={item.name}
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(180,83,9,0.08),transparent_60%)]" />
      {item.illustrationVariant === 'drink' ? (
        <svg viewBox="0 0 120 96" className="h-24 w-28 text-amber-800" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M36 22h28l-4 54a5 5 0 0 1-5 5H45a5 5 0 0 1-5-5l-4-54Z" className="fill-emerald-900/10 stroke-stone-700" />
          <path d="M38 38h24" className="stroke-emerald-800/60" strokeDasharray="3 3" />
          <circle cx="48" cy="54" r="5" className="fill-emerald-700/20 stroke-emerald-800" />
          <path d="M68 30h24l-3 46a5 5 0 0 1-5 5H76a5 5 0 0 1-5-5l-3-46Z" className="fill-amber-100 stroke-stone-700" />
          <path d="M70 44h20" className="stroke-amber-800/40" />
          <path d="M54 12 48 30" className="stroke-amber-800" strokeLinecap="round" />
        </svg>
      ) : item.illustrationVariant === 'kebab' ? (
        <svg viewBox="0 0 120 96" className="h-24 w-28 text-amber-800" fill="none" stroke="currentColor" strokeWidth="1.5">
          <ellipse cx="60" cy="64" rx="44" ry="18" className="fill-stone-200/70 stroke-stone-500" />
          <path d="M22 44 98 34" className="stroke-stone-700" strokeLinecap="round" />
          <path d="M24 56 96 46" className="stroke-stone-700" strokeLinecap="round" />
          <rect x="34" y="36" width="14" height="10" rx="3" transform="rotate(-7 34 36)" className="fill-amber-900/25 stroke-amber-900" />
          <rect x="54" y="34" width="14" height="10" rx="3" transform="rotate(-7 54 34)" className="fill-amber-900/35 stroke-amber-900" />
          <rect x="74" y="31" width="12" height="10" rx="3" transform="rotate(-7 74 31)" className="fill-amber-900/25 stroke-amber-900" />
          <rect x="38" y="48" width="16" height="10" rx="4" transform="rotate(-7 38 48)" className="fill-amber-700/20 stroke-stone-700" />
          <rect x="60" y="46" width="16" height="10" rx="4" transform="rotate(-7 60 46)" className="fill-amber-700/20 stroke-stone-700" />
        </svg>
      ) : item.illustrationVariant === 'karahi' ? (
        <svg viewBox="0 0 120 96" className="h-24 w-28 text-amber-800" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M24 48h72c-2 20-16 30-36 30S26 68 24 48Z" className="fill-stone-800/15 stroke-stone-800" />
          <path d="M16 46c0-5 8-5 8 2" className="stroke-stone-800" strokeLinecap="round" />
          <path d="M96 48c0-7 8-7 8-2" className="stroke-stone-800" strokeLinecap="round" />
          <path d="M30 48c8-11 20-15 30-15s22 4 30 15" className="fill-amber-700/25 stroke-amber-900" />
          <path d="M52 24c0-4 3-6 2-10M64 22c0-4 3-6 2-10" className="stroke-stone-400" strokeLinecap="round" />
        </svg>
      ) : item.illustrationVariant === 'naan' ? (
        <svg viewBox="0 0 120 96" className="h-24 w-28 text-amber-800" fill="none" stroke="currentColor" strokeWidth="1.5">
          <ellipse cx="48" cy="54" rx="28" ry="20" className="fill-amber-600/20 stroke-amber-900" />
          <ellipse cx="56" cy="48" rx="26" ry="18" className="fill-amber-500/20 stroke-amber-800" />
          <circle cx="48" cy="44" r="1.8" className="fill-amber-900 stroke-none" />
          <circle cx="60" cy="47" r="1.8" className="fill-amber-900 stroke-none" />
          <circle cx="53" cy="54" r="1.8" className="fill-amber-900 stroke-none" />
          <path d="M78 52h24c-1 11-6 17-12 17s-11-6-12-17Z" className="fill-emerald-800/15 stroke-stone-700" />
        </svg>
      ) : (
        <svg viewBox="0 0 120 96" className="h-24 w-28 text-amber-800" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M22 52h76c-2 18-16 28-38 28S24 70 22 52Z" className="fill-amber-700/15 stroke-stone-700" />
          <path d="M26 52c8-16 22-24 34-24s26 8 34 24" className="fill-amber-500/20 stroke-amber-800" />
          <circle cx="48" cy="43" r="2.2" className="fill-amber-800 stroke-none" />
          <circle cx="62" cy="39" r="2.2" className="fill-rose-800 stroke-none" />
          <circle cx="71" cy="45" r="2.2" className="fill-amber-800 stroke-none" />
          <path d="M55 24c3-5 8-5 10 0-3 3-7 3-10 0Z" className="fill-emerald-800/25 stroke-emerald-900" />
        </svg>
      )}
      <span className="mt-2 font-display text-sm font-medium text-stone-800 text-center">
        {item.category}
      </span>
      <span className="mt-0.5 text-xs text-stone-500 text-center">
        {item.halfTrayServings}
      </span>
    </div>
  );
}
