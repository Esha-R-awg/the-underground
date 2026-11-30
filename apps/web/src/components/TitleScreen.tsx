import { StarIcon } from './Icons';
import type { Mission } from '../game/missions';

interface Props {
  missions: Mission[];
  bestStars: Record<string, number>;
  onEnter: () => void;
  onSandbox: () => void;
  onPickNight: (index: number) => void;
}

export function TitleScreen({ missions, bestStars, onEnter, onSandbox, onPickNight }: Props) {
  const base = import.meta.env.BASE_URL;
  return (
    <div className="title-screen">
      <img className="title-scene" src={`${base}scene.svg`} alt="" />
      <div className="title-shade" />
      <div className="title-content">
        <div className="title-kicker">Kiroween 2026 &nbsp;&middot;&nbsp; a game of whispers</div>
        <h1 className="glitch" data-text="THE UNDERGROUND">THE UNDERGROUND</h1>
        <p className="title-tag">You are the ghost. They are the gossips.</p>
        <button className="enter-btn" onClick={onEnter}>
          ENTER THE VILLAGE
        </button>
        <button className="link-btn" onClick={onSandbox}>
          or just play with the village
        </button>

        <div className="night-picker" aria-label="Choose a night">
          {missions.map((m, i) => {
            const stars = bestStars[m.id] ?? 0;
            return (
              <button key={m.id} className="night-tile" onClick={() => onPickNight(i)} title={m.goal}>
                <span className="night-no">Night {m.night}</span>
                <span className="night-name">{m.title}</span>
                <span className="night-stars">
                  {[1, 2, 3].map((n) => (
                    <StarIcon key={n} size={14} filled={stars >= n} />
                  ))}
                </span>
              </button>
            );
          })}
        </div>

        <div className="title-note">Sound on. Best with headphones.</div>
      </div>
    </div>
  );
}
