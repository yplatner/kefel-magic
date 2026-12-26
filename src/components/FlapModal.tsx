import React, { useEffect, useState } from 'react';
import { PRAISE_PHRASES } from '../data/gameData';
import type { FlapRiddle } from '../data/gameData';
import { LuluMonster } from './StoryArt';
import type { MonsterAccessory, MonsterPalette } from '../utils/storage';
import { playCorrect, playCountPip, playTap, playVoice, playWrong, stopVoice } from '../utils/sound';

interface FlapModalProps {
  riddle: FlapRiddle;
  alreadySolved: boolean;
  monsterColor: MonsterPalette;
  monsterAccessory: MonsterAccessory;
  onSolved: (riddle: FlapRiddle) => void;
  onClose: () => void;
}

export const FlapModal: React.FC<FlapModalProps> = ({
  riddle,
  alreadySolved,
  monsterColor,
  monsterAccessory,
  onSolved,
  onClose,
}) => {
  const [selectedChoice, setSelectedChoice] = useState<number | null>(null);
  const [status, setStatus] = useState<'idle' | 'wrong' | 'correct'>(alreadySolved ? 'correct' : 'idle');
  const [showHint, setShowHint] = useState(false);
  const [countedGroups, setCountedGroups] = useState<number[]>([]);
  const [dealtCount, setDealtCount] = useState<number>(alreadySolved && riddle.op === 'div' ? riddle.a : 0);
  const [praise] = useState(() => PRAISE_PHRASES[Math.floor(Math.random() * PRAISE_PHRASES.length)]);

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
    // Deal one round (1 item to each group) for intuitive fair sharing!
    const next = Math.min(riddle.a, dealtCount + riddle.b);
    setDealtCount(next);
    playCountPip(Math.floor(next / riddle.b) - 1);
  };

  const handleChoice = (val: number) => {
    if (status === 'correct') return;
    setSelectedChoice(val);
    if (val === riddle.answer) {
      setStatus('correct');
      playCorrect();
      playVoice(`c-${riddle.id}`);
      onSolved(riddle);
    } else {
      setStatus('wrong');
      setShowHint(true);
      playWrong();
      setTimeout(() => setStatus('idle'), 550);
    }
  };

  const eqText =
    riddle.op === 'mul'
      ? `${riddle.a} × ${riddle.b} = ${status === 'correct' ? riddle.answer : '?'}`
      : `${riddle.a} ÷ ${riddle.b} = ${status === 'correct' ? riddle.answer : '?'}`;

  const inverseFact =
    riddle.op === 'mul'
      ? `${riddle.answer} ÷ ${riddle.a} = ${riddle.b}`
      : `${riddle.answer} × ${riddle.b} = ${riddle.a}`;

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
              style={{ minHeight: 42, padding: '6px 14px', fontSize: '0.92rem' }}
              onClick={() => playVoice(`q-${riddle.id}`)}
            >
              🔊 הַקְרִיאִי לִי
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

        {/* Question + Equation */}
        <div style={{ marginTop: 12, textAlign: 'center' }}>
          <h2 style={{ margin: '0 0 8px', fontSize: 'clamp(1.2rem, 2.8vw, 1.55rem)', lineHeight: 1.4, fontWeight: 900 }}>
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
              padding: '6px 22px',
              fontSize: '1.85rem',
            }}
          >
            {eqText}
          </div>
        </div>

        {/* Interactive Visual Learning Stage */}
        <div className="visual-stage">
          {riddle.op === 'mul' ? (
            <>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: 8,
                  marginBottom: 10,
                  fontSize: '0.92rem',
                  fontWeight: 800,
                  color: '#6B4E2E',
                }}
              >
                <span>👆 לַחֲצִי עַל כָּל קְבוּצָה כְּדֵי לִסְפֹּר בִּקְפִיצוֹת שֶׁל {riddle.b}!</span>
                {countedGroups.length > 0 && (
                  <span
                    style={{
                      background: '#2BB673',
                      color: '#FFFFFF',
                      padding: '4px 12px',
                      borderRadius: 999,
                    }}
                  >
                    סָפַרְתְּ עַד עַכְשָׁו: {countedGroups.length * riddle.b}
                  </span>
                )}
              </div>
              <div className="groups-grid">
                {Array.from({ length: riddle.a }).map((_, gIdx) => {
                  const isCounted = countedGroups.includes(gIdx);
                  const order = countedGroups.indexOf(gIdx);
                  return (
                    <button
                      key={gIdx}
                      className={`group-box ${isCounted ? 'counted' : ''}`}
                      onClick={() => handleGroupTap(gIdx)}
                    >
                      <div style={{ fontSize: '0.82rem', fontWeight: 900, color: '#7A644B' }}>
                        {riddle.groupEmoji} {isCounted ? `#${(order + 1) * riddle.b}` : `קְבוּצָה ${gIdx + 1}`}
                      </div>
                      <div
                        style={{
                          display: 'flex',
                          flexWrap: 'wrap',
                          justifyContent: 'center',
                          gap: 3,
                          maxWidth: 112,
                          fontSize: riddle.b > 6 ? '1.1rem' : '1.35rem',
                          lineHeight: 1.15,
                        }}
                      >
                        {Array.from({ length: riddle.b }).map((__, i) => (
                          <span key={i}>{riddle.emoji}</span>
                        ))}
                      </div>
                    </button>
                  );
                })}
              </div>
            </>
          ) : (
            <>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: 8,
                  marginBottom: 10,
                }}
              >
                <span style={{ fontSize: '0.94rem', fontWeight: 800, color: '#6B4E2E' }}>
                  נִשְׁאֲרוּ לַחֲלֻקָּה: <strong>{riddle.a - dealtCount}</strong> {riddle.emoji}
                </span>
                <button
                  className="btn-tactile btn-sky"
                  style={{ minHeight: 40, padding: '6px 14px', fontSize: '0.92rem' }}
                  onClick={handleDealStep}
                >
                  {dealtCount < riddle.a ? `🪄 חַלְּקִי סִבּוּב (+1 לְכָל אֶחָד)` : '🔄 חַלְּקִי שׁוּב'}
                </button>
              </div>
              <div className="groups-grid">
                {Array.from({ length: riddle.b }).map((_, gIdx) => {
                  const perGroup = Math.floor(dealtCount / riddle.b);
                  return (
                    <div
                      key={gIdx}
                      className={`group-box ${dealtCount === riddle.a ? 'counted' : ''}`}
                      onClick={handleDealStep}
                    >
                      <div style={{ fontSize: '0.84rem', fontWeight: 900, color: '#7A644B' }}>
                        {riddle.groupEmoji} ({perGroup})
                      </div>
                      <div
                        style={{
                          display: 'flex',
                          flexWrap: 'wrap',
                          justifyContent: 'center',
                          gap: 3,
                          minHeight: 32,
                          maxWidth: 108,
                          fontSize: '1.22rem',
                        }}
                      >
                        {perGroup === 0 ? (
                          <span style={{ opacity: 0.35, fontSize: '0.85rem' }}>רֵיק</span>
                        ) : (
                          Array.from({ length: perGroup }).map((__, i) => <span key={i}>{riddle.emoji}</span>)
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>

        {/* Answer Choices or Celebration */}
        {status === 'correct' ? (
          <div
            style={{
              background: 'linear-gradient(135deg, #E8FBF1 0%, #FFF7D6 100%)',
              border: '3px solid #2BB673',
              borderRadius: 22,
              padding: 16,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 14,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, flex: 1, minWidth: 220 }}>
              <LuluMonster palette={monsterColor} accessory={monsterAccessory} mood="cheer" size={86} />
              <div>
                <div style={{ fontSize: '1.25rem', fontWeight: 900, color: '#177A48' }}>{praise}</div>
                <div style={{ fontSize: '1rem', fontWeight: 700, marginTop: 4 }}>{riddle.celebrationText}</div>
                <div
                  style={{
                    marginTop: 8,
                    display: 'inline-block',
                    background: '#FFFFFF',
                    padding: '4px 12px',
                    borderRadius: 12,
                    fontWeight: 800,
                    fontSize: '0.92rem',
                    border: '2px solid #CDEFD9',
                  }}
                >
                  🔗 מִשְׁפַּחַת הַתַּרְגִּילִים:{' '}
                  <span className="flap-equation-ltr" style={{ color: '#1C75BC', whiteSpace: 'nowrap', display: 'inline-block' }}>
                    {inverseFact}
                  </span>
                </div>
              </div>
            </div>
            <button className="btn-tactile btn-mint" onClick={onClose}>
              הַמְשִׁיכִי לַלְּשׁוֹנִית הַבָּאָה ⭐
            </button>
          </div>
        ) : (
          <>
            <div className="answer-choices-grid">
              {riddle.choices.map((choice) => {
                const isWrong = status === 'wrong' && selectedChoice === choice;
                return (
                  <button
                    key={choice}
                    className={`answer-btn ${isWrong ? 'wrong' : ''}`}
                    onClick={() => handleChoice(choice)}
                  >
                    {choice}
                  </button>
                );
              })}
            </div>

            <div
              style={{
                marginTop: 14,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: 10,
              }}
            >
              <button
                className="btn-tactile btn-sun"
                style={{ minHeight: 42, padding: '6px 16px', fontSize: '0.94rem' }}
                onClick={() => {
                  playTap();
                  setShowHint((h) => !h);
                  if (!showHint) playVoice(`h-${riddle.id}`);
                }}
              >
                💡 רֶמֶז מִלּוּלוּ
              </button>
              {showHint && (
                <div
                  style={{
                    flex: 1,
                    minWidth: 200,
                    background: '#FFF4CC',
                    border: '2px solid #FFB82E',
                    borderRadius: 16,
                    padding: '8px 14px',
                    fontWeight: 800,
                    fontSize: '0.96rem',
                    color: '#523400',
                  }}
                >
                  👾 לוּלוּ לוֹחֶשֶׁת: {riddle.hintText}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};
