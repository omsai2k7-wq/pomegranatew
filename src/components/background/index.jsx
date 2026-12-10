import React, { useEffect, useRef, useState } from 'react';
import './BgFx.css';

function BgFxLayer({ className = '', children }) {
  const layerRef = useRef(null);
  const [paused, setPaused] = useState(true);

  useEffect(() => {
    const layer = layerRef.current;
    if (!layer) return undefined;

    let isIntersecting = false;
    const updatePaused = () => {
      setPaused(!isIntersecting || document.visibilityState === 'hidden');
    };
    const observer = 'IntersectionObserver' in window
      ? new IntersectionObserver(([entry]) => {
          isIntersecting = entry.isIntersecting;
          updatePaused();
        })
      : null;

    observer?.observe(layer);
    if (!observer) isIntersecting = true;
    document.addEventListener('visibilitychange', updatePaused);
    updatePaused();

    return () => {
      observer?.disconnect();
      document.removeEventListener('visibilitychange', updatePaused);
    };
  }, []);

  return (
    <div
      ref={layerRef}
      className={`bgfx-layer ${className} ${paused ? 'bgfx-paused' : ''}`.trim()}
      aria-hidden="true"
    >
      {children}
    </div>
  );
}

export function HeartbeatPulse() {
  const path = 'M0 50 H110 L125 50 L138 40 L151 60 L166 12 L182 88 L198 50 H310 L325 50 L338 40 L351 60 L366 12 L382 88 L398 50 H510 L525 50 L538 40 L551 60 L566 12 L582 88 L598 50 H710 L725 50 L738 40 L751 60 L766 12 L782 88 L798 50 H910 L925 50 L938 40 L951 60 L966 12 L982 88 L998 50 H1000';

  return (
    <BgFxLayer className="bgfx-layer--heartbeat">
      <svg className="bgfx-heartbeat" viewBox="0 0 1000 100" preserveAspectRatio="none">
        <path className="bgfx-ecg-base" d={path} pathLength="100" />
        <path className="bgfx-ecg" d={path} pathLength="100" />
      </svg>
    </BgFxLayer>
  );
}
