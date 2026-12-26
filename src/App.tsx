import { useEffect, useState } from 'react';
import { STICKERS, WORLDS } from './data/gameData';
import type { FlapRiddle, WorldConfig } from './data/gameData';
import { DEFAULT_PROGRESS, loadProgress, saveProgress } from './utils/storage';
import type { MonsterAccessory, MonsterPalette, PlayerProgress } from './utils/storage';
import { playStickerUnlock, playTap, playVoice, setSoundEnabled, setVoiceEnabled } from './utils/sound';
import { ConfettiBurst, LuluMonster } from './components/StoryArt';
import { WorldSpreadView } from './components/WorldSpreadView';
import { GroupingLab } from './components/GroupingLab';
import { EndlessJourney } from './components/EndlessJourney';
import { StickerAlbumAndGrid } from './components/StickerAlbumAndGrid';
import {
  MagicBubblesOverlay,
  RocketFlybyOverlay,
  SurpriseBoxModal,
} from './components/SurpriseBoxModal';
import type { SurpriseOutcome } from './components/SurpriseBoxModal';

type ActiveTab = 'worlds' | 'lab' | 'arcade' | 'album';

const LULU_GREETINGS = [
  'שָׁלוֹם אַלּוּפָה! בּוֹאִי נִפְתַּח לְשׁוֹנִיּוֹת קֶסֶם! ✨',
  'טָסִים לֶחָלָל, לַקִּרְקָס וְלָאַרְמוֹן! 🚀🎪🏰',
  'לַחֲצִי עַל הַמַּתָּנָה 🎁 לְמַעְלָה כְּשֶׁהִיא מְנַצְנֶצֶת!',
  'חַפְּשִׂי בְּכָל עוֹלָם אֶת הַהַפְתָּעָה הַסּוֹדִית הַמְּנַצְנֶצֶת! 🛸',
];

