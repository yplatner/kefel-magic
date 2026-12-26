import { useEffect, useState } from 'react';
import { PRAISE_PHRASES, STICKERS } from './data/gameData';
import { DEFAULT_PROGRESS, loadProgress, saveProgress } from './utils/storage';
import type { MonsterPalette, PlayerProgress } from './utils/storage';
import { CHAPTER_JUMPS, getStageAt } from './utils/journeyStream';
import type { JourneyStage } from './utils/journeyStream';
import {
  playCorrect,
  playStickerUnlock,
  playTap,
  playVoice,
  playWrong,
  setSoundEnabled,
  setVoiceEnabled,
  stopVoice,
} from './utils/sound';
import { ACCESSORIES_META, ConfettiBurst, LuluMonster } from './components/StoryArt';
import { Scene3DCanvas } from './components/Scene3DCanvas';
import {
  MagicBubblesOverlay,
  RocketFlybyOverlay,
  SurpriseBoxModal,
} from './components/SurpriseBoxModal';
import type { SurpriseOutcome } from './components/SurpriseBoxModal';

const COLOR_OPTIONS: { id: MonsterPalette; dot: string }[] = [
  { id: 'orange', dot: '#FF8A3D' },
  { id: 'mint', dot: '#36C98E' },
  { id: 'berry', dot: '#EE5D9B' },
  { id: 'sky', dot: '#45A9F5' },
];

function getInitialStageIndex(savedIdx: number): number {
  if (typeof window !== 'undefined') {
    const match = window.location.hash.match(/stage=(\d+)/);
    if (match) {
      const parsed = Math.max(1, parseInt(match[1], 10));
      return parsed - 1;
    }
  }
  return savedIdx;
}

