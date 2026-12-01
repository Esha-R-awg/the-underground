import { StarIcon, CandleIcon } from './Icons';
import type { Mission } from '../game/missions';
import type { GameResult } from '../game/useGame';
import { EPILOGUE } from '../game/story';

interface BriefingProps {
  mission: Mission;
  onBegin: () => void;
  onBack: () => void;
}

export function Briefing({ mission, onBegin, onBack }: BriefingProps) {
  return (
    <div className="overlay">
      <div className="card briefing">
        <div className="card-kicker">Night {mission.night}</div>
        <h2>{mission.title}</h2>
        <p className="card-story">{mission.story}</p>
        <div className="card-goal">
          <span className="goal-label">Your goal</span>
          {mission.goal}
        </div>
        <div className="card-rules">
          <span>
            <CandleIcon size={18} /> {mission.eventLimit} {mission.eventLimit === 1 ? 'haunt' : 'haunts'}
          </span>
          <span>{mission.tickLimit} ticks before dawn</span>
        </div>
        <div className="card-actions">
          <button className="enter-btn small" onClick={onBegin} autoFocus>
            Begin the haunting
          </button>
          <button className="link-btn" onClick={onBack}>
            Back
          </button>
        </div>
      </div>
    </div>
  );
}

interface ResultProps {
  mission: Mission;
  result: GameResult;
  isLast: boolean;
  onNext: () => void;
  onEpilogue: () => void;
  onRetry: () => void;
  onSandbox: () => void;
}

export function ResultCard({ mission, result, isLast, onNext, onEpilogue, onRetry, onSandbox }: ResultProps) {
  return (
    <div className="overlay">
      <div className={`card result ${result.won ? 'won' : 'lost'}`}>
        <div className="card-kicker">Night {mission.night}</div>
        <h2>{result.won ? 'The village will talk for weeks' : 'Dawn breaks. The village sleeps on.'}</h2>
        <div className="stars">
          {[1, 2, 3].map((n) => (
            <span key={n} className="star-wrap" style={{ animationDelay: `${0.25 + n * 0.3}s` }}>
              <StarIcon size={56} filled={result.stars >= n} />
            </span>
          ))}
        </div>
        <p className="card-story">
          {result.won
            ? `Done in ${result.ticksUsed} ticks using ${result.eventsUsed} of ${mission.eventLimit} haunts.`
            : `You ran out of time at tick ${result.ticksUsed}. The goal was: ${mission.goal}`}
        </p>
        {result.won && <p className="card-beat">{mission.beat}</p>}
        <div className="card-actions">
          {result.won && !isLast && (
            <button className="enter-btn small" onClick={onNext} autoFocus>
              Next night
            </button>
          )}
          {result.won && isLast && (
            <button className="enter-btn small" onClick={onEpilogue} autoFocus>
              Hear the last whisper
            </button>
          )}
          {!result.won && (
            <button className="enter-btn small" onClick={onRetry} autoFocus>
              Try again
            </button>
          )}
          {result.won && (
            <button className="link-btn" onClick={onRetry}>
              Replay for more stars
            </button>
          )}
          <button className="link-btn" onClick={onSandbox}>
            Free play
          </button>
        </div>
      </div>
    </div>
  );
}

interface EpilogueProps {
  onClose: () => void;
}

/** The reveal at the end of Night 5: who Wisp really was. */
export function Epilogue({ onClose }: EpilogueProps) {
  return (
    <div className="overlay epilogue-overlay">
      <div className="card epilogue">
        <div className="card-kicker">{EPILOGUE.kicker}</div>
        <h2>{EPILOGUE.title}</h2>
        {EPILOGUE.paragraphs.map((text, i) => (
          <p key={i} className="card-story epilogue-line" style={{ animationDelay: `${0.4 + i * 1.1}s` }}>
            {text}
          </p>
        ))}
        <p className="epilogue-closing" style={{ animationDelay: `${0.4 + EPILOGUE.paragraphs.length * 1.1}s` }}>
          {EPILOGUE.closing}
        </p>
        <div className="card-actions">
          <button className="enter-btn small" onClick={onClose} autoFocus>
            Back to the village
          </button>
        </div>
      </div>
    </div>
  );
}
