import React, { useState } from 'react';
import { generateProgressiveChallenge } from '../utils/challengeGenerator';
import type { GeneratedChallenge } from '../utils/challengeGenerator';
import { playCorrect, playCountPip, playStickerUnlock, playTap, playVoice, playWrong } from '../utils/sound';
import { LuluMonster } from './StoryArt';
import type { MonsterAccessory, MonsterPalette } from '../utils/storage';

const TIER_META = [
  { level: 1, name: 'רָמָה 1: רוֹאִים וְקוֹפְצִים 🌱', desc: 'קְבוּצוֹת בְּרוּרוֹת וּקְפִיצוֹת צְפַרְדֵּעַ', color: '#2BB673' },
  { level: 2, name: 'רָמָה 2: תָּאִים סְגוּרִים (בְּלִי לִסְפֹּר!) 🚀', desc: 'רוֹאִים תָּאִים עִם מִסְפָּרִים וְדִלּוּגִים חֲסֵרִים', color: '#248EE0' },
  { level: 3, name: 'רָמָה 3: חִידוֹת מַפְתֵּחַ וּפֵרוּק 🔑', desc: 'מִסְפָּר חָסֵר (? × 6 = 24) וּפֵרוּק חָכָם', color: '#E08E00' },
  { level: 4, name: 'רָמָה 4+: אַלּוּפַת הַגָּלַקְסְיָה 👑', desc: 'חִשּׁוּב בָּרֹאשׁ בִּמְהִירוּת עַד לוּחַ 12!', color: '#D93B6B' },
];

const ORB_COLORS = [
  'linear-gradient(180deg, #FF6E77 0%, #E63946 100%)',
  'linear-gradient(180deg, #4FD18B 0%, #24A964 100%)',
  'linear-gradient(180deg, #FFCA4B 0%, #F09D12 100%)',
  'linear-gradient(180deg, #5AA9FA 0%, #2478CC 100%)',
];

interface EndlessJourneyProps {
  initialTables?: number[];
  titleOverride?: string;
  monsterColor: MonsterPalette;
  monsterAccessory: MonsterAccessory;
  onSolveQuestion: (q: { op: 'mul' | 'div'; a: number; b: number; answer: number; firstTry: boolean; isTeachLulu?: boolean }) => void;
  onBack?: () => void;
}

