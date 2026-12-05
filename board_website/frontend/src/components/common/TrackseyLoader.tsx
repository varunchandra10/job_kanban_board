import React, { useId } from 'react';

interface TrackseyLoaderProps {
  size?: number;
  isReady?: boolean;
  withBackdrop?: boolean;
  label?: string;
  className?: string;
}

const STAR_FACETS = [
  { d: 'M 32 32 L 21.5 21.5 L 32 27.6 Z', fill: '#FB923C' },
  { d: 'M 32 32 L 27.6 32 L 21.5 21.5 Z', fill: '#F97316' },
  { d: 'M 32 32 L 27.6 32 L 21.5 42.5 Z', fill: '#FB7185' },
  { d: 'M 32 32 L 21.5 42.5 L 32 36.4 Z', fill: '#EF4444' },
  { d: 'M 32 32 L 32 36.4 L 42.5 42.5 Z', fill: '#EA580C' },
  { d: 'M 32 32 L 42.5 42.5 L 36.4 32 Z', fill: '#F59E0B' },
  { d: 'M 32 32 L 32 27.6 L 50.5 13.5 Z', fill: '#FACC15' },
  { d: 'M 32 32 L 50.5 13.5 L 36.4 32 Z', fill: '#F59E0B' },
];

const OUTER_ARCS = [
  { d: 'M 29.8 11.2 A 20.9 20.9 0 0 0 11.2 29.8', cls: 'tracksey-arc-top' },
  { d: 'M 34.2 11.2 A 20.9 20.9 0 0 1 52.8 29.8', cls: 'tracksey-arc-top' },
  { d: 'M 11.2 34.2 A 20.9 20.9 0 0 0 29.8 52.8', cls: 'tracksey-arc-bottom' },
  { d: 'M 52.8 34.2 A 20.9 20.9 0 0 1 34.2 52.8', cls: 'tracksey-arc-bottom' },
];

export const TrackseyLoader: React.FC<TrackseyLoaderProps> = ({
  size = 56,
  isReady = false,
  withBackdrop = true,
  label,
  className = '',
}) => {
  const uid = useId().replace(/:/g, '');
  const bgId = `tl-bg-${uid}`;
  const ringId = `tl-ring-${uid}`;
  const starClipId = `tl-star-clip-${uid}`;

  return (
    <div
      className={`inline-flex flex-col items-center justify-center gap-2.5 ${className}`}
      role="status"
      aria-label={label || 'Loading Tracksey'}
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="drop-shadow-[0_6px_18px_rgba(56,189,248,0.22)]"
      >
        <defs>
          <linearGradient id={bgId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#0B0F19" />
            <stop offset="100%" stopColor="#111827" />
          </linearGradient>
          <linearGradient id={ringId} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={isReady ? '#6EE7B7' : '#7DD3FC'} />
            <stop offset="55%" stopColor={isReady ? '#34D399' : '#38BDF8'} />
            <stop offset="100%" stopColor={isReady ? '#10B981' : '#0EA5E9'} />
          </linearGradient>
          <clipPath id={starClipId}>
            <rect
              x="10"
              y="12"
              width="44"
              height="34"
              className={isReady ? '' : 'tracksey-star-fill-rect'}
            />
          </clipPath>
        </defs>

        {withBackdrop && (
          <>
            <rect width="64" height="64" rx="16" fill={`url(#${bgId})`} />
            <rect
              x="0.75"
              y="0.75"
              width="62.5"
              height="62.5"
              rx="15.25"
              stroke="rgba(255,255,255,0.1)"
              strokeWidth="1.5"
            />
          </>
        )}

        {/* Base silhouette track */}
        <g opacity="0.16">
          {OUTER_ARCS.map((arc, i) => (
            <path key={i} d={arc.d} stroke="#38BDF8" strokeWidth="4.4" strokeLinecap="butt" />
          ))}
          {STAR_FACETS.map((f, i) => (
            <path key={i} d={f.d} fill={f.fill} />
          ))}
        </g>

        {/* Phase 1: Inner orange star fills bottom-to-top; Phase 2: Outer ring fills left & right to bottom */}
        <g className={isReady ? '' : 'tracksey-loader-cycle'}>
          <g clipPath={`url(#${starClipId})`}>
            {STAR_FACETS.map((f, i) => (
              <path key={i} d={f.d} fill={f.fill} />
            ))}
          </g>
          {OUTER_ARCS.map((arc, i) => (
            <path
              key={i}
              d={arc.d}
              pathLength={100}
              stroke={`url(#${ringId})`}
              strokeWidth="4.4"
              strokeLinecap="butt"
              className={isReady ? '' : arc.cls}
            />
          ))}
        </g>
      </svg>

      {label && (
        <span className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">
          {label}
        </span>
      )}
    </div>
  );
};

export default TrackseyLoader;