export default function App() {
  const [progress, setProgress] = useState<PlayerProgress>(() => {
    const loaded = loadProgress();
    const initIdx = getInitialStageIndex(loaded.stageIndex);
    return { ...loaded, stageIndex: initIdx, highestStage: Math.max(loaded.highestStage || 0, initIdx) };
  });
  const [started, setStarted] = useState(false);
  const [stage, setStage] = useState<JourneyStage>(() => getStageAt(getInitialStageIndex(loadProgress().stageIndex)));
  const [jumpInput, setJumpInput] = useState<string>(() => String(getInitialStageIndex(loadProgress().stageIndex) + 1));

  // Per-stage interactive state (clean, zero clutter!)
  const [status, setStatus] = useState<'playing' | 'won'>('playing');
  const [wrongCount, setWrongCount] = useState(0);
  const [eliminated, setEliminated] = useState<number[]>([]);
  const [showStrategy, setShowStrategy] = useState(false);
  const [twinDone, setTwinDone] = useState(false);
  const [praise, setPraise] = useState(PRAISE_PHRASES[0]);

  // Celebrations, surprises, and compact parent/map drawer
  const [confettiTick, setConfettiTick] = useState(0);
  const [surpriseOpen, setSurpriseOpen] = useState(false);
  const [bubblesActive, setBubblesActive] = useState(false);
  const [rocketActive, setRocketActive] = useState(false);
  const [mapDrawerOpen, setMapDrawerOpen] = useState(false);
  const [unlockedToast, setUnlockedToast] = useState<string | null>(null);

  useEffect(() => {
    setSoundEnabled(progress.soundOn);
    setVoiceEnabled(progress.voiceOn);
    saveProgress(progress);
  }, [progress]);

  // Speak stage prompt cleanly ONLY when actively viewing the stage (never behind Gift Box or Map modal!)
  useEffect(() => {
    if (!started || surpriseOpen || mapDrawerOpen) return;
    if (stage.voiceQuestionKey) {
      playVoice(stage.voiceQuestionKey);
    }
    return () => stopVoice();
  }, [started, surpriseOpen, mapDrawerOpen, stage.id, stage.voiceQuestionKey]);

  const showToast = (msg: string) => {
    setUnlockedToast(msg);
    setTimeout(() => setUnlockedToast(null), 3800);
  };

  const loadStage = (nextIndex: number) => {
    stopVoice();
    const safeIdx = Math.max(0, nextIndex);
    const nextStage = getStageAt(safeIdx);
    setStage(nextStage);
    setJumpInput(String(safeIdx + 1));
    setStatus('playing');
    setWrongCount(0);
    setEliminated([]);
    setShowStrategy(false);
    setTwinDone(false);
    setPraise(PRAISE_PHRASES[safeIdx % PRAISE_PHRASES.length]);
    if (typeof window !== 'undefined') {
      try {
        window.history.replaceState(null, '', `#stage=${safeIdx + 1}`);
      } catch {
        // ignore history errors in sandboxed iframes
      }
    }
    setProgress((p) => ({
      ...p,
      stageIndex: safeIdx,
      highestStage: Math.max(p.highestStage || 0, safeIdx),
    }));
  };

  const grantRewards = (draft: PlayerProgress): PlayerProgress => {
    const stickers = new Set(draft.stickers);
    let newlyUnlocked: string | null = null;
    const unlock = (id: string) => {
      if (!stickers.has(id)) {
        stickers.add(id);
        newlyUnlocked = id;
      }
    };

    if (draft.stars >= 4) unlock('st-apple');
    if (draft.stars >= 8) unlock('st-butterfly');
    if (draft.stars >= 12) unlock('st-cloud');
    if (draft.stars >= 16) unlock('st-kitten');
    if (draft.stars >= 22) unlock('st-tiger');
    if (draft.stars >= 28) unlock('st-rocket');
    if (draft.stars >= 34) unlock('st-ufo');
    if (draft.stars >= 40) unlock('st-octopus');
    if (draft.stars >= 48) unlock('st-crown');
    if (draft.divSolvedCount >= 4) unlock('st-div-hero');

    if (newlyUnlocked) {
      const found = STICKERS.find((s) => s.id === newlyUnlocked);
      if (found) {
        showToast(`${found.emoji} מַדְבֵּקָה חֲדָשָׁה: ${found.name}!`);
        playStickerUnlock();
      }
    }

    return { ...draft, stickers: Array.from(stickers) };
  };

  const handleWinStage = () => {
    setStatus('won');
    setConfettiTick((t) => t + 1);
    playCorrect();
    if (stage.voiceWinKey) playVoice(stage.voiceWinKey);

    const firstTry = wrongCount === 0;
    const factKey = stage.op === 'mul' ? `${stage.a}x${stage.b}` : stage.op === 'div' ? `${stage.answer}x${stage.b}` : '';

    setProgress((prev) => {
      const nextStars = prev.stars + (stage.mode === 'teach-lulu' ? 2 : 1);
      const next: PlayerProgress = {
        ...prev,
        stageIndex: stage.index + 1,
        highestStage: Math.max(prev.highestStage || 0, stage.index + 1),
        stars: nextStars,
        mulSolvedCount: prev.mulSolvedCount + (stage.op === 'mul' ? 1 : 0),
        divSolvedCount: prev.divSolvedCount + (stage.op === 'div' ? 1 : 0),
        firstTryCount: prev.firstTryCount + (firstTry ? 1 : 0),
        assistedCount: prev.assistedCount + (firstTry ? 0 : 1),
        teachLuluSolved:
          stage.mode === 'teach-lulu' && !prev.teachLuluSolved.includes(stage.id)
            ? [...prev.teachLuluSolved, stage.id]
            : prev.teachLuluSolved,
        masteredFacts:
          factKey && !prev.masteredFacts.includes(factKey)
            ? [...prev.masteredFacts, factKey]
            : prev.masteredFacts,
      };
      return grantRewards(next);
    });
  };

  const handleNumberChoice = (val: number) => {
    if (status === 'won' || eliminated.includes(val)) return;
    if (val === stage.answer) {
      handleWinStage();
    } else {
      const nextWrong = wrongCount + 1;
      setWrongCount(nextWrong);
      setShowStrategy(true);
      playWrong();
      if (nextWrong === 1 && stage.voiceHintKey) {
        playVoice(stage.voiceHintKey);
      }
      setEliminated((prev) => {
        const set = new Set([...prev, val]);
        if (nextWrong >= 2) {
          const anotherWrong = stage.choices.find((c) => c !== stage.answer && !set.has(c));
          if (anotherWrong !== undefined) set.add(anotherWrong);
        }
        return Array.from(set);
      });
    }
  };

  const handleTeachPick = (isCorrect: boolean) => {
    if (status === 'won') return;
    if (isCorrect) {
      handleWinStage();
    } else {
      playTap();
      setShowStrategy(true);
    }
  };

  const handleNextStep = () => {
    playTap();
    const nextIdx = stage.index + 1;
    // Automatically pop a Surprise Gift Box every 6 completed stages right in the flow!
    if (nextIdx > 0 && nextIdx % 6 === 0) {
      setSurpriseOpen(true);
    }
    loadStage(nextIdx);
  };

  const handleClaimSurprise = (outcome: SurpriseOutcome) => {
    setConfettiTick((t) => t + 1);
    if (outcome.kind === 'bubbles') {
      setBubblesActive(true);
    } else if (outcome.kind === 'rocket') {
      setRocketActive(true);
      setTimeout(() => setRocketActive(false), 2600);
    }
    setProgress((prev) => ({
      ...prev,
      unlockedAccessories:
        outcome.kind === 'accessory' && !prev.unlockedAccessories.includes(outcome.accessory)
          ? [...prev.unlockedAccessories, outcome.accessory]
          : prev.unlockedAccessories,
      monsterAccessory: outcome.kind === 'accessory' ? outcome.accessory : prev.monsterAccessory,
      surprisesOpened: prev.surprisesOpened + 1,
    }));
  };

  const totalAttempts = progress.firstTryCount + progress.assistedCount;
  const firstTryPct = totalAttempts > 0 ? Math.round((progress.firstTryCount / totalAttempts) * 100) : 0;
  const cyclePct = Math.round((((stage.index % 6) + (status === 'won' ? 1 : 0)) / 6) * 100);

  return (
    <div className="app-shell" style={{ minHeight: '100dvh' }}>
      <ConfettiBurst trigger={confettiTick} />
      <MagicBubblesOverlay active={bubblesActive} onDone={() => setBubblesActive(false)} />
      <RocketFlybyOverlay active={rocketActive} />

      {/* ULTRA-MINIMAL TOP BAR (Zero clutter, zero tabs!) */}
      <header className="top-bar" style={{ padding: '8px 14px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0, flex: 1 }}>
          <span
            style={{
              background: stage.accentColor,
              color: '#FFFFFF',
              padding: '6px 14px',
              borderRadius: 999,
              fontWeight: 900,
              fontSize: '0.94rem',
              whiteSpace: 'nowrap',
              boxShadow: '0 3px 0 rgba(0,0,0,0.16)',
            }}
          >
            {stage.worldEmoji} שָׁלָב {stage.index + 1} · {stage.worldName}
          </span>

          {/* Smooth Progress Bar toward next Surprise Box! */}
          {started && (
            <div
              style={{
                flex: 1,
                maxWidth: 180,
                height: 12,
                borderRadius: 999,
                background: '#F0DEC6',
                overflow: 'hidden',
                display: 'flex',
                alignItems: 'center',
              }}
              title="התקדמות לתיבת ההפתעה הבאה!"
            >
              <div
                style={{
                  width: `${Math.max(12, cyclePct)}%`,
                  height: '100%',
                  borderRadius: 999,
                  background: 'linear-gradient(90deg, #FFB82E 0%, #EF4D56 100%)',
                  transition: 'width 0.35s ease',
                }}
              />
            </div>
          )}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div className="stat-chip" style={{ padding: '5px 12px' }}>
            <span>⭐</span>
            <span>{progress.stars}</span>
          </div>
          <button
            className={`icon-round-btn ${progress.soundOn && progress.voiceOn ? 'active' : ''}`}
            style={{ width: 42, height: 42 }}
            onClick={() => {
              const nextOn = !(progress.soundOn && progress.voiceOn);
              setSoundEnabled(nextOn);
              setVoiceEnabled(nextOn);
              if (nextOn) playTap();
              setProgress((p) => ({ ...p, soundOn: nextOn, voiceOn: nextOn }));
            }}
            aria-label="צליל וקול"
          >
            {progress.soundOn && progress.voiceOn ? '🔊' : '🔇'}
          </button>
          <button
            className="icon-round-btn"
            style={{ width: 42, height: 42 }}
            onClick={() => {
              playTap();
              setMapDrawerOpen(true);
            }}
            aria-label="מפה והורים"
            title="מפת עולמות ופינת הורים"
          >
            🗺️
          </button>
        </div>
      </header>

      {/* Subtle Sticker Toast */}
      {unlockedToast && (
        <div
          style={{
            position: 'fixed',
            top: 68,
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 100,
            background: 'linear-gradient(135deg, #FFD24C 0%, #FFB124 100%)',
            color: '#3A2300',
            padding: '10px 20px',
            borderRadius: 999,
            fontWeight: 900,
            fontSize: '1rem',
            boxShadow: '0 10px 24px rgba(0,0,0,0.2)',
            border: '3px solid #FFFFFF',
          }}
        >
          {unlockedToast}
        </div>
      )}

      {/* SINGLE CONTINUOUS PLAY STAGE (No Bottom Navigation Bar!) */}
      <main
        style={{
          flex: 1,
          width: '100%',
          maxWidth: 780,
          margin: '0 auto',
          padding: '14px 14px 26px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
        }}
      >
        {!started ? (
          /* CLEAN, MAGICAL ONE-BUTTON 3D LAUNCH SCREEN */
          <div
            className="panel-card"
            style={{
              textAlign: 'center',
              padding: '22px 20px 26px',
              background: 'linear-gradient(180deg, #FFFDF8 0%, #FFF2DC 100%)',
              borderColor: '#F5D4A4',
            }}
          >
            <Scene3DCanvas kind="lulu-hero" a={3} b={3} height={200} />

            <div style={{ display: 'flex', justifyContent: 'center', marginTop: -56, position: 'relative', zIndex: 2 }}>
              <LuluMonster
                palette={progress.monsterColor}
                accessory={progress.monsterAccessory}
                mood="cheer"
                size={134}
              />
            </div>

            <h1
              style={{
                margin: '4px 0 8px',
                fontFamily: 'var(--font-display)',
                fontSize: 'clamp(1.8rem, 4.5vw, 2.6rem)',
                fontWeight: 900,
                color: '#C93540',
              }}
            >
              מַמְלֶכֶת הַכֶּפֶל וְהַחִלּוּק
            </h1>
            <p style={{ margin: '0 auto 20px', maxWidth: 460, fontSize: '1.08rem', fontWeight: 700, color: '#545066', lineHeight: 1.5 }}>
              מַסָּע תְּלַת-מְמַדִּי קָסוּם עִם לוּלוּ — מִתְקַדְּמִים שָׁלָב אַחַר שָׁלָב, מְגַלִּים הַפְתָּעוֹת וְלוֹמְדִים כֶּפֶל וְחִלּוּק בְּכֵיף!
            </p>

            <button
              className="btn-tactile btn-coral"
              style={{ fontSize: '1.35rem', padding: '16px 42px', minHeight: 64 }}
              onClick={() => {
                playTap();
                setStarted(true);
              }}
            >
              {progress.stageIndex > 0 ? `▶️ הַמְשִׁיכִי מִשָּׁלָב ${progress.stageIndex + 1}!` : '▶️ בּוֹאִי נַתְחִיל!'}
            </button>
          </div>
        ) : (
          /* THE ONE SMOOTH, FOCUSED 3D STAGE CARD */
          <div
            className="panel-card"
            style={{
              padding: '16px 18px 20px',
              background: '#FFFDF9',
              borderColor: stage.accentColor,
              display: 'flex',
              flexDirection: 'column',
              gap: 14,
            }}
          >
            {/* Question Header + Equation */}
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 10 }}>
              <div style={{ flex: 1 }}>
                <h2
                  style={{
                    margin: '0 0 8px',
                    fontSize: 'clamp(1.15rem, 2.7vw, 1.48rem)',
                    lineHeight: 1.4,
                    fontWeight: 900,
                  }}
                >
                  {stage.questionText}
                </h2>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                  <span
                    className="flap-equation-ltr"
                    style={{
                      background: status === 'won' ? '#E4FAEE' : '#FFF1CC',
                      color: status === 'won' ? '#177A48' : '#3E2600',
                      border: `3px solid ${status === 'won' ? '#2BB673' : '#FFB82E'}`,
                      borderRadius: 16,
                      padding: '4px 18px',
                      fontSize: stage.mode === 'teach-lulu' ? '1.15rem' : '1.7rem',
                    }}
                  >
                    {status === 'won' && stage.mode === 'question'
                      ? stage.equationDisplay.replace('?', String(stage.answer))
                      : stage.equationDisplay}
                  </span>
                </div>
              </div>

              {stage.voiceQuestionKey && (
                <button
                  className="icon-round-btn"
                  onClick={() => playVoice(stage.voiceQuestionKey!)}
                  aria-label="הקראת השאלה שוב"
                  title="הקראת השאלה שוב"
                  style={{ flexShrink: 0 }}
                >
                  🗣️
                </button>
              )}
            </div>

            {/* INTERACTIVE 3D WEBGL SCENE (Touch-rotatable!) */}
            <Scene3DCanvas
              kind={stage.scene3d}
              op={stage.op}
              a={stage.a}
              b={stage.b}
              celebrate={status === 'won'}
              frogHiddenIndex={stage.frogHiddenIndex}
              splitAnchorA={stage.splitAnchorA}
              height={215}
            />

            {/* AUTOMATIC IN-FLOW REAL-WORLD CONTEXT CAPTION (Zero button to click!) */}
            <div
              style={{
                background: 'linear-gradient(135deg, #F0F9FF 0%, #FFF7E6 100%)',
                border: '2px solid #D3E9FA',
                borderRadius: 16,
                padding: '8px 14px',
                fontSize: '0.94rem',
                fontWeight: 800,
                color: '#1D4466',
                textAlign: 'center',
              }}
            >
              {stage.contextCaption}
            </div>

            {/* AUTOMATIC STRATEGY TIP (Slides in ONLY if she misses — zero manual hint button!) */}
            {showStrategy && status === 'playing' && (
              <div
                style={{
                  background: '#FFF3C4',
                  border: '2.5px solid #FFB82E',
                  borderRadius: 16,
                  padding: '10px 14px',
                  fontWeight: 900,
                  color: '#523400',
                  textAlign: 'center',
                  fontSize: '0.98rem',
                  animation: 'popIn 0.22s ease',
                }}
              >
                🪄 טֶכְנִיקָה מִלוּלוּ: {stage.strategyLine}
              </div>
            )}

            {/* PLAY AREA: ANSWERS OR CELEBRATION -> NEXT */}
            {status === 'won' ? (
              <div
                style={{
                  background: 'linear-gradient(135deg, #E8FBF1 0%, #FFF7D6 100%)',
                  border: '3px solid #2BB673',
                  borderRadius: 22,
                  padding: 14,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 12,
                  animation: 'popIn 0.25s ease',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, flex: 1, minWidth: 210 }}>
                    <LuluMonster
                      palette={progress.monsterColor}
                      accessory={progress.monsterAccessory}
                      mood="cheer"
                      size={78}
                    />
                    <div>
                      <div style={{ fontSize: '1.2rem', fontWeight: 900, color: '#167A47' }}>{praise}</div>
                      <div style={{ fontSize: '0.96rem', fontWeight: 700, marginTop: 2 }}>{stage.celebrationText}</div>
                    </div>
                  </div>
                  <button
                    className="btn-tactile btn-mint"
                    style={{ fontSize: '1.15rem', padding: '12px 28px' }}
                    onClick={handleNextStep}
                  >
                    לַשָּׁלָב הַבָּא ➜
                  </button>
                </div>

                {/* Gentle 1-Tap Fact-Family Twin Bonus (Optional +1 star right in celebration!) */}
                {stage.twinQuestion && stage.twinChoices && stage.twinAnswer !== undefined && (
                  <div
                    style={{
                      background: '#FFFFFF',
                      borderRadius: 16,
                      padding: '8px 12px',
                      border: '2px solid #CDEFD9',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      flexWrap: 'wrap',
                      gap: 8,
                    }}
                  >
                    {twinDone ? (
                      <span style={{ fontWeight: 900, color: '#157A47', fontSize: '0.94rem' }}>
                        🔗✨ אַלּוּפָה! <span className="flap-equation-ltr">{stage.twinQuestion.replace('?', String(stage.twinAnswer))}</span> (+1 ⭐)
                      </span>
                    ) : (
                      <>
                        <span style={{ fontWeight: 900, fontSize: '0.92rem', color: '#244A34' }}>
                          🔗 בּוֹנוּס מָהִיר (+1 ⭐):{' '}
                          <span className="flap-equation-ltr" style={{ color: '#1C75BC', whiteSpace: 'nowrap', display: 'inline-block' }}>
                            {stage.twinQuestion}
                          </span>
                        </span>
                        <div style={{ display: 'flex', gap: 8 }}>
                          {stage.twinChoices.map((opt) => (
                            <button
                              key={opt}
                              onClick={() => {
                                if (opt === stage.twinAnswer) {
                                  setTwinDone(true);
                                  playCorrect();
                                  setProgress((p) => ({
                                    ...p,
                                    stars: p.stars + 1,
                                    twinChecksPassed: p.twinChecksPassed + 1,
                                  }));
                                } else {
                                  playTap();
                                }
                              }}
                              style={{
                                minWidth: 46,
                                height: 42,
                                borderRadius: 12,
                                background: '#FFF4D2',
                                border: '2.5px solid #FFB82E',
                                fontWeight: 900,
                                fontSize: '1.1rem',
                              }}
                            >
                              {opt}
                            </button>
                          ))}
                        </div>
                      </>
                    )}
                  </div>
                )}
              </div>
            ) : stage.mode === 'teach-lulu' && stage.teachOptions ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {stage.teachOptions.map((opt, i) => (
                  <button
                    key={i}
                    onClick={() => handleTeachPick(opt.isCorrect)}
                    className="answer-btn"
                    style={{
                      fontSize: '1.08rem',
                      minHeight: 62,
                      padding: '10px 18px',
                      textAlign: 'right',
                    }}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            ) : (
              <div className="answer-choices-grid" style={{ marginTop: 2 }}>
                {stage.choices.map((val) => {
                  const isElim = eliminated.includes(val);
                  return (
                    <button
                      key={`${stage.id}-${val}`}
                      disabled={isElim}
                      className="answer-btn"
                      style={{
                        opacity: isElim ? 0.2 : 1,
                        transform: isElim ? 'scale(0.92)' : undefined,
                        pointerEvents: isElim ? 'none' : undefined,
                      }}
                      onClick={() => handleNumberChoice(val)}
                    >
                      {val}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </main>

      {/* COMPACT COLLAPSED MAP / STICKERS / PARENTS DRAWER (Zero visual clutter during play!) */}
      {mapDrawerOpen && (
        <div className="modal-backdrop" onClick={() => setMapDrawerOpen(false)}>
          <div className="modal-card" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <h2 style={{ margin: 0, fontSize: '1.35rem', fontWeight: 900 }}>🗺️ מַפַּת הַמַּסָּע וּפִנַּת הוֹרִים</h2>
              <button className="icon-round-btn" onClick={() => setMapDrawerOpen(false)} aria-label="סגירה">
                ✕
              </button>
            </div>

            {/* Auto-Save Status + Exact Stage Number Jumper */}
            <div
              style={{
                background: '#E9FBF1',
                border: '2px solid #96DCA8',
                borderRadius: 16,
                padding: '10px 12px',
                marginBottom: 14,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 6, marginBottom: 8 }}>
                <span style={{ fontWeight: 900, fontSize: '0.9rem', color: '#146B3E' }}>
                  💾 ההתקדמות נשמרת אוטומטית באייפד ✅
                </span>
                <span style={{ fontWeight: 800, fontSize: '0.84rem', color: '#1D5E3B' }}>
                  שיא שלב שהגעת אליו: <strong>{Math.max(stage.index + 1, (progress.highestStage || 0) + 1)}</strong>
                </span>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <button
                  className="btn-tactile btn-paper"
                  style={{ minHeight: 38, padding: '4px 12px', fontSize: '0.86rem' }}
                  disabled={stage.index <= 0}
                  onClick={() => {
                    playTap();
                    setStarted(true);
                    loadStage(Math.max(0, stage.index - 1));
                    setMapDrawerOpen(false);
                  }}
                >
                  ◀️ שלב קודם
                </button>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <label htmlFor="stage-jump-input" style={{ fontWeight: 800, fontSize: '0.88rem' }}>
                    שָׁלָב #:
                  </label>
                  <input
                    id="stage-jump-input"
                    type="number"
                    min={1}
                    max={999}
                    value={jumpInput}
                    onChange={(e) => setJumpInput(e.target.value)}
                    style={{
                      width: 68,
                      height: 38,
                      borderRadius: 12,
                      border: '2px solid #96DCA8',
                      textAlign: 'center',
                      fontWeight: 900,
                      fontSize: '1rem',
                      background: '#FFFFFF',
                    }}
                  />
                  <button
                    className="btn-tactile btn-mint"
                    style={{ minHeight: 38, padding: '4px 14px', fontSize: '0.88rem' }}
                    onClick={() => {
                      const num = Math.max(1, parseInt(jumpInput, 10) || 1);
                      playTap();
                      setStarted(true);
                      loadStage(num - 1);
                      setMapDrawerOpen(false);
                    }}
                  >
                    קִפְצִי ➜
                  </button>
                </div>
                <button
                  className="btn-tactile btn-paper"
                  style={{ minHeight: 38, padding: '4px 12px', fontSize: '0.86rem' }}
                  onClick={() => {
                    playTap();
                    setStarted(true);
                    loadStage(stage.index + 1);
                    setMapDrawerOpen(false);
                  }}
                >
                  שלב הבא ▶️
                </button>
              </div>
            </div>

            {/* Quick Chapter Jump */}
            <div style={{ marginBottom: 16 }}>
              <div style={{ fontWeight: 900, fontSize: '0.94rem', marginBottom: 8 }}>אוֹ קְפִיצָה יְשִׁירָה לְעוֹלָם:</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {CHAPTER_JUMPS.map((ch) => (
                  <button
                    key={ch.label}
                    onClick={() => {
                      playTap();
                      setStarted(true);
                      loadStage(ch.startIndex);
                      setMapDrawerOpen(false);
                    }}
                    style={{
                      padding: '8px 13px',
                      borderRadius: 999,
                      background: ch.color,
                      color: '#FFFFFF',
                      fontWeight: 900,
                      fontSize: '0.88rem',
                      boxShadow: '0 3px 0 rgba(0,0,0,0.16)',
                    }}
                  >
                    {ch.emoji} {ch.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Lulu Dress-Up & Stickers */}
            <div style={{ background: '#FFF7E8', borderRadius: 18, padding: 12, marginBottom: 14, border: '2px solid #F0D6B4' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                <LuluMonster palette={progress.monsterColor} accessory={progress.monsterAccessory} mood="cheer" size={76} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 900, fontSize: '0.94rem', marginBottom: 6 }}>
                    🎨 לוּלוּ וְהַמַּדְבֵּקוֹת ({progress.stickers.length}/{STICKERS.length})
                  </div>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 6 }}>
                    {COLOR_OPTIONS.map((c) => (
                      <button
                        key={c.id}
                        onClick={() => {
                          playTap();
                          setProgress((p) => ({ ...p, monsterColor: c.id }));
                        }}
                        style={{
                          width: 28,
                          height: 28,
                          borderRadius: '50%',
                          background: c.dot,
                          border: progress.monsterColor === c.id ? '3px solid #24212E' : '2px solid #FFFFFF',
                        }}
                        aria-label={c.id}
                      />
                    ))}
                    {ACCESSORIES_META.filter((a) => progress.unlockedAccessories.includes(a.id)).map((acc) => (
                      <button
                        key={acc.id}
                        onClick={() => {
                          playTap();
                          setProgress((p) => ({ ...p, monsterAccessory: acc.id }));
                        }}
                        style={{
                          padding: '2px 9px',
                          borderRadius: 999,
                          background: progress.monsterAccessory === acc.id ? '#EF4D56' : '#FFFFFF',
                          color: progress.monsterAccessory === acc.id ? '#FFFFFF' : '#24212E',
                          fontWeight: 900,
                          fontSize: '0.84rem',
                        }}
                      >
                        {acc.emoji}
                      </button>
                    ))}
                  </div>
                  <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', fontSize: '1.25rem' }}>
                    {STICKERS.map((s) => (
                      <span
                        key={s.id}
                        style={{ opacity: progress.stickers.includes(s.id) ? 1 : 0.22 }}
                        title={s.name}
                      >
                        {s.emoji}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Quiet Parent Understanding Summary */}
            <div style={{ background: '#F0F8FF', borderRadius: 18, padding: 12, border: '2px solid #CBE4FA', marginBottom: 12 }}>
              <div style={{ fontWeight: 900, fontSize: '0.94rem', color: '#14588F', marginBottom: 8 }}>
                👨‍👩‍👧 דּוֹחַ הֲבָנָה (לַהוֹרִים)
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, textAlign: 'center' }}>
                <div style={{ background: '#FFFFFF', borderRadius: 12, padding: 8 }}>
                  <div style={{ fontSize: '0.75rem', fontWeight: 800, color: '#545066' }}>בניסיון ראשון</div>
                  <div style={{ fontSize: '1.15rem', fontWeight: 900, color: '#167A47' }}>{firstTryPct}%</div>
                </div>
                <div style={{ background: '#FFFFFF', borderRadius: 12, padding: 8 }}>
                  <div style={{ fontSize: '0.75rem', fontWeight: 800, color: '#545066' }}>תיקנה את לולו</div>
                  <div style={{ fontSize: '1.15rem', fontWeight: 900, color: '#B36200' }}>{progress.teachLuluSolved.length}</div>
                </div>
                <div style={{ background: '#FFFFFF', borderRadius: 12, padding: 8 }}>
                  <div style={{ fontSize: '0.75rem', fontWeight: 800, color: '#545066' }}>קשר כפל↔חילוק</div>
                  <div style={{ fontSize: '1.15rem', fontWeight: 900, color: '#1C75BC' }}>{progress.twinChecksPassed}</div>
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <button
                className="btn-tactile btn-sun"
                style={{ minHeight: 40, padding: '6px 14px', fontSize: '0.88rem' }}
                onClick={() => {
                  setMapDrawerOpen(false);
                  setSurpriseOpen(true);
                }}
              >
                🎁 פִּתְחִי תֵּיבַת הַפְתָּעָה
              </button>
              <button
                className="btn-tactile btn-paper"
                style={{ minHeight: 38, padding: '4px 12px', fontSize: '0.82rem', color: '#C42B37' }}
                onClick={() => {
                  if (window.confirm('להתחיל את המסע מהתחלה?')) {
                    setProgress(DEFAULT_PROGRESS);
                    loadStage(0);
                    setMapDrawerOpen(false);
                  }
                }}
              >
                🔄 הַתְחִילִי מֵחָדָשׁ
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Automatic Surprise Box Modal */}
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