export default function App() {
  const [progress, setProgress] = useState<PlayerProgress>(() => loadProgress());
  const [activeTab, setActiveTab] = useState<ActiveTab>('worlds');
  const [labInitialMode, setLabInitialMode] = useState<'ops' | 'tricks' | 'div' | 'mul'>('ops');
  const [selectedWorldId, setSelectedWorldId] = useState<string | null>(null);
  const [confettiTick, setConfettiTick] = useState(0);
  const [greetingIdx, setGreetingIdx] = useState(0);
  const [unlockedToast, setUnlockedToast] = useState<string | null>(null);
  const [surpriseOpen, setSurpriseOpen] = useState(false);
  const [bubblesActive, setBubblesActive] = useState(false);
  const [rocketActive, setRocketActive] = useState(false);

  useEffect(() => {
    setSoundEnabled(progress.soundOn);
    setVoiceEnabled(progress.voiceOn);
    saveProgress(progress);
  }, [progress]);

  const showToast = (msg: string) => {
    setUnlockedToast(msg);
    setTimeout(() => setUnlockedToast(null), 4200);
  };

  const availableSurprises = Math.max(0, Math.floor(progress.stars / 4) - progress.surprisesOpened);

  const grantStickersAndSave = (draft: PlayerProgress, extraStickerIds: string[] = []): PlayerProgress => {
    const newStickers = new Set(draft.stickers);
    const newlyAdded: string[] = [];

    const tryAdd = (id: string) => {
      if (!newStickers.has(id)) {
        newStickers.add(id);
        newlyAdded.push(id);
      }
    };

    extraStickerIds.forEach(tryAdd);
    if (draft.mulSolvedCount >= 3) tryAdd('st-cloud');
    if (draft.divSolvedCount >= 5) tryAdd('st-div-hero');
    if (draft.arcadePoppedCount >= 5) tryAdd('st-balloon');
    if (draft.labSharedCount >= 1) tryAdd('st-lab');
    if (draft.stars >= 10) tryAdd('st-rainbow');
    if (draft.stars >= 20) tryAdd('st-unicorn');
    if (draft.stars >= 30) tryAdd('st-star10');
    if (draft.stars >= 40) tryAdd('st-trophy');

    for (const w of WORLDS) {
      const solvedInW = w.flaps.filter((f) => draft.solvedFlaps.includes(f.id)).length;
      if (solvedInW >= 2) {
        tryAdd(w.stickerId);
      }
    }

    if (newlyAdded.length > 0) {
      const first = STICKERS.find((s) => s.id === newlyAdded[0]);
      if (first) {
        showToast(`${first.emoji} זָכִית בְּמַדְבֵּקָה חֲדָשָׁה: ${first.name}!`);
        playStickerUnlock();
      }
    }

    return { ...draft, stickers: Array.from(newStickers) };
  };

  const handleSolveFlap = (riddle: FlapRiddle, world: WorldConfig, firstTry: boolean) => {
    setConfettiTick((t) => t + 1);
    setProgress((prev) => {
      const already = prev.solvedFlaps.includes(riddle.id);
      const solvedFlaps = already ? prev.solvedFlaps : [...prev.solvedFlaps, riddle.id];
      const factKey = riddle.op === 'mul' ? `${riddle.a}x${riddle.b}` : `${riddle.answer}x${riddle.b}`;
      const masteredFacts = prev.masteredFacts.includes(factKey)
        ? prev.masteredFacts
        : [...prev.masteredFacts, factKey];

      const next: PlayerProgress = {
        ...prev,
        solvedFlaps,
        masteredFacts,
        stars: prev.stars + (already ? 1 : 2),
        mulSolvedCount: prev.mulSolvedCount + (riddle.op === 'mul' ? 1 : 0),
        divSolvedCount: prev.divSolvedCount + (riddle.op === 'div' ? 1 : 0),
        firstTryCount: prev.firstTryCount + (firstTry ? 1 : 0),
        assistedCount: prev.assistedCount + (firstTry ? 0 : 1),
      };
      const solvedInWorld = world.flaps.filter((f) => solvedFlaps.includes(f.id)).length;
      return grantStickersAndSave(next, solvedInWorld >= 2 ? [world.stickerId] : []);
    });
  };

  const handleTwinBonus = () => {
    setConfettiTick((t) => t + 1);
    setProgress((prev) =>
      grantStickersAndSave({
        ...prev,
        stars: prev.stars + 1,
        twinChecksPassed: prev.twinChecksPassed + 1,
      })
    );
  };

  const handleSolveTeachLulu = (worldId: string) => {
    setConfettiTick((t) => t + 1);
    setProgress((prev) => {
      const already = prev.teachLuluSolved.includes(worldId);
      return grantStickersAndSave({
        ...prev,
        stars: prev.stars + (already ? 1 : 2),
        teachLuluSolved: already ? prev.teachLuluSolved : [...prev.teachLuluSolved, worldId],
      });
    });
  };

  const handleFindEasterEgg = (worldId: string, message: string) => {
    setConfettiTick((t) => t + 1);
    if (worldId === 'world-5' || worldId === 'world-6') {
      setRocketActive(true);
      setTimeout(() => setRocketActive(false), 2600);
    }
    showToast(`🥚 ${message}`);
    setProgress((prev) => {
      if (prev.foundEasterEggs.includes(worldId)) return prev;
      const next: PlayerProgress = {
        ...prev,
        foundEasterEggs: [...prev.foundEasterEggs, worldId],
        stars: prev.stars + 2,
      };
      return grantStickersAndSave(next);
    });
  };

  const handleFairShareComplete = (total: number, groups: number) => {
    setConfettiTick((t) => t + 1);
    const ans = total / groups;
    setProgress((prev) => {
      const factKey = `${ans}x${groups}`;
      const next: PlayerProgress = {
        ...prev,
        stars: prev.stars + 2,
        divSolvedCount: prev.divSolvedCount + 1,
        labSharedCount: prev.labSharedCount + 1,
        masteredFacts: prev.masteredFacts.includes(factKey) ? prev.masteredFacts : [...prev.masteredFacts, factKey],
      };
      return grantStickersAndSave(next, ['st-lab']);
    });
  };

  const handleEndlessSolve = (q: {
    op: 'mul' | 'div';
    a: number;
    b: number;
    answer: number;
    firstTry: boolean;
    isTeachLulu?: boolean;
  }) => {
    setConfettiTick((t) => t + 1);
    setProgress((prev) => {
      const factKey = q.op === 'mul' ? `${q.a}x${q.b}` : `${q.answer}x${q.b}`;
      const teachTag = q.isTeachLulu ? `endless-${prev.arcadePoppedCount}` : null;
      const next: PlayerProgress = {
        ...prev,
        stars: prev.stars + (q.isTeachLulu ? 2 : 1),
        arcadePoppedCount: prev.arcadePoppedCount + 1,
        mulSolvedCount: prev.mulSolvedCount + (q.op === 'mul' ? 1 : 0),
        divSolvedCount: prev.divSolvedCount + (q.op === 'div' ? 1 : 0),
        firstTryCount: prev.firstTryCount + (q.firstTry ? 1 : 0),
        assistedCount: prev.assistedCount + (q.firstTry ? 0 : 1),
        teachLuluSolved:
          teachTag && !prev.teachLuluSolved.includes(teachTag)
            ? [...prev.teachLuluSolved, teachTag]
            : prev.teachLuluSolved,
        masteredFacts: prev.masteredFacts.includes(factKey) ? prev.masteredFacts : [...prev.masteredFacts, factKey],
      };
      return grantStickersAndSave(next);
    });
  };

  const handleClaimSurprise = (outcome: SurpriseOutcome) => {
    setConfettiTick((t) => t + 1);
    if (outcome.kind === 'bubbles') {
      setBubblesActive(true);
    } else if (outcome.kind === 'rocket') {
      setRocketActive(true);
      setTimeout(() => setRocketActive(false), 2600);
    }
    setProgress((prev) => {
      const unlockedAccessories =
        outcome.kind === 'accessory' && !prev.unlockedAccessories.includes(outcome.accessory)
          ? [...prev.unlockedAccessories, outcome.accessory]
          : prev.unlockedAccessories;
      return {
        ...prev,
        unlockedAccessories,
        monsterAccessory: outcome.kind === 'accessory' ? outcome.accessory : prev.monsterAccessory,
        surprisesOpened: prev.surprisesOpened + 1,
      };
    });
  };

  const selectedWorld = WORLDS.find((w) => w.id === selectedWorldId) || null;
  const totalFlaps = WORLDS.reduce((acc, w) => acc + w.flaps.length, 0);

  return (
    <div className="app-shell">
      <ConfettiBurst trigger={confettiTick} />
      <MagicBubblesOverlay active={bubblesActive} onDone={() => setBubblesActive(false)} />
      <RocketFlybyOverlay active={rocketActive} />

      {/* Top Storybook Navigation Bar */}
      <header className="top-bar">
        <button
          className="brand-pill"
          onClick={() => {
            playTap();
            setActiveTab('worlds');
            setSelectedWorldId(null);
          }}
        >
          <span style={{ fontSize: '1.3rem' }}>📖</span>
          <span>מַמְלֶכֶת הַכֶּפֶל</span>
          <span className="brand-sub" style={{ fontWeight: 600, opacity: 0.9, fontSize: '0.88rem' }}>
            וְהַחִלּוּק
          </span>
        </button>

        <div className="stats-row">
          <button
            className="stat-chip anim-wiggle"
            style={{
              background: availableSurprises > 0 ? 'linear-gradient(135deg, #FFE066 0%, #FFB82E 100%)' : '#FFF8E8',
              borderColor: '#FFB82E',
              color: '#4E2F00',
            }}
            onClick={() => {
              playTap();
              setSurpriseOpen(true);
            }}
            title="תיבת הפתעה!"
          >
            <span>🎁</span>
            <span>{availableSurprises > 0 ? `הַפְתָּעָה! (${availableSurprises})` : 'הַפְתָּעָה'}</span>
          </button>

          <div className="stat-chip" title="כוכבים שצברת">
            <span>⭐</span>
            <span>{progress.stars}</span>
          </div>
          <button
            className="stat-chip"
            onClick={() => {
              playTap();
              setActiveTab('album');
              setSelectedWorldId(null);
            }}
            title="מדבקות"
          >
            <span>🏅</span>
            <span>
              {progress.stickers.length}/{STICKERS.length}
            </span>
          </button>
          <button
            className={`icon-round-btn ${progress.soundOn ? 'active' : ''}`}
            onClick={() =>
              setProgress((p) => {
                const next = !p.soundOn;
                setSoundEnabled(next);
                if (next) playTap();
                return { ...p, soundOn: next };
              })
            }
            aria-label="צלילים"
            title={progress.soundOn ? 'צלילים פעילים' : 'צלילים מושתקים'}
          >
            {progress.soundOn ? '🔊' : '🔇'}
          </button>
          <button
            className={`icon-round-btn ${progress.voiceOn ? 'active' : ''}`}
            onClick={() => {
              playTap();
              setProgress((p) => ({ ...p, voiceOn: !p.voiceOn }));
            }}
            aria-label="הקראה בעברית"
            title={progress.voiceOn ? 'הקראה בעברית פעילה' : 'הקראה מושתקת'}
          >
            {progress.voiceOn ? '🗣️' : '🤫'}
          </button>
        </div>
      </header>

      {/* Sticker / Easter Egg Unlock Toast */}
      {unlockedToast && (
        <div
          style={{
            position: 'fixed',
            top: 74,
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 100,
            background: 'linear-gradient(135deg, #FFD24C 0%, #FFB124 100%)',
            color: '#3A2300',
            padding: '12px 22px',
            borderRadius: 999,
            fontWeight: 900,
            fontSize: '1.02rem',
            boxShadow: '0 10px 28px rgba(0,0,0,0.22)',
            border: '3px solid #FFFFFF',
            animation: 'popIn 0.3s ease',
            maxWidth: '92vw',
            textAlign: 'center',
          }}
        >
          {unlockedToast}
        </div>
      )}

      {/* Main Play Stage */}
      <main className="main-stage">
        {activeTab === 'worlds' && !selectedWorld && (
          <>
            <section className="book-hero">
              <div className="book-spine-ribbon">
                כֵּיצַד
                <br />
                וּמַדּוּעַ
              </div>

              <div className="hero-grid">
                <div>
                  <h1 className="hero-title">סֵפֶר הַקְּסָמִים שֶׁל לוּחַ הַכֶּפֶל וְהַחִלּוּק</h1>
                  <p className="hero-subtitle">
                    מְרִימִים לְשׁוֹנִיּוֹת נִפְתָּחוֹת, טָסִים בֶּחָלָל, מְתַקְּנִים אֶת לוּלוּ וְעוֹלִים רָמוֹת בְּמַסָּע אֵינְסוֹפִי!
                  </p>
                  <div className="hero-actions">
                    <button
                      className="btn-tactile btn-sun"
                      onClick={() => {
                        playTap();
                        setActiveTab('arcade');
                      }}
                    >
                      🚀 מַסָּע שְׁלָבִים אֵינְסוֹפִי!
                    </button>
                    <button
                      className="btn-tactile btn-sky"
                      onClick={() => {
                        playTap();
                        setSelectedWorldId('world-5');
                      }}
                    >
                      🛰️ שְׁלַב הֶחָלָל (×5)
                    </button>
                    <button
                      className="btn-tactile btn-paper"
                      onClick={() => {
                        playTap();
                        setLabInitialMode('ops');
                        setActiveTab('lab');
                      }}
                    >
                      🔍 ➕ ➖ ✖️ ➗ הַהֶבְדֵּל
                    </button>
                    <button
                      className="btn-tactile btn-mint"
                      onClick={() => {
                        playTap();
                        setLabInitialMode('tricks');
                        setActiveTab('lab');
                      }}
                    >
                      🪄 טֶכְנִיקוֹת חִשּׁוּב
                    </button>
                  </div>
                </div>

                <div className="hero-mascot-stage">
                  <div className="mascot-bubble">{LULU_GREETINGS[greetingIdx]}</div>
                  <LuluMonster
                    palette={progress.monsterColor}
                    accessory={progress.monsterAccessory}
                    mood="happy"
                    size={152}
                    onClick={() => {
                      playTap();
                      const next = (greetingIdx + 1) % LULU_GREETINGS.length;
                      setGreetingIdx(next);
                      playVoice(`greet-${next}`);
                    }}
                  />
                </div>
              </div>
            </section>

            {/* 8 Story Worlds Grid */}
            <div className="section-heading">
              <h2>🗺️ בַּחֲרִי עוֹלָם לִפְתֹּחַ לְשׁוֹנִיּוֹת</h2>
              <span style={{ fontWeight: 800, color: '#6E5A44' }}>
                {progress.solvedFlaps.length} / {totalFlaps} לְשׁוֹנִיּוֹת פְּתוּחוֹת ⭐
              </span>
            </div>

            <div className="worlds-grid">
              {WORLDS.map((world) => {
                const done = world.flaps.filter((f) => progress.solvedFlaps.includes(f.id)).length;
                const pct = Math.round((done / world.flaps.length) * 100);
                return (
                  <button
                    key={world.id}
                    className="world-card"
                    style={{
                      background: world.cardBg,
                      color: world.cardText,
                      boxShadow: `0 8px 0 ${world.cardShadow}, 0 14px 24px rgba(36,33,46,0.14)`,
                    }}
                    onClick={() => {
                      playTap();
                      setSelectedWorldId(world.id);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                  >
                    <div className="world-card-top">
                      <span style={{ fontSize: '2.5rem', lineHeight: 1 }}>{world.worldEmoji}</span>
                      <span className="world-badge-num">{world.badgeText}</span>
                    </div>

                    <div>
                      <div style={{ fontFamily: 'var(--font-display)', fontWeight: 900, fontSize: '1.25rem' }}>
                        {world.title}
                      </div>
                      <div style={{ fontSize: '0.9rem', opacity: 0.94, marginTop: 4, lineHeight: 1.4 }}>
                        {world.subtitle}
                      </div>
                    </div>

                    <div style={{ marginTop: 'auto', paddingTop: 6 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem', fontWeight: 800, marginBottom: 5 }}>
                        <span>{done === world.flaps.length ? '🏆 הֻשְׁלַם!' : `${done}/${world.flaps.length} לְשׁוֹנִיּוֹת`}</span>
                        <span>פִּתְחִי ➜</span>
                      </div>
                      <div className="world-progress-bar">
                        <div className="world-progress-fill" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </>
        )}

        {activeTab === 'worlds' && selectedWorld && (
          <WorldSpreadView
            world={selectedWorld}
            solvedFlaps={progress.solvedFlaps}
            foundEasterEggs={progress.foundEasterEggs}
            teachLuluSolved={progress.teachLuluSolved}
            monsterColor={progress.monsterColor}
            monsterAccessory={progress.monsterAccessory}
            onSolveFlap={handleSolveFlap}
            onTwinBonus={handleTwinBonus}
            onSolveTeachLulu={handleSolveTeachLulu}
            onEndlessSolve={handleEndlessSolve}
            onFindEasterEgg={handleFindEasterEgg}
            onBack={() => setSelectedWorldId(null)}
          />
        )}

        {activeTab === 'lab' && (
          <GroupingLab
            initialMode={labInitialMode}
            onFairShareComplete={handleFairShareComplete}
            onOpsQuizCorrect={() => {
              setConfettiTick((t) => t + 1);
              setProgress((prev) => grantStickersAndSave({ ...prev, stars: prev.stars + 1 }));
            }}
          />
        )}

        {activeTab === 'arcade' && (
          <EndlessJourney
            monsterColor={progress.monsterColor}
            monsterAccessory={progress.monsterAccessory}
            onSolveQuestion={handleEndlessSolve}
          />
        )}

        {activeTab === 'album' && (
          <StickerAlbumAndGrid
            progress={progress}
            onChangeMonsterColor={(color: MonsterPalette) => setProgress((p) => ({ ...p, monsterColor: color }))}
            onChangeMonsterAccessory={(acc: MonsterAccessory) => setProgress((p) => ({ ...p, monsterAccessory: acc }))}
            onOpenSurprise={() => {
              playTap();
              setSurpriseOpen(true);
            }}
            onResetProgress={() => setProgress(DEFAULT_PROGRESS)}
          />
        )}
      </main>

      {/* Tablet & Phone Bottom Navigation */}
      <nav className="bottom-nav" aria-label="ניווט ראשי">
        <div className="bottom-nav-inner">
          <button
            className={`nav-tab ${activeTab === 'worlds' ? 'active' : ''}`}
            onClick={() => {
              playTap();
              setActiveTab('worlds');
              setSelectedWorldId(null);
            }}
          >
            <span className="nav-emoji">📖</span>
            <span>עוֹלָמוֹת</span>
          </button>
          <button
            className={`nav-tab ${activeTab === 'arcade' ? 'active' : ''}`}
            onClick={() => {
              playTap();
              setActiveTab('arcade');
            }}
          >
            <span className="nav-emoji">🚀</span>
            <span>אֵינְסוֹפִי</span>
          </button>
          <button
            className={`nav-tab ${activeTab === 'lab' ? 'active' : ''}`}
            onClick={() => {
              playTap();
              setActiveTab('lab');
            }}
          >
            <span className="nav-emoji">🧪</span>
            <span>מַעְבָּדָה</span>
          </button>
          <button
            className={`nav-tab ${activeTab === 'album' ? 'active' : ''}`}
            onClick={() => {
              playTap();
              setActiveTab('album');
            }}
          >
            <span className="nav-emoji">🏅</span>
            <span>אַלְבּוֹם</span>
          </button>
        </div>
      </nav>

      {/* Interactive Surprise Gift Box Modal */}
      {surpriseOpen && (
        <SurpriseBoxModal
          unlockedAccessories={progress.unlockedAccessories}
          monsterColor={progress.monsterColor}
          onClaim={handleClaimSurprise}
          onClose={() => setSurpriseOpen(false)}
        />
      )}
    </div>
  );
}