export const EndlessJourney: React.FC<EndlessJourneyProps> = ({
  initialTables = [2, 3, 4, 5],
  titleOverride,
  monsterColor,
  monsterAccessory,
  onSolveQuestion,
  onBack,
}) => {
  const [selectedTables, setSelectedTables] = useState<number[]>(initialTables);
  const [opMode, setOpMode] = useState<'both' | 'mul' | 'div'>('both');
  const [level, setLevel] = useState<number>(1);
  const [roundIdx, setRoundIdx] = useState<number>(0);
  const [levelProgress, setLevelProgress] = useState<number>(0); // 4 wins = level up!
  const [streak, setStreak] = useState<number>(0);
  const [challenge, setChallenge] = useState<GeneratedChallenge>(() =>
    generateProgressiveChallenge(0, 1, initialTables, 'both')
  );
  const [wrongCount, setWrongCount] = useState<number>(0);
  const [eliminated, setEliminated] = useState<number[]>([]);
  const [showStrategyAuto, setShowStrategyAuto] = useState<boolean>(false);
  const [bannerMsg, setBannerMsg] = useState<string>('');
  const [luluGuideOpen, setLuluGuideOpen] = useState<boolean>(false);
  const [levelUpFlash, setLevelUpFlash] = useState<boolean>(false);

  const tierInfo = TIER_META[Math.min(level - 1, TIER_META.length - 1)];

  const advanceNext = (nextRound: number, nextLevel: number, tables = selectedTables, op = opMode) => {
    setRoundIdx(nextRound);
    setWrongCount(0);
    setEliminated([]);
    setShowStrategyAuto(false);
    setLuluGuideOpen(false);
    setChallenge(generateProgressiveChallenge(nextRound, nextLevel, tables, op));
  };

  const toggleTable = (t: number) => {
    playTap();
    setSelectedTables((prev) => {
      const next = prev.includes(t)
        ? prev.length > 1
          ? prev.filter((x) => x !== t)
          : prev
        : [...prev, t].sort((a, b) => a - b);
      advanceNext(roundIdx + 1, level, next, opMode);
      return next;
    });
  };

  const handleSuccess = (isTeachLulu = false) => {
    const nextStreak = streak + 1;
    setStreak(nextStreak);
    const nextProg = levelProgress + 1;
    let nextLevel = level;

    if (nextProg >= 4) {
      nextLevel = level + 1;
      setLevel(nextLevel);
      setLevelProgress(0);
      setLevelUpFlash(true);
      playStickerUnlock();
      setBannerMsg(`🚀 עָלִית לְרָמָה ${nextLevel}! עַכְשָׁו הָאֶתְגָּרִים עוֹד יוֹתֵר מַגְנִיבִים!`);
      setTimeout(() => setLevelUpFlash(false), 2400);
    } else {
      setLevelProgress(nextProg);
      playCorrect();
      setBannerMsg(
        nextStreak >= 3
          ? `🔥 רֶצֶף שֶׁל ${nextStreak}! אַלּוּפָה!`
          : '🌟 בּוּל! מַמְשִׁיכִים לַשָּׁלָב הַבָּא!'
      );
    }

    if (nextStreak % 3 === 0) {
      playVoice(`praise-${Math.floor(Math.random() * 6)}`);
    }

    onSolveQuestion({
      op: challenge.op,
      a: challenge.a,
      b: challenge.b,
      answer: challenge.answer,
      firstTry: wrongCount === 0,
      isTeachLulu,
    });

    setTimeout(() => {
      advanceNext(roundIdx + 1, nextLevel);
    }, 650);
  };

  const handleChoice = (val: number) => {
    if (eliminated.includes(val)) return;
    if (val === challenge.answer) {
      handleSuccess(false);
    } else {
      const nextW = wrongCount + 1;
      setWrongCount(nextW);
      setStreak(0);
      // Automatically reveal strategy in flow (she never has to remember to click a hint button!)
      setShowStrategyAuto(true);
      playWrong();
      setEliminated((prev) => {
        const s = new Set([...prev, val]);
        if (nextW >= 2) {
          const another = challenge.choices.find((c) => c !== challenge.answer && !s.has(c));
          if (another !== undefined) s.add(another);
        }
        return Array.from(s);
      });
      setBannerMsg(`💡 טִיק-טָק, הִנֵּה הַטֶּכְנִיקָה בַּשָּׁלָב הַזֶּה — נַסִּי שׁוּב!`);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {/* Top Level & Table Selector */}
      <div className="panel-card" style={{ padding: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            {onBack && (
              <button
                className="btn-tactile btn-paper"
                style={{ minHeight: 42, padding: '6px 14px', fontSize: '0.9rem' }}
                onClick={() => {
                  playTap();
                  onBack();
                }}
              >
                ➜ חֲזָרָה
              </button>
            )}
            <div>
              <h1 style={{ margin: '0 0 2px', fontSize: 'clamp(1.3rem, 2.8vw, 1.8rem)', fontWeight: 900 }}>
                {titleOverride || '🚀 מַסָּע הַשְּׁלָבִים הָאֵינְסוֹפִי'}
              </h1>
              <div style={{ fontSize: '0.9rem', fontWeight: 800, color: tierInfo.color }}>
                {tierInfo.name} — {tierInfo.desc}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <div className="op-pill-group">
              <button
                className={`op-pill ${opMode === 'both' ? 'active' : ''}`}
                style={{ padding: '6px 11px', fontSize: '0.86rem' }}
                onClick={() => {
                  playTap();
                  setOpMode('both');
                  advanceNext(roundIdx + 1, level, selectedTables, 'both');
                }}
              >
                × ו-÷
              </button>
              <button
                className={`op-pill ${opMode === 'mul' ? 'active' : ''}`}
                style={{ padding: '6px 11px', fontSize: '0.86rem' }}
                onClick={() => {
                  playTap();
                  setOpMode('mul');
                  advanceNext(roundIdx + 1, level, selectedTables, 'mul');
                }}
              >
                כֶּפֶל ×
              </button>
              <button
                className={`op-pill ${opMode === 'div' ? 'active' : ''}`}
                style={{ padding: '6px 11px', fontSize: '0.86rem' }}
                onClick={() => {
                  playTap();
                  setOpMode('div');
                  advanceNext(roundIdx + 1, level, selectedTables, 'div');
                }}
              >
                חִלּוּק ÷
              </button>
            </div>
          </div>
        </div>

        {/* Tables + Manual Level Jump */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginTop: 12 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
            <span style={{ fontWeight: 800, fontSize: '0.86rem' }}>לוּחוֹת:</span>
            {[2, 3, 4, 5, 6, 7, 8, 9, 10].map((t) => {
              const active = selectedTables.includes(t);
              return (
                <button
                  key={t}
                  onClick={() => toggleTable(t)}
                  style={{
                    minWidth: 38,
                    height: 38,
                    borderRadius: 12,
                    fontWeight: 900,
                    background: active ? '#EF4D56' : '#FFF4E4',
                    color: active ? '#FFFFFF' : '#4A3B28',
                    border: `2px solid ${active ? '#C93540' : '#EBD6B9'}`,
                  }}
                >
                  {t}
                </button>
              );
            })}
          </div>

          {/* Level Progress Bar + Quick Level Switcher */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontWeight: 900, fontSize: '0.86rem', color: '#5D4421' }}>
              רָמָה {level} ({levelProgress}/4 לְרָמָה הַבָּאָה)
            </span>
            <button
              className="btn-tactile btn-paper"
              style={{ minHeight: 34, padding: '4px 10px', fontSize: '0.8rem' }}
              onClick={() => {
                playTap();
                const nextLvl = level >= 4 ? 1 : level + 1;
                setLevel(nextLvl);
                setLevelProgress(0);
                advanceNext(roundIdx + 1, nextLvl);
              }}
              title="החלפת רמת קושי ידנית"
            >
              ⬆️ שַׁנִּי רָמָה
            </button>
          </div>
        </div>
      </div>

      {/* Main Dynamic Stage */}
      <div
        className="panel-card"
        style={{
          background:
            level >= 4
              ? 'linear-gradient(160deg, #171F42 0%, #26346B 100%)'
              : level === 3
                ? 'linear-gradient(160deg, #FFFDF5 0%, #FFF0CC 100%)'
                : level === 2
                  ? 'linear-gradient(160deg, #E8F6FF 0%, #D2EEFF 100%)'
                  : 'linear-gradient(160deg, #EBFBF1 0%, #FFF9E6 100%)',
          color: level >= 4 ? '#FFFFFF' : '#24212E',
          borderColor: levelUpFlash ? '#FFD147' : tierInfo.color,
          transition: 'background 0.4s ease',
        }}
      >
        {/* Streak + Level Badge */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
          <span
            style={{
              background: tierInfo.color,
              color: '#FFFFFF',
              padding: '5px 14px',
              borderRadius: 999,
              fontWeight: 900,
              fontSize: '0.88rem',
            }}
          >
            שָׁלָב #{roundIdx + 1} · רָמָה {level}
          </span>
          <div style={{ display: 'flex', gap: 8 }}>
            <span className="stat-chip" style={{ color: '#24212E' }}>🔥 רֶצֶף: {streak}</span>
          </div>
        </div>

        {/* Prompt */}
        <div style={{ textAlign: 'center', marginBottom: 14 }}>
          <h2 style={{ margin: '0 0 8px', fontSize: 'clamp(1.18rem, 2.8vw, 1.55rem)', fontWeight: 900 }}>
            {challenge.prompt}
          </h2>
          {challenge.kind !== 'teach-lulu-inline' && (
            <div
              className="flap-equation-ltr"
              style={{
                display: 'inline-block',
                background: '#FFFFFF',
                color: '#1F2A44',
                border: `4px solid ${tierInfo.color}`,
                borderRadius: 22,
                padding: '8px 26px',
                fontSize: 'clamp(1.8rem, 4.5vw, 2.5rem)',
                boxShadow: '0 6px 0 rgba(0,0,0,0.12)',
              }}
            >
              {challenge.equationDisplay}
            </div>
          )}
        </div>

        {/* PROGRESSIVE VISUAL SCAFFOLD (Fades as Level rises!) */}
        {challenge.kind === 'visual-groups' && (
          <div className="groups-grid" style={{ marginBottom: 16 }}>
            {Array.from({ length: challenge.op === 'mul' ? challenge.a : challenge.b }).map((_, idx) => (
              <div
                key={idx}
                style={{
                  background: '#FFFFFF',
                  border: '2.5px solid #96DCA8',
                  borderRadius: 16,
                  padding: '8px 10px',
                  minWidth: 74,
                  textAlign: 'center',
                  color: '#24212E',
                }}
              >
                <div style={{ fontSize: '0.78rem', fontWeight: 900, color: '#248A49' }}>{challenge.containerEmoji}</div>
                <div style={{ fontSize: '1.15rem', maxWidth: 96, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 2 }}>
                  {challenge.op === 'mul'
                    ? Array.from({ length: challenge.b }).map((__, i) => <span key={i}>{challenge.emoji}</span>)
                    : <span style={{ fontWeight: 900, fontSize: '1rem', color: '#1C75BC' }}>? {challenge.emoji}</span>}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* TIER 2: CLOSED MYSTERY PODS — Stops 1-by-1 counting! */}
        {challenge.kind === 'mystery-pods' && (
          <div style={{ marginBottom: 16, textAlign: 'center' }}>
            <div style={{ fontSize: '0.88rem', fontWeight: 800, marginBottom: 8, opacity: 0.9 }}>
              📦 תָּאִים סְגוּרִים — בְּלִי לִסְפֹּר נְקֻדּוֹת! חַשְּׁבִי בְּדִלּוּגִים אוֹ בְּטֶכְנִיקָה:
            </div>
            <div className="groups-grid">
              {Array.from({ length: challenge.op === 'mul' ? challenge.a : challenge.b }).map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => playCountPip(idx)}
                  style={{
                    width: 82,
                    height: 76,
                    borderRadius: 20,
                    background: 'linear-gradient(180deg, #FFFFFF 0%, #FFF2CC 100%)',
                    border: '3px solid #248EE0',
                    boxShadow: '0 5px 0 rgba(20, 88, 143, 0.25)',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#173A5E',
                    fontWeight: 900,
                  }}
                >
                  <span style={{ fontSize: '1.5rem', lineHeight: 1 }}>{challenge.containerEmoji}</span>
                  <span className="flap-equation-ltr" style={{ fontSize: '1.05rem', color: '#C42B37' }}>
                    {challenge.op === 'mul' ? `×${challenge.b}` : '?'}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* TIER 2-3: FROG MISSING LEAP — Less info on screen, must skip-count! */}
        {challenge.kind === 'frog-missing-leap' && challenge.frogStep && challenge.frogTotalSteps && (
          <div
            style={{
              background: 'rgba(255,255,255,0.92)',
              color: '#24212E',
              borderRadius: 20,
              padding: '14px 12px',
              marginBottom: 16,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexWrap: 'wrap',
              gap: 6,
              direction: 'ltr',
            }}
          >
            {Array.from({ length: challenge.frogTotalSteps + 1 }, (_, i) => {
              const val = i * challenge.frogStep!;
              const isTarget = i === challenge.frogHiddenIndex;
              // On higher levels hide even more intermediate stones so she truly skip-counts!
              const isBlank =
                isTarget ||
                (level >= 3 && i > 1 && i < challenge.frogHiddenIndex! && i % 2 === 0);
              return (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  <div
                    style={{
                      minWidth: 46,
                      height: 46,
                      borderRadius: '50%',
                      background: isTarget ? '#FFE066' : isBlank ? '#F2ECE1' : '#E6FAEE',
                      border: `3px solid ${isTarget ? '#EF4D56' : isBlank ? '#D5C6B0' : '#2BB673'}`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 900,
                      fontSize: '1.05rem',
                      transform: isTarget ? 'scale(1.18)' : 'scale(1)',
                    }}
                  >
                    {isTarget ? '🐸?' : isBlank ? '·' : val}
                  </div>
                  {i < challenge.frogTotalSteps! && (
                    <span style={{ fontSize: '0.8rem', fontWeight: 900, color: '#D47B00' }}>
                      +{challenge.frogStep}→
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* TIER 3-4: SMART SPLIT VISUAL BAR */}
        {challenge.kind === 'smart-split' && challenge.splitAnchorA && (
          <div
            style={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              gap: 10,
              flexWrap: 'wrap',
              marginBottom: 16,
              direction: 'ltr',
            }}
          >
            <div style={{ background: '#E7FAEF', color: '#146B3E', border: '3px solid #2BB673', borderRadius: 16, padding: '10px 16px', fontWeight: 900 }}>
              {challenge.splitAnchorA} × {challenge.b} = {challenge.splitAnchorVal}
            </div>
            <strong style={{ fontSize: '1.4rem' }}>+</strong>
            <div style={{ background: '#FFF2CC', color: '#7D4900', border: '3px solid #FFB82E', borderRadius: 16, padding: '10px 16px', fontWeight: 900 }}>
              {challenge.splitExtraA} × {challenge.b} = {challenge.splitExtraA! * challenge.b}
            </div>
          </div>
        )}

        {/* WOVEN EVERY 5TH ROUND: TEACH LULU INLINE! */}
        {challenge.kind === 'teach-lulu-inline' && challenge.luluOptions ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14, justifyContent: 'center', flexWrap: 'wrap' }}>
              <LuluMonster palette={monsterColor} accessory={monsterAccessory} mood="think" size={96} />
              <div
                style={{
                  background: '#FFFFFF',
                  color: '#24212E',
                  borderRadius: 20,
                  padding: '14px 16px',
                  border: '3px solid #FFB82E',
                  fontWeight: 900,
                  fontSize: '1.1rem',
                  maxWidth: 460,
                }}
              >
                "{challenge.luluStatement}"
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, maxWidth: 540, margin: '0 auto', width: '100%' }}>
              {challenge.luluOptions.map((opt, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    if (opt.isCorrect) {
                      setBannerMsg(challenge.luluSuccess || 'כל הכבוד!');
                      handleSuccess(true);
                    } else {
                      playTap();
                      setLuluGuideOpen(true);
                    }
                  }}
                  style={{
                    minHeight: 58,
                    padding: '12px 16px',
                    borderRadius: 18,
                    background: '#FFFFFF',
                    color: '#24212E',
                    border: '3px solid #EBDAC3',
                    boxShadow: '0 5px 0 #DFC9AC',
                    fontWeight: 900,
                    fontSize: '1.05rem',
                  }}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            {luluGuideOpen && (
              <div style={{ background: '#E8F7FF', color: '#114266', borderRadius: 16, padding: '10px 14px', fontWeight: 800, textAlign: 'center' }}>
                💡 בּוֹאִי נִבְדֹּק יַחַד: {challenge.luluGuide}
              </div>
            )}
          </div>
        ) : (
          /* Answer Choice Orbs */
          <div className="balloon-grid" style={{ marginTop: 6 }}>
            {challenge.choices.map((val, idx) => {
              const isElim = eliminated.includes(val);
              return (
                <button
                  key={`${challenge.id}-${val}`}
                  disabled={isElim}
                  className="balloon-btn"
                  style={{
                    background: ORB_COLORS[idx % ORB_COLORS.length],
                    animationDelay: `${idx * 0.35}s`,
                    opacity: isElim ? 0.2 : 1,
                    minHeight: 96,
                    fontSize: '1.95rem',
                  }}
                  onClick={() => handleChoice(val)}
                >
                  {val}
                </button>
              );
            })}
          </div>
        )}

        {/* Automatic In-Flow Strategy Helper (ONLY appears automatically when needed!) */}
        {showStrategyAuto && (
          <div
            style={{
              marginTop: 18,
              background: '#FFF4CC',
              color: '#4F3000',
              border: '3px solid #FFB82E',
              borderRadius: 18,
              padding: '10px 16px',
              fontWeight: 900,
              textAlign: 'center',
              fontSize: '1rem',
            }}
          >
            🪄 טֶכְנִיקָה מְהִירָה: {challenge.strategyHint}
          </div>
        )}

        {bannerMsg && (
          <div
            style={{
              marginTop: 14,
              textAlign: 'center',
              fontWeight: 900,
              fontSize: '1.05rem',
              color: level >= 4 ? '#FFE066' : '#177A48',
            }}
          >
            {bannerMsg}
          </div>
        )}
      </div>
    </div>
  );
};
