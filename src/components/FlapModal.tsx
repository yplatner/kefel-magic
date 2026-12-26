import React, { useEffect, useState } from 'react';
import { PRAISE_PHRASES } from '../data/gameData';
import type { FlapRiddle } from '../data/gameData';
import { LuluMonster } from './StoryArt';
import type { MonsterAccessory, MonsterPalette } from '../utils/storage';
import { playCorrect, playCountPip, playTap, playVoice, playWrong, stopVoice } from '../utils/sound';
import { getThemedAnswerBtnStyle, VisualRiddleScene } from './VisualRiddleScenes';
import { RiddleStrategyCoach } from './StrategyCoach';
import { getConceptForRiddle } from './ConceptCard';

interface FlapModalProps {
  riddle: FlapRiddle;
  themeClass: string;
  worldDifficultyTier: number; // 1 for intro/2/3, 2+ for 4/5/6/78/910 (automatically reduces 1-by-1 counting!)
  alreadySolved: boolean;
  monsterColor: MonsterPalette;
  monsterAccessory: MonsterAccessory;
  onSolved: (riddle: FlapRiddle, firstTry: boolean) => void;
  onTwinBonus?: () => void;
  onClose: () => void;
}

export const FlapModal: React.FC<FlapModalProps> = ({
  riddle,
  themeClass,
  worldDifficultyTier,
  alreadySolved,
  monsterColor,
  monsterAccessory,
  onSolved,
  onTwinBonus,
  onClose,
}) => {
  const [selectedChoice, setSelectedChoice] = useState<number | null>(null);
  const [status, setStatus] = useState<'idle' | 'wrong' | 'correct'>(alreadySolved ? 'correct' : 'idle');
  const [wrongAttempts, setWrongAttempts] = useState(0);
  const [eliminatedChoices, setEliminatedChoices] = useState<number[]>([]);
  // Strategy coach automatically opens in flow on mistake OR for higher worlds!
  const [showStrategyInFlow, setShowStrategyInFlow] = useState(false);
  const [countedGroups, setCountedGroups] = useState<number[]>([]);
  const [dealtCount, setDealtCount] = useState<number>(alreadySolved && riddle.op === 'div' ? riddle.a : 0);
  const [praise] = useState(() => PRAISE_PHRASES[Math.floor(Math.random() * PRAISE_PHRASES.length)]);

  // Gentle woven Fact-Family Twin Bonus Check right in celebration!
  const [twinSolved, setTwinSolved] = useState(false);
  const [twinNudge, setTwinNudge] = useState(false);

  const concept = getConceptForRiddle(riddle.id);

  useEffect(() => {
    playVoice(`q-${riddle.id}`);
    return () => stopVoice();
  }, [riddle.id]);

  const handleGroupTap = (idx: number) => {
    if (!countedGroups.includes(idx)) {
      const next = [...countedGroups, idx];
      setCountedGroups(next);
      playCountPip(next.length - 1);
    } else {
      playTap();
    }
  };

  const handleDealStep = () => {
    if (riddle.op !== 'div') return;
    if (dealtCount >= riddle.a) {
      setDealtCount(0);
      playTap();
      return;
    }
    const next = Math.min(riddle.a, dealtCount + riddle.b);
    setDealtCount(next);
    playCountPip(Math.floor(next / riddle.b) - 1);
  };

  const handleChoice = (val: number) => {
    if (status === 'correct' || eliminatedChoices.includes(val)) return;
    setSelectedChoice(val);
    if (val === riddle.answer) {
      setStatus('correct');
      playCorrect();
      playVoice(`c-${riddle.id}`);
      onSolved(riddle, wrongAttempts === 0);
    } else {
      const nextWrong = wrongAttempts + 1;
      setWrongAttempts(nextWrong);
      setStatus('wrong');
      // Automatically weave the Strategy Coach right into the flow on mistake — zero extra button needed!
      setShowStrategyInFlow(true);
      playVoice(`h-${riddle.id}`);
      // Gentle zero-frustration scaffolding: fade out tapped wrong choice (+ 50/50 on 2nd miss!)
      setEliminatedChoices((prev) => {
        const set = new Set([...prev, val]);
        if (nextWrong >= 2) {
          const otherWrong = riddle.choices.find((c) => c !== riddle.answer && !set.has(c));
          if (otherWrong !== undefined) set.add(otherWrong);
        }
        return Array.from(set);
      });
      playWrong();
      setTimeout(() => setStatus('idle'), 500);
    }
  };

  const eqText =
    riddle.op === 'mul'
      ? `${riddle.a} × ${riddle.b} = ${status === 'correct' ? riddle.answer : '?'}`
      : `${riddle.a} ÷ ${riddle.b} = ${status === 'correct' ? riddle.answer : '?'}`;

  const twinQuestion =
    riddle.op === 'mul'
      ? `${riddle.answer} ÷ ${riddle.a} = ?`
      : `${riddle.answer} × ${riddle.b} = ?`;
  const twinAnswer = riddle.op === 'mul' ? riddle.b : riddle.a;
  const twinOptions = Array.from(
    new Set([
      twinAnswer,
      riddle.op === 'mul' ? riddle.a : riddle.b,
      twinAnswer + (riddle.op === 'mul' ? 2 : riddle.b),
    ])
  )
    .slice(0, 3)
    .sort((x, y) => x - y);

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
        {/* Top bar */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
          <span className={`flap-tag ${riddle.op}`}>
            {riddle.op === 'mul' ? '✖️ חִידַת כֶּפֶל' : '➗ חִידַת חִלּוּק'}
          </span>
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              className="btn-tactile btn-paper"
              style={{ minHeight: 40, padding: '5px 12px', fontSize: '0.88rem' }}
              onClick={() => playVoice(`q-${riddle.id}`)}
            >
              🔊 הַקְרִיאִי שׁוּב
            </button>
            <button
              className="icon-round-btn"
              onClick={() => {
                playTap();
                onClose();
              }}
              aria-label="סגירה"
            >
              ✕
            </button>
          </div>
        </div>

        {/* AUTOMATICALLY WOVEN Visual Real-World Context Banner (No extra click required!) */}
        <div
          style={{
            marginTop: 10,
            background: 'linear-gradient(135deg, #F0F9FF 0%, #FFF8EE 100%)',
            border: '2px solid #BEE3F8',
            borderRadius: 18,
            padding: '10px 12px',
            display: 'grid',
            gridTemplateColumns: 'minmax(120px, 165px) 1fr',
            gap: 12,
            alignItems: 'center',
          }}
        >
          <div>{concept.diagram}</div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontWeight: 900, fontSize: '0.92rem', color: '#14588F', marginBottom: 3 }}>
              {concept.title}
            </div>
            <div style={{ fontSize: '0.84rem', fontWeight: 700, color: '#334E68', lineHeight: 1.4 }}>
              {concept.body}
            </div>
          </div>
        </div>

        {/* Question + Equation */}
        <div style={{ marginTop: 12, textAlign: 'center' }}>
          <h2 style={{ margin: '0 0 8px', fontSize: 'clamp(1.12rem, 2.5vw, 1.42rem)', lineHeight: 1.4, fontWeight: 900 }}>
            {riddle.question}
          </h2>
          <div
            className="flap-equation-ltr"
            style={{
              display: 'inline-block',
              background: status === 'correct' ? '#E4FAEE' : '#FFF1CC',
              color: status === 'correct' ? '#19834E' : '#3A2600',
              border: `3px solid ${status === 'correct' ? '#2BB673' : '#FFB82E'}`,
              borderRadius: 18,
              padding: '4px 20px',
              fontSize: '1.75rem',
            }}
          >
            {eqText}
          </div>
        </div>

        {/* Progressive Visual Stage: Higher worlds show closed mystery pods/strategy so she doesn't count 1-by-1! */}
        {showStrategyInFlow ? (
          <div style={{ margin: '12px 0' }}>
            <RiddleStrategyCoach riddle={riddle} />
          </div>
        ) : worldDifficultyTier >= 2 && riddle.op === 'mul' && riddle.a * riddle.b >= 20 ? (
          /* Higher world: Closed Labeled Pods (stops 1-by-1 counting automatically!) */
          <div
            style={{
              margin: '12px 0',
              padding: 14,
              borderRadius: 22,
              background: themeClass === 'theme-space' || themeClass === 'theme-station' ? '#172042' : '#FFF6E8',
              color: themeClass === 'theme-space' || themeClass === 'theme-station' ? '#FFFFFF' : '#24212E',
              border: '3px solid #FFB82E',
              textAlign: 'center',
            }}
          >
            <div style={{ fontSize: '0.9rem', fontWeight: 900, marginBottom: 10 }}>
              🚀 תָּאִים סְגוּרִים! לַחֲצִי עַל כָּל {riddle.groupEmoji} לְדַלֵּג בִּקְפִיצוֹת שֶׁל +{riddle.b}:
            </div>
            <div className="groups-grid">
              {Array.from({ length: riddle.a }).map((_, gIdx) => {
                const isCounted = countedGroups.includes(gIdx);
                const order = countedGroups.indexOf(gIdx);
                return (
                  <button
                    key={gIdx}
                    onClick={() => handleGroupTap(gIdx)}
                    style={{
                      width: 78,
                      height: 74,
                      borderRadius: 18,
                      background: isCounted ? '#FFE484' : '#FFFFFF',
                      border: `3px solid ${isCounted ? '#EF4D56' : '#8DB8E2'}`,
                      color: '#24212E',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 900,
                      transform: isCounted ? 'scale(1.06)' : 'none',
                      transition: 'transform 0.16s ease',
                    }}
                  >
                    <span style={{ fontSize: '1.45rem', lineHeight: 1 }}>{riddle.groupEmoji}</span>
                    <span className="flap-equation-ltr" style={{ fontSize: '0.96rem', color: isCounted ? '#C42B37' : '#1C75BC' }}>
                      {isCounted ? `${(order + 1) * riddle.b}` : `×${riddle.b}`}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <VisualRiddleScene
            riddle={riddle}
            themeClass={themeClass}
            countedGroups={countedGroups}
            dealtCount={dealtCount}
            onGroupTap={handleGroupTap}
            onDealStep={handleDealStep}
          />
        )}

        {/* Answer Choices or Celebration + Woven Fact-Family Twin Bonus */}
        {status === 'correct' ? (
          <div
            style={{
              background: 'linear-gradient(135deg, #E8FBF1 0%, #FFF7D6 100%)',
              border: '3px solid #2BB673',
              borderRadius: 22,
              padding: 15,
              display: 'flex',
              flexDirection: 'column',
              gap: 10,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, flex: 1, minWidth: 220 }}>
                <LuluMonster palette={monsterColor} accessory={monsterAccessory} mood="cheer" size={80} />
                <div>
                  <div style={{ fontSize: '1.2rem', fontWeight: 900, color: '#177A48' }}>{praise}</div>
                  <div style={{ fontSize: '0.96rem', fontWeight: 700, marginTop: 3 }}>{riddle.celebrationText}</div>
                </div>
              </div>
              <button className="btn-tactile btn-mint" onClick={onClose}>
                הַמְשִׁיכִי ⭐
              </button>
            </div>

            {/* Woven Zero-Stress Inverse Understanding Check (Fact-Family Twin!) */}
            <div
              style={{
                background: '#FFFFFF',
                borderRadius: 16,
                padding: '10px 14px',
                border: '2px solid #CDEFD9',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: 10,
              }}
            >
              {twinSolved ? (
                <div style={{ fontWeight: 900, color: '#157A47', fontSize: '0.98rem' }}>
                  🔗✨ אַלּוּפַת הַקֶּשֶׁר! <span className="flap-equation-ltr">{twinQuestion.replace('?', String(twinAnswer))}</span> (+1 ⭐)
                </div>
              ) : (
                <>
                  <div style={{ fontWeight: 900, fontSize: '0.94rem', color: '#244A34' }}>
                    🔗 בּוֹנוּס מִלוּלוּ (+1 ⭐): אִם כָּכָה, כַּמָּה זֶה{' '}
                    <span className="flap-equation-ltr" style={{ color: '#1C75BC', whiteSpace: 'nowrap', display: 'inline-block' }}>
                      {twinQuestion}
                    </span>
                    {twinNudge && (
                      <div style={{ fontSize: '0.82rem', color: '#B36200', marginTop: 2 }}>
                        💡 תִּסְתַּכְּלִי עַל 3 הַמִּסְפָּרִים שֶׁל הַתַּרְגִּיל שֶׁפָּתַרְתְּ כָּרֶגַע!
                      </div>
                    )}
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    {twinOptions.map((opt) => (
                      <button
                        key={opt}
                        onClick={() => {
                          if (opt === twinAnswer) {
                            setTwinSolved(true);
                            setTwinNudge(false);
                            playCorrect();
                            onTwinBonus?.();
                          } else {
                            playTap();
                            setTwinNudge(true);
                          }
                        }}
                        style={{
                          minWidth: 48,
                          height: 44,
                          borderRadius: 14,
                          background: '#FFF4D2',
                          border: '2.5px solid #FFB82E',
                          fontWeight: 900,
                          fontSize: '1.15rem',
                          color: '#4A2F00',
                        }}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
        ) : (
          <div className="answer-choices-grid">
            {riddle.choices.map((choice, idx) => {
              const isWrong = status === 'wrong' && selectedChoice === choice;
              const isEliminated = eliminatedChoices.includes(choice);
              return (
                <button
                  key={choice}
                  disabled={isEliminated}
                  className={`answer-btn ${isWrong ? 'wrong' : ''}`}
                  style={{
                    ...getThemedAnswerBtnStyle(themeClass, idx, isWrong),
                    opacity: isEliminated ? 0.22 : 1,
                    transform: isEliminated ? 'scale(0.92)' : undefined,
                    pointerEvents: isEliminated ? 'none' : undefined,
                  }}
                  onClick={() => handleChoice(choice)}
                >
                  {choice}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
