import { useEffect } from 'react';
import type { ReactNode } from 'react';
import type { EventKind } from '@the-underground/engine';
import { BellIcon, HoodIcon, LanternIcon } from './Icons';

interface Props {
  disabled: boolean;
  unlimited: boolean;
  eventsLeft: number;
  onHaunt: (kind: EventKind) => void;
}

const POWERS: { kind: EventKind; key: string; name: string; text: string; icon: ReactNode }[] = [
  { kind: 'blackout', key: '1', name: 'Blackout', text: 'Snuff every light', icon: <LanternIcon /> },
  { kind: 'missing_bell', key: '2', name: 'Vanish the Bell', text: 'Only the church notices', icon: <BellIcon /> },
  { kind: 'stranger_arrives', key: '3', name: 'Hooded Stranger', text: 'Appears in the square', icon: <HoodIcon /> },
];

export function HauntBar({ disabled, unlimited, eventsLeft, onHaunt }: Props) {
  const locked = disabled || (!unlimited && eventsLeft <= 0);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (locked || e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
      const power = POWERS.find((p) => p.key === e.key);
      if (power) onHaunt(power.kind);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [locked, onHaunt]);

  return (
    <div className="haunt-bar" role="group" aria-label="Haunting powers">
      {POWERS.map((p) => (
        <button
          key={p.kind}
          className="power"
          disabled={locked}
          onClick={() => onHaunt(p.kind)}
          title={`${p.name} (press ${p.key})`}
        >
          <span className="power-key">{p.key}</span>
          <span className="power-icon">{p.icon}</span>
          <span className="power-text">
            <span className="power-name">{p.name}</span>
            <span className="power-desc">{p.text}</span>
          </span>
        </button>
      ))}
      {!unlimited && eventsLeft <= 0 && !disabled && (
        <div className="out-of-spirit">Out of spirit. Now we watch and giggle.</div>
      )}
    </div>
  );
}
