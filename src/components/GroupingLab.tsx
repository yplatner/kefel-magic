import React, { useEffect, useState } from 'react';
import { playCorrect, playCountPip, playTap, playVoice, playWrong } from '../utils/sound';
import { FourOpsGuide } from './FourOpsGuide';
import { StrategyAcademy } from './StrategyCoach';

const ITEM_CHOICES = [
  { emoji: '🍓', label: 'תּוּתִים' },
  { emoji: '🍎', label: 'תַּפּוּחִים' },
  { emoji: '🧁', label: 'עוּגִיּוֹת' },
  { emoji: '⭐', label: 'כּוֹכָבִים' },
  { emoji: '🦋', label: 'פַּרְפָּרִים' },
];

const SHARE_PUZZLES = [
  { total: 6, groups: 2, emoji: '🍓', label: 'תּוּתִים' },
  { total: 9, groups: 3, emoji: '🍎', label: 'תַּפּוּחִים' },
  { total: 12, groups: 4, emoji: '🧁', label: 'עוּגִיּוֹת' },
  { total: 12, groups: 3, emoji: '🍪', label: 'עוּגִיּוֹת שׁוֹקוֹלָד' },
  { total: 15, groups: 5, emoji: '⭐', label: 'כּוֹכָבִים' },
  { total: 16, groups: 4, emoji: '🍬', label: 'סֻכָּרִיּוֹת' },
  { total: 18, groups: 3, emoji: '🍒', label: 'דֻּבְדְּבָנִים' },
  { total: 20, groups: 5, emoji: '🎈', label: 'בָּלוֹנִים' },
];

interface GroupingLabProps {
  initialMode?: 'ops' | 'tricks' | 'div' | 'mul';
  onFairShareComplete: (total: number, groups: number) => void;
  onOpsQuizCorrect?: () => void;
}

