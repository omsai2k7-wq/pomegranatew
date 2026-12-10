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

export function BrandLogo({ showTagline = true, light = false, size = 38 }) {
  return (
    <span className="brand-link">
      <PomegranateMark size={size} />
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

export function PomegranateHeroIllustration() {
  return (
    <svg
      viewBox="0 0 420 320"
      fill="none"
      role="img"
      aria-label="Pomegranate community blood donor illustration"
      style={{ width: '100%', height: 'auto' }}
    >
      <defs>
        <radialGradient id="heroGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#F8E6E8" />
          <stop offset="100%" stopColor="#FFF9F5" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="fruitBody" x1="140" y1="80" x2="275" y2="255" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#B51F36" />
          <stop offset="100%" stopColor="#78172B" />
        </linearGradient>
      </defs>

      <circle cx="210" cy="165" r="140" fill="url(#heroGlow)" />
      <circle cx="210" cy="165" r="118" stroke="#EDE4E3" strokeWidth="1.5" strokeDasharray="6 6" />

      {/* Connecting community nodes */}
      <circle cx="76" cy="108" r="22" fill="#FFFFFF" stroke="#DCCBC9" strokeWidth="1.5" />
      <text x="76" y="113" textAnchor="middle" fill="#B51F36" fontSize="12" fontWeight="700" fontFamily="monospace">O-</text>

      <circle cx="348" cy="102" r="22" fill="#FFFFFF" stroke="#DCCBC9" strokeWidth="1.5" />
      <text x="348" y="107" textAnchor="middle" fill="#477A55" fontSize="12" fontWeight="700" fontFamily="monospace">A+</text>

      <circle cx="80" cy="232" r="22" fill="#FFFFFF" stroke="#DCCBC9" strokeWidth="1.5" />
      <text x="80" y="237" textAnchor="middle" fill="#78172B" fontSize="12" fontWeight="700" fontFamily="monospace">B-</text>

      <circle cx="342" cy="232" r="22" fill="#FFFFFF" stroke="#DCCBC9" strokeWidth="1.5" />
      <text x="342" y="237" textAnchor="middle" fill="#B51F36" fontSize="12" fontWeight="700" fontFamily="monospace">AB+</text>

      <path d="M97 118L148 148" stroke="#B51F36" strokeWidth="1.5" strokeOpacity="0.4" strokeDasharray="4 4" />
      <path d="M327 114L274 148" stroke="#477A55" strokeWidth="1.5" strokeOpacity="0.45" strokeDasharray="4 4" />
      <path d="M100 222L146 196" stroke="#78172B" strokeWidth="1.5" strokeOpacity="0.4" strokeDasharray="4 4" />
      <path d="M322 222L276 196" stroke="#B51F36" strokeWidth="1.5" strokeOpacity="0.4" strokeDasharray="4 4" />

      {/* Botanical leaf & crown */}
      <path d="M224 73C248 48 282 48 290 64C276 86 248 90 224 73Z" fill="#477A55" />
      <path d="M182 88L170 54L198 70L210 46L222 70L250 54L238 88H182Z" fill="#78172B" />

      {/* Pomegranate vessel */}
      <path
        d="M210 84C158 84 124 122 124 170C124 220 162 256 210 256C258 256 296 220 296 170C296 122 262 84 210 84Z"
        fill="url(#fruitBody)"
      />
      <path
        d="M158 124C146 141 142 162 146 184"
        stroke="#F8E6E8"
        strokeWidth="4"
        strokeLinecap="round"
        strokeOpacity="0.35"
      />

      {/* Five seed-drops inside representing community */}
      <path d="M210 122C210 122 192 143 192 156C192 166.5 200 175 210 175C220 175 228 166.5 228 156C228 143 210 122 210 122Z" fill="#FFF9F5" />
      <path d="M174 166C174 166 161 181 161 190C161 197.5 166.8 203.5 174 203.5C181.2 203.5 187 197.5 187 190C187 181 174 166 174 166Z" fill="#F8E6E8" />
      <path d="M246 166C246 166 233 181 233 190C233 197.5 238.8 203.5 246 203.5C253.2 203.5 259 197.5 259 190C259 181 246 166 246 166Z" fill="#F8E6E8" />
      <path d="M210 186C210 186 196 203 196 213C196 221 202.2 227.5 210 227.5C217.8 227.5 224 221 224 213C224 203 210 186 210 186Z" fill="#FFF9F5" />

      {/* Caption pill */}
      <rect x="115" y="274" width="190" height="30" rx="15" fill="#FFFFFF" stroke="#EDE4E3" />
      <text x="210" y="293" textAnchor="middle" fill="#252329" fontSize="11.5" fontWeight="600" fontFamily="sans-serif">
        Connecting Donors. Saving Lives.
      </text>
    </svg>
  );
}
