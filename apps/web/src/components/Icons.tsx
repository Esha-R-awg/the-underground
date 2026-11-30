// Small inline SVG icons so the look does not depend on the viewer's emoji font.

interface IconProps {
  size?: number;
}

export function CandleIcon({ size = 22, lit = true }: IconProps & { lit?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <rect x="9" y="11" width="6" height="11" rx="1.5" fill={lit ? '#e8dcc0' : '#5a4f70'} />
      {lit ? (
        <path d="M12 2c2.6 3 3.4 5 2.4 6.8-.6 1-1.4 1.4-2.4 1.4s-1.8-.4-2.4-1.4C8.6 7 9.4 5 12 2z" fill="#f0b050">
          <animate attributeName="opacity" values="1;0.65;1;0.8;1" dur="1.6s" repeatCount="indefinite" />
        </path>
      ) : (
        <path d="M12 9v2" stroke="#5a4f70" strokeWidth="1.5" strokeLinecap="round" />
      )}
    </svg>
  );
}

export function BellIcon({ size = 28 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 3a1.4 1.4 0 0 1 1.4 1.4C16.2 5.2 18 7.6 18 10.5v3.2l1.8 2.3v1H4.2v-1L6 13.7v-3.2C6 7.6 7.8 5.2 10.6 4.4A1.4 1.4 0 0 1 12 3z" fill="#e8c46d" stroke="#6a5530" strokeWidth="1" />
      <path d="M9.8 18.6a2.2 2.2 0 0 0 4.4 0" fill="#e8c46d" stroke="#6a5530" strokeWidth="1" />
    </svg>
  );
}

export function LanternIcon({ size = 28 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 2v3" stroke="#8a79b8" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M8 6h8l2 3v9l-2 3H8l-2-3V9z" fill="#2b2246" stroke="#8a79b8" strokeWidth="1.4" />
      <ellipse cx="12" cy="14" rx="3" ry="4.5" fill="#f0b050" />
    </svg>
  );
}

export function HoodIcon({ size = 28 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 2.5c-3.6 0-6 2.8-6 6.2 0 1.8.7 3.2 1.6 4.3L5 21.5h14l-2.6-8.5c.9-1.1 1.6-2.5 1.6-4.3 0-3.4-2.4-6.2-6-6.2z" fill="#3a3158" stroke="#a592d6" strokeWidth="1.2" />
      <ellipse cx="12" cy="9.5" rx="3" ry="3.4" fill="#0c0818" />
      <circle cx="10.8" cy="9.3" r="0.7" fill="#8ec8ff" />
      <circle cx="13.2" cy="9.3" r="0.7" fill="#8ec8ff" />
    </svg>
  );
}

export function StarIcon({ size = 40, filled = true }: IconProps & { filled?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3 6.1 20.6l1.3-6.6L2.5 9.4l6.6-.8z"
        fill={filled ? '#f2c46d' : 'none'}
        stroke={filled ? '#8a6a20' : '#5a4f70'}
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function SoundIcon({ size = 18, muted = false }: IconProps & { muted?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor" />
      {muted ? (
        <path d="M16 9l5 6M21 9l-5 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      ) : (
        <path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" fill="none" />
      )}
    </svg>
  );
}

/** Wisp, the village ghost who guides the player. */
export function GhostSvg({ size = 72 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 72" aria-hidden="true" className="ghost-svg">
      <defs>
        <filter id="ghostGlow" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="2.2" result="b" />
          <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>
      <path
        d="M8 62V30C8 15 18 6 32 6s24 9 24 24v32l-7-6-6 6-7-6-6 6-6-6-6 6z"
        fill="#ece7ff"
        filter="url(#ghostGlow)"
      />
      <ellipse cx="23" cy="30" rx="4" ry="5.2" fill="#2a2150" />
      <ellipse cx="41" cy="30" rx="4" ry="5.2" fill="#2a2150">
        <animate attributeName="ry" values="5.2;5.2;0.6;5.2;5.2" keyTimes="0;0.9;0.94;0.98;1" dur="5s" repeatCount="indefinite" />
      </ellipse>
      <ellipse cx="32" cy="43" rx="4.5" ry="5.5" fill="#2a2150" />
      <circle cx="17" cy="40" r="3.2" fill="#f4a8c0" opacity="0.5" />
      <circle cx="47" cy="40" r="3.2" fill="#f4a8c0" opacity="0.5" />
    </svg>
  );
}