export const GroupingLab: React.FC<GroupingLabProps> = ({
  initialMode = 'ops',
  onFairShareComplete,
  onOpsQuizCorrect,
}) => {
  const [mode, setMode] = useState<'ops' | 'tricks' | 'div' | 'mul'>(initialMode);

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

  // Multiplication builder state
  const [groups, setGroups] = useState(3);
  const [perGroup, setPerGroup] = useState(4);
  const [itemIdx, setItemIdx] = useState(0);

  // Division fair-share interactive state
  const [puzzleIdx, setPuzzleIdx] = useState(0);
  const puzzle = SHARE_PUZZLES[puzzleIdx % SHARE_PUZZLES.length];
  const [bowls, setBowls] = useState<number[]>(() => Array(puzzle.groups).fill(0));
  const [shareWon, setShareWon] = useState(false);
  const [shareNote, setShareNote] = useState('לַחֲצִי עַל צַלַּחַת שֶׁל מִפְלֶצֶת כְּדֵי לָתֵת לָהּ 1 — אוֹ לַחֲצִי עַל "תְּנִי 1 לְכָל מִפְלֶצֶת"!');

  const placedTotal = bowls.reduce((s, v) => s + v, 0);
  const remaining = puzzle.total - placedTotal;
  const targetPerBowl = puzzle.total / puzzle.groups;

  const loadPuzzle = (nextIndex: number) => {
    const p = SHARE_PUZZLES[nextIndex % SHARE_PUZZLES.length];
    setPuzzleIdx(nextIndex % SHARE_PUZZLES.length);
    setBowls(Array(p.groups).fill(0));
    setShareWon(false);
    setShareNote(`חַלְּקִי ${p.total} ${p.label} בְּשָׁוֶה בֵּין ${p.groups} מִפְלָצוֹת!`);
  };

  const checkWin = (nextBowls: number[]) => {
    const sum = nextBowls.reduce((s, v) => s + v, 0);
    if (sum === puzzle.total) {
      const allEqual = nextBowls.every((v) => v === targetPerBowl);
      if (allEqual) {
        setShareWon(true);
        playCorrect();
        const msg = `כָּל הַכָּבוֹד! ${puzzle.total} חֶלְקֵי ${puzzle.groups} שָׁוֶה ${targetPerBowl}! לְכָל מִפְלֶצֶת יֵשׁ ${targetPerBowl}!`;
        setShareNote(msg);
        playVoice(`share-${puzzleIdx % SHARE_PUZZLES.length}`);
        onFairShareComplete(puzzle.total, puzzle.groups);
      } else {
        playWrong();
        playVoice('share-retry');
        setShareNote('אוּפְּס! לֹא לְכֻלָּן יֵשׁ אוֹתָהּ כַּמּוּת. לַחֲצִי עַל "הַתְחִילִי מֵחָדָשׁ" וְנַסִּי בְּשָׁוֶה!');
      }
    }
  };

  const addToBowl = (idx: number) => {
    if (shareWon || remaining <= 0) return;
    const next = [...bowls];
    next[idx] += 1;
    setBowls(next);
    playCountPip(next[idx] - 1);
    checkWin(next);
  };

  const dealOneRound = () => {
    if (shareWon || remaining < puzzle.groups) return;
    const next = bowls.map((v) => v + 1);
    setBowls(next);
    playCountPip(next[0] - 1);
    checkWin(next);
  };

  const item = ITEM_CHOICES[itemIdx];
  const product = groups * perGroup;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      {/* Header & Mode Switcher */}
      <div className="panel-card" style={{ background: 'linear-gradient(135deg, #FFFDF8 0%, #FFF3DE 100%)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
          <div>
            <h1 style={{ margin: '0 0 4px', fontSize: 'clamp(1.45rem, 3vw, 2rem)', fontWeight: 900 }}>
              🧪 מַעְבָּדַת הַקְּבוּצוֹת וְהַחֲלֻקָּה
            </h1>
            <p style={{ margin: 0, color: '#545066', fontWeight: 700 }}>
              מְשַׂחֲקִים בַּיָּדַיִם וְרוֹאִים בָּעֵינַיִם אֵיךְ כֶּפֶל וְחִלּוּק עוֹבְדִים!
            </p>
          </div>

          <div className="op-pill-group" style={{ flexWrap: 'wrap' }}>
            <button
              className={`op-pill ${mode === 'ops' ? 'active' : ''}`}
              onClick={() => {
                playTap();
                setMode('ops');
              }}
            >
              🔍 ➕ ➖ ✖️ ➗
            </button>
            <button
              className={`op-pill ${mode === 'tricks' ? 'active' : ''}`}
              onClick={() => {
                playTap();
                setMode('tricks');
              }}
            >
              🪄 טֶכְנִיקוֹת חִשּׁוּב
            </button>
            <button
              className={`op-pill ${mode === 'div' ? 'active' : ''}`}
              onClick={() => {
                playTap();
                setMode('div');
              }}
            >
              ➗ מְחַלְּקִים בְּשָׁוֶה
            </button>
            <button
              className={`op-pill ${mode === 'mul' ? 'active' : ''}`}
              onClick={() => {
                playTap();
                setMode('mul');
              }}
            >
              ✖️ בּוֹנִים קְבוּצוֹת
            </button>
          </div>
        </div>
      </div>

      {mode === 'ops' ? (
        <FourOpsGuide onQuizCorrect={onOpsQuizCorrect} />
      ) : mode === 'tricks' ? (
        <StrategyAcademy />
      ) : mode === 'div' ? (
        <div className="panel-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
            <div>
              <h2 style={{ margin: '0 0 6px', fontSize: '1.35rem', fontWeight: 900 }}>
                {puzzle.emoji} חַלְּקִי {puzzle.total} {puzzle.label} בְּשָׁוֶה בֵּין {puzzle.groups} מִפְלָצוֹת!
              </h2>
              <div style={{ fontWeight: 700, color: shareWon ? '#17824B' : '#545066' }}>{shareNote}</div>
            </div>
            <div
              className="flap-equation-ltr"
              style={{
                background: shareWon ? '#E4FAEE' : '#FFF1CC',
                border: `3px solid ${shareWon ? '#2BB673' : '#FFB82E'}`,
                borderRadius: 18,
                padding: '8px 20px',
                fontSize: '1.75rem',
                color: shareWon ? '#167B47' : '#4E3100',
              }}
            >
              {puzzle.total} ÷ {puzzle.groups} = {shareWon ? targetPerBowl : '?'}
            </div>
          </div>

          {/* Remaining Pile */}
          <div
            style={{
              margin: '16px 0',
              padding: 14,
              borderRadius: 22,
              background: '#FFF7E8',
              border: '2px dashed #E7C89C',
              textAlign: 'center',
            }}
          >
            <div style={{ fontWeight: 900, marginBottom: 8, color: '#6E4B1F' }}>
              נִשְׁאֲרוּ בַּסַּלְסִלָּה: {remaining} {puzzle.emoji}
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 6, minHeight: 38, fontSize: '1.65rem' }}>
              {remaining === 0 ? (
                <span style={{ fontSize: '1.05rem', fontWeight: 800, color: '#2BB673' }}>✨ כָּל הַסַּלְסִלָּה חֻלְּקָה!</span>
              ) : (
                Array.from({ length: remaining }).map((_, i) => <span key={i}>{puzzle.emoji}</span>)
              )}
            </div>
          </div>

          {/* Controls */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'center', marginBottom: 16 }}>
            <button
              className="btn-tactile btn-sky"
              onClick={dealOneRound}
              disabled={shareWon || remaining < puzzle.groups}
              style={{ opacity: shareWon || remaining < puzzle.groups ? 0.5 : 1 }}
            >
              🪄 תְּנִי 1 לְכָל מִפְלֶצֶת
            </button>
            <button
              className="btn-tactile btn-paper"
              onClick={() => {
                playTap();
                loadPuzzle(puzzleIdx);
              }}
            >
              🔄 הַתְחִילִי מֵחָדָשׁ
            </button>
            <button
              className="btn-tactile btn-mint"
              onClick={() => {
                playTap();
                loadPuzzle(puzzleIdx + 1);
              }}
            >
              חִידַת חֲלֻקָּה הַבָּאָה ➜
            </button>
          </div>

          {/* Monster Bowls */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
              gap: 12,
            }}
          >
            {bowls.map((count, idx) => (
              <button
                key={idx}
                onClick={() => addToBowl(idx)}
                style={{
                  background: shareWon ? '#E8FBF0' : '#FFFFFF',
                  border: `3px solid ${shareWon ? '#2BB673' : '#F0D5B1'}`,
                  borderRadius: 22,
                  padding: '14px 10px',
                  boxShadow: '0 6px 0 rgba(36,33,46,0.1)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 8,
                  minHeight: 136,
                  transition: 'transform 0.14s ease',
                }}
              >
                <div style={{ fontSize: '2rem', lineHeight: 1 }}>
                  {['👾', '🧸', '🐱', '🐰', '🐼'][idx % 5]}
                </div>
                <div style={{ fontWeight: 900, fontSize: '0.94rem', color: '#5D462B' }}>
                  חָבֵר {idx + 1} ({count})
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 4, fontSize: '1.35rem' }}>
                  {count === 0 ? (
                    <span style={{ fontSize: '0.84rem', color: '#9D8B74' }}>לַחֲצִי לָתֵת +1</span>
                  ) : (
                    Array.from({ length: count }).map((_, k) => <span key={k}>{puzzle.emoji}</span>)
                  )}
                </div>
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="panel-card">
          {/* Controls for Multiplication Builder */}
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 14 }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, alignItems: 'center' }}>
              {/* Groups stepper */}
              <div style={{ background: '#FFF5E5', padding: '10px 14px', borderRadius: 20, border: '2px solid #F0D6B4' }}>
                <div style={{ fontSize: '0.84rem', fontWeight: 800, color: '#6E4C1B', marginBottom: 6 }}>כַּמָּה קְבוּצוֹת?</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <button
                    className="icon-round-btn"
                    onClick={() => {
                      playTap();
                      setGroups((g) => Math.max(1, g - 1));
                    }}
                  >
                    −
                  </button>
                  <strong style={{ fontSize: '1.45rem', minWidth: 26, textAlign: 'center' }}>{groups}</strong>
                  <button
                    className="icon-round-btn"
                    onClick={() => {
                      playCountPip(groups);
                      setGroups((g) => Math.min(9, g + 1));
                    }}
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Per Group stepper */}
              <div style={{ background: '#FFF5E5', padding: '10px 14px', borderRadius: 20, border: '2px solid #F0D6B4' }}>
                <div style={{ fontSize: '0.84rem', fontWeight: 800, color: '#6E4C1B', marginBottom: 6 }}>כַּמָּה בְּכָל קְבוּצָה?</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <button
                    className="icon-round-btn"
                    onClick={() => {
                      playTap();
                      setPerGroup((n) => Math.max(1, n - 1));
                    }}
                  >
                    −
                  </button>
                  <strong style={{ fontSize: '1.45rem', minWidth: 26, textAlign: 'center' }}>{perGroup}</strong>
                  <button
                    className="icon-round-btn"
                    onClick={() => {
                      playCountPip(perGroup);
                      setPerGroup((n) => Math.min(9, n + 1));
                    }}
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Commutativity Flip! */}
              <button
                className="btn-tactile btn-sun"
                onClick={() => {
                  playTap();
                  setGroups(perGroup);
                  setPerGroup(groups);
                }}
              >
                🔄 הַפְכִי! ({perGroup} × {groups})
              </button>
            </div>

            {/* Item selector */}
            <div style={{ display: 'flex', gap: 6 }}>
              {ITEM_CHOICES.map((it, i) => (
                <button
                  key={it.emoji}
                  className={`icon-round-btn ${itemIdx === i ? 'active' : ''}`}
                  onClick={() => {
                    playTap();
                    setItemIdx(i);
                  }}
                  title={it.label}
                >
                  {it.emoji}
                </button>
              ))}
            </div>
          </div>

          {/* Live Equation + Fact Family */}
          <div
            style={{
              margin: '16px 0',
              padding: '14px 18px',
              borderRadius: 22,
              background: 'linear-gradient(135deg, #E8FBF1 0%, #FFF7D6 100%)',
              border: '3px solid #2BB673',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 12,
            }}
          >
            <div className="flap-equation-ltr" style={{ fontSize: '2rem', color: '#157A47' }}>
              {groups} × {perGroup} = {product}
            </div>
            <div style={{ fontWeight: 800, color: '#4A3615' }}>
              קְפִיצוֹת שֶׁל {perGroup}:{' '}
              <span className="flap-equation-ltr" style={{ color: '#C42B37' }}>
                {Array.from({ length: groups }, (_, i) => (i + 1) * perGroup).join(' → ')}
              </span>
            </div>
            <div
              style={{
                background: '#FFFFFF',
                padding: '6px 12px',
                borderRadius: 14,
                fontWeight: 800,
                fontSize: '0.92rem',
              }}
            >
              וּבְחִלּוּק:{' '}
              <span className="flap-equation-ltr" style={{ color: '#1C75BC' }}>
                {product} ÷ {groups} = {perGroup}
              </span>
            </div>
          </div>

          {/* Groups Visual Display */}
          <div className="groups-grid">
            {Array.from({ length: groups }).map((_, gIdx) => (
              <div
                key={gIdx}
                className="group-box counted"
                onClick={() => playCountPip(gIdx)}
              >
                <div style={{ fontSize: '0.82rem', fontWeight: 900, color: '#1A7B49' }}>
                  קְבוּצָה {gIdx + 1} ({(gIdx + 1) * perGroup})
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 4, maxWidth: 120, fontSize: '1.35rem' }}>
                  {Array.from({ length: perGroup }).map((__, i) => (
                    <span key={i}>{item.emoji}</span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
