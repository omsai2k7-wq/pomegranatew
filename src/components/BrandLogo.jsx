import React from 'react';

export function PomegranateMark({ size = 36, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={className}
      role="img"
      aria-label="Pomegranate symbol"
    >
      <defs>
        <linearGradient id="pomMarkGrad" x1="14" y1="14" x2="50" y2="58" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#B51F36" />
          <stop offset="100%" stopColor="#78172B" />
        </linearGradient>
      </defs>
      <path d="M36 14C42 8 51 8 53 12C50 18 42 19 36 14Z" fill="#477A55" />
      <path d="M25 18L22 10L29 14L32 8L35 14L42 10L39 18H25Z" fill="#78172B" />
      <path
        d="M32 17C19.5 17 11 26.2 11 37.5C11 49.5 20.5 58 32 58C43.5 58 53 49.5 53 37.5C53 26.2 44.5 17 32 17Z"
        fill="url(#pomMarkGrad)"
      />
      <path
        d="M20 27.5C17.5 31 16.5 35.5 17.2 40"
        stroke="#F8E6E8"
        strokeWidth="2"
        strokeLinecap="round"
        strokeOpacity="0.45"
      />
      <path
        d="M32 28C32 28 27 33.4 27 36.6C27 39.4 29.2 41.5 32 41.5C34.8 41.5 37 39.4 37 36.6C37 33.4 32 28 32 28Z"
        fill="#FFF9F5"
      />
      <path
        d="M24.2 38.5C24.2 38.5 20.8 42.3 20.8 44.5C20.8 46.4 22.3 48 24.2 48C26.1 48 27.6 46.4 27.6 44.5C27.6 42.3 24.2 38.5 24.2 38.5Z"
        fill="#F8E6E8"
      />
      <path
        d="M39.8 38.5C39.8 38.5 36.4 42.3 36.4 44.5C36.4 46.4 37.9 48 39.8 48C41.7 48 43.2 46.4 43.2 44.5C43.2 42.3 39.8 38.5 39.8 38.5Z"
        fill="#F8E6E8"
      />
    </svg>
  );
}

export function BrandLogo({ showTagline = true, light = false, size = 38, photoMark = false }) {
  return (
    <span className="brand-link">
      {photoMark ? (
        <img
          src="/pomegranate.png"
          alt=""
          aria-hidden="true"
          className={`brand-link__photo${light ? ' brand-link__photo--light' : ''}`}
          style={{ height: size }}
        />
      ) : (
        <PomegranateMark size={size} />
      )}
      <span className="brand-link__text">
        <span
          className="brand-link__name"
          style={light ? { color: '#FFFFFF' } : undefined}
        >
          POMEGRANATE
        </span>
        {showTagline && (
          <span
            className="brand-link__tagline"
            style={light ? { color: '#E3BAC0' } : undefined}
          >
            Every Drop Carries Hope.
          </span>
        )}
      </span>
    </span>
  );
}
