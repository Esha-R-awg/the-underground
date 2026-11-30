import { CandleIcon } from './Icons';
import type { Mission, Progress } from '../game/missions';

interface Props {
  mission: Mission;
  progress: Progress;
  tick: number;
  eventsLeft: number;
}

export function ObjectiveHud({ mission, progress, tick, eventsLeft }: Props) {
  const pct = Math.min(100, Math.round((progress.value / progress.target) * 100));
  const timePct = Math.min(100, Math.round((tick / mission.tickLimit) * 100));
  const nearDawn = mission.tickLimit - tick <= 6;
  return (
    <div className="hud" role="status" aria-live="polite">
      <div className="hud-top">
        <span className="hud-night">Night {mission.night}</span>
        <span className="hud-title">{mission.title}</span>
        <span className="candles" title="Haunts left">
          {Array.from({ length: mission.eventLimit }, (_, i) => (
            <CandleIcon key={i} size={20} lit={i < eventsLeft} />
          ))}
        </span>
      </div>
      <div className="hud-goal">{mission.goal}</div>
      <div className="hud-bar">
        <div className="hud-fill" style={{ width: `${pct}%` }} />
      </div>
      <div className="hud-row">
        <strong>
          {progress.value}/{progress.target}
        </strong>
        <span>{progress.label}</span>
      </div>
      <div className="hud-row hud-time">
        <span className={nearDawn ? 'dawn-warning' : ''}>
          {nearDawn ? 'Dawn is near: ' : 'Tick '}
          {tick}/{mission.tickLimit}
        </span>
        <div className="time-bar">
          <div className={`time-fill ${nearDawn ? 'warn' : ''}`} style={{ width: `${timePct}%` }} />
        </div>
      </div>
    </div>
  );
}
