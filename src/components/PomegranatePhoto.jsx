import React from 'react';

export function PomegranatePhoto({
  variant = 'section',
  glow = 'blush',
  eager = false,
  float = false,
  alt = '',
  className = '',
  sizes = '(max-width: 640px) 280px, 420px',
}) {
  const wrapClasses = [
    'pom-photo-wrap',
    `pom-photo-wrap--${variant}`,
    glow !== 'none' ? `pom-photo-wrap--glow-${glow}` : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const imgClasses = [
    'pom-photo',
    `pom-photo--${variant}`,
    float ? 'pom-photo--float' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <span className={wrapClasses} aria-hidden={alt === '' ? 'true' : undefined}>
      <img
        src="/pomegranate.png"
        srcSet="/pomegranate-sm.webp 440w, /pomegranate.png 911w"
        sizes={sizes}
        width={911}
        height={1133}
        loading={eager ? 'eager' : 'lazy'}
        fetchPriority={eager ? 'high' : undefined}
        decoding="async"
        alt={alt}
        className={imgClasses}
      />
    </span>
  );
}
