import { useState } from 'react';
import { useGame } from './game/useGame';
import { VillageCanvas } from './canvas/VillageCanvas';
import { CharacterPanel } from './components/CharacterPanel';
import { GossipFeed } from './components/GossipFeed';
import { Controls } from './components/Controls';
import { TitleScreen } from './components/TitleScreen';
import { Briefing, ResultCard, Epilogue } from './components/Overlays';
import { ObjectiveHud } from './components/ObjectiveHud';
import { HauntBar } from './components/HauntBar';
import { GhostGuide } from './components/GhostGuide';
import { RumourTree } from './components/RumourTree';
import { SoundIcon } from './components/Icons';
import './styles/global.css';
import './styles/game.css';

export default function App() {
  const g = useGame();
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const playing = g.mode === 'playing';
  const sandbox = g.mode === 'sandbox';
  const inGame = g.mode !== 'title';
  const selectedCharacter = g.world.characters.find((c) => c.id === selectedId) ?? null;
  const phase = g.world.phase === 'day' ? '☀ Day' : '🌙 Night';

  return (
    <div className="app">
      {/* Top toolbar */}
      <div className="toolbar">
        <div className="brand">
          <h1>The Underground</h1>
          <span className="tagline">
            {inGame && g.mode !== 'sandbox' ? `Night ${g.mission.night}: ${g.mission.title}` : 'a village of whispers'}
          </span>
        </div>
        <div className="toolbar-right">
          <Controls
            paused={g.paused}
            speed={g.speed}
            onTogglePause={g.togglePause}
            onStep={g.step}
            onToggleSpeed={g.toggleSpeed}
            onReset={sandbox ? g.openSandbox : g.retry}
          />
          <button className="ctl-btn icon-btn" onClick={g.toggleMute} title={g.muted ? 'Turn sound on' : 'Turn sound off'}>
            <SoundIcon muted={g.muted} />
          </button>
          <button className="ctl-btn" onClick={g.backToTitle} title="Back to the title screen">
            Menu
          </button>
          <div className="tick-info">
            Tick {g.world.tick} &nbsp;·&nbsp; {phase}
          </div>
        </div>
      </div>

      {/* Village canvas with the game overlays on top */}
      <div className="canvas-wrap">
        <VillageCanvas world={g.world} selectedId={selectedId} onSelectCharacter={setSelectedId} />
        {playing && (
          <ObjectiveHud mission={g.mission} progress={g.progress} tick={g.world.tick} eventsLeft={g.eventsLeft} />
        )}
        {(playing || sandbox) && (
          <HauntBar disabled={false} unlimited={sandbox} eventsLeft={g.eventsLeft} onHaunt={g.haunt} />
        )}
        {inGame && <GhostGuide line={g.ghost} />}
        {g.mode === 'briefing' && <Briefing mission={g.mission} onBegin={g.beginNight} onBack={g.backToTitle} />}
        {g.mode === 'result' && g.result && (
          <ResultCard
            mission={g.mission}
            result={g.result}
            isLast={g.missionIndex === g.missions.length - 1}
            onNext={g.nextNight}
            onEpilogue={g.openEpilogue}
            onRetry={g.retry}
            onSandbox={g.openSandbox}
          />
        )}
        {g.mode === 'epilogue' && <Epilogue onClose={g.backToTitle} />}
      </div>

      {/* Gossip feed */}
      <GossipFeed lines={g.feed} />

      {/* Side panel: rumour trail + villager details */}
      <div className="side">
        <RumourTree world={g.world} {...(playing ? { preferred: g.mission.focus } : {})} />
        <CharacterPanel character={selectedCharacter} world={g.world} />
      </div>

      {g.mode === 'title' && (
        <TitleScreen
          missions={g.missions}
          bestStars={g.bestStars}
          onEnter={g.enter}
          onSandbox={g.openSandbox}
          onPickNight={g.selectNight}
        />
      )}
    </div>
  );
}
