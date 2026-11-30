import { useEffect, useState } from 'react';
import { GhostSvg } from './Icons';
import type { GhostLine } from '../game/useGame';

function Typewriter({ text }: { text: string }) {
  const [shown, setShown] = useState(0);
  useEffect(() => {
    const id = window.setInterval(() => {
      setShown((n) => {
        if (n >= text.length) {
          window.clearInterval(id);
          return n;
        }
        return n + 1;
      });
    }, 22);
    return () => window.clearInterval(id);
  }, [text]);
  return <>{text.slice(0, shown)}</>;
}

export function GhostGuide({ line }: { line: GhostLine | null }) {
  if (!line) return null;
  return (
    <div className="ghost-guide" aria-live="polite">
      <div className="ghost-body">
        <GhostSvg size={64} />
        <span className="ghost-name">Wisp</span>
      </div>
      <div className="ghost-bubble">
        {/* key restarts the typing effect whenever Wisp says something new */}
        <Typewriter key={line.id} text={line.text} />
      </div>
    </div>
  );
}
