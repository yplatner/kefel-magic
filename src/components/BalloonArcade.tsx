import React, { useMemo, useState } from 'react';
import { playCorrect, playTap, playVoice, playWrong } from '../utils/sound';

const BALLOON_COLORS = [
  'linear-gradient(180deg, #FF6E77 0%, #E63946 100%)',
  'linear-gradient(180deg, #4FD18B 0%, #24A964 100%)',
  'linear-gradient(180deg, #FFCA4B 0%, #F09D12 100%)',
  'linear-gradient(180deg, #F06595 0%, #CC3D72 100%)',
];

interface ArcadeQuestion {
  op: 'mul' | 'div';
  a: number;
  b: number;
  answer: number;
  choices: number[];
}

function makeQuestion(tables: number[], opMode: 'both' | 'mul' | 'div'): ArcadeQuestion {
  const safeTables = tables.length > 0 ? tables : [2, 3, 4, 5];
  const t = safeTables[Math.floor(Math.random() * safeTables.length)];
  const other = 1 + Math.floor(Math.random() * 10);
  const op: 'mul' | 'div' =
    opMode === 'both' ? (Math.random() < 0.5 ? 'mul' : 'div') : opMode;

  const prod = t * other;
  const answer = op === 'mul' ? prod : other;

  const set = new Set<number>([answer]);
  while (set.size < 4) {
    const delta =
      op === 'mul'
        ? (Math.floor(Math.random() * 5) - 2) * (Math.random() < 0.5 ? t : 1) + (Math.random() < 0.5 ? 1 : -1)
        : Math.floor(Math.random() * 5) - 2;
    const candidate = answer + delta;
    if (candidate > 0 && candidate !== answer) {
      set.add(candidate);
    }
  }
  const choices = Array.from(set).sort(() => Math.random() - 0.5);

  return op === 'mul'
    ? { op: 'mul', a: t, b: other, answer, choices }
    : { op: 'div', a: prod, b: t, answer, choices };
}

interface BalloonArcadeProps {
  onPopCorrect: (q: ArcadeQuestion) => void;
}

export const BalloonArcade: React.FC<BalloonArcadeProps> = ({ onPopCorrect }) => {
  const [selectedTables, setSelectedTables] = useState<number[]>([2, 3, 4, 5]);
  const [opMode, setOpMode] = useState<'both' | 'mul' | 'div'>('both');
  const [question, setQuestion] = useState<ArcadeQuestion>(() => makeQuestion([2, 3, 4, 5], 'both'));
  const [streak, setStreak] = useState(0);
  const [popped, setPopped] = useState(0);
  const [showDots, setShowDots] = useState(false);
  const [feedback, setFeedback] = useState<string>('פּוֹצְצִי אֶת הַבָּלוֹן עִם הַתְּשׁוּבָה הַנְּכוֹנָה! 🎈');
  const [wrongVal, setWrongVal] = useState<number | null>(null);

  const toggleTable = (t: number) => {
    playTap();
    setSelectedTables((prev) => {
      const next = prev.includes(t) ? (prev.length > 1 ? prev.filter((x) => x !== t) : prev) : [...prev, t].sort((a, b) => a - b);
      setQuestion(makeQuestion(next, opMode));
      setShowDots(false);
      return next;
    });
  };

  const changeOp = (nextOp: 'both' | 'mul' | 'div') => {
    playTap();
    setOpMode(nextOp);
    setQuestion(makeQuestion(selectedTables, nextOp));
    setShowDots(false);
  };

  const handleBalloonClick = (val: number) => {
    if (val === question.answer) {
      playCorrect();
      const nextStreak = streak + 1;
      setStreak(nextStreak);
      setPopped((p) => p + 1);
      setWrongVal(null);
      setShowDots(false);
      if (nextStreak % 3 === 0) {
        playVoice(`praise-${Math.floor(Math.random() * 6)}`);
      }
      setFeedback(nextStreak >= 3 ? `🔥 רֶצֶף שֶׁל ${nextStreak}! אַלּוּפָה!` : 'בּוּל! פּוֹפּ! 🎉');
      onPopCorrect(question);
      setQuestion(makeQuestion(selectedTables, opMode));
    } else {
      playWrong();
      setStreak(0);
      setWrongVal(val);
      setShowDots(true);
      setFeedback('כִּמְעַט! הִנֵּה עֶזְרָה קְטַנָּה לְמַטָּה, נַסִּי בָּלוֹן אַחֵר 💡');
    }
  };

  const dotGroupsCount = useMemo(() => {
    return question.op === 'mul' ? question.a : question.b;
  }, [question]);

  const dotsPerGroup = useMemo(() => {
    return question.op === 'mul' ? question.b : question.answer;
  }, [question]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Settings bar */}
      <div className="panel-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
          <div>
            <h1 style={{ margin: '0 0 4px', fontSize: 'clamp(1.4rem, 3vw, 1.9rem)', fontWeight: 900 }}>
              🎈 פּוֹצְצִי אֶת הַבָּלוֹנִים!
            </h1>
            <div style={{ fontSize: '0.94rem', color: '#545066', fontWeight: 700 }}>
              בַּחֲרִי אֵילוּ לוּחוֹת לְתַרְגֵּל — בְּלִי לַחַץ שֶׁל זְמַן, רַק כֵּיף!
            </div>
          </div>

          <div className="op-pill-group">
            <button className={`op-pill ${opMode === 'both' ? 'active' : ''}`} onClick={() => changeOp('both')}>
              × ו-÷
            </button>
            <button className={`op-pill ${opMode === 'mul' ? 'active' : ''}`} onClick={() => changeOp('mul')}>
              כֶּפֶל ×
            </button>
            <button className={`op-pill ${opMode === 'div' ? 'active' : ''}`} onClick={() => changeOp('div')}>
              חִלּוּק ÷
            </button>
          </div>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 14, alignItems: 'center' }}>
          <span style={{ fontWeight: 800, fontSize: '0.92rem' }}>לוּחוֹת:</span>
          {[2, 3, 4, 5, 6, 7, 8, 9, 10].map((t) => {
            const active = selectedTables.includes(t);
            return (
              <button
                key={t}
                onClick={() => toggleTable(t)}
                style={{
                  minWidth: 44,
                  height: 44,
                  borderRadius: 14,
                  fontWeight: 900,
                  fontSize: '1.05rem',
                  background: active ? '#EF4D56' : '#FFF4E4',
                  color: active ? '#FFFFFF' : '#4A3B28',
                  border: `2px solid ${active ? '#C93540' : '#EBD6B9'}`,
                  boxShadow: active ? '0 4px 0 #C4323D' : 'none',
                }}
              >
                {t}
              </button>
            );
          })}
        </div>
      </div>

      {/* Sky Play Stage */}
      <div className="arcade-sky">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
          <div style={{ display: 'flex', gap: 8 }}>
            <span className="stat-chip">🎈 {popped} פּוֹצְצוּ</span>
            <span className="stat-chip">🔥 רֶצֶף: {streak}</span>
          </div>
          <button
            className="btn-tactile btn-sun"
            style={{ minHeight: 42, padding: '6px 14px', fontSize: '0.92rem' }}
            onClick={() => {
              playTap();
              setShowDots((s) => !s);
            }}
          >
            💡 {showDots ? 'הַסְתִּירִי רֶמֶז' : 'רֶמֶז נְקֻדּוֹת'}
          </button>
        </div>

        {/* Cloud Question Banner */}
        <div style={{ textAlign: 'center', marginTop: 14 }}>
          <div
            style={{
              display: 'inline-block',
              background: '#FFFFFF',
              borderRadius: 999,
              padding: '12px 32px',
              boxShadow: '0 8px 0 rgba(25, 92, 145, 0.18)',
              border: '4px solid #FFF4CC',
            }}
          >
            <div className="flap-equation-ltr" style={{ fontSize: 'clamp(2rem, 5vw, 2.8rem)', color: '#1F2A44' }}>
              {question.op === 'mul'
                ? `${question.a} × ${question.b} = ?`
                : `${question.a} ÷ ${question.b} = ?`}
            </div>
          </div>
          <div
            style={{
              marginTop: 10,
              fontWeight: 900,
              fontSize: '1.05rem',
              color: '#113252',
              textShadow: '0 1px 0 rgba(255,255,255,0.6)',
            }}
          >
            {feedback}
          </div>
        </div>

        {/* Optional visual hint dots */}
        {showDots && (
          <div
            style={{
              margin: '14px auto 0',
              maxWidth: 520,
              background: 'rgba(255,255,255,0.92)',
              borderRadius: 20,
              padding: 12,
              textAlign: 'center',
            }}
          >
            <div style={{ fontSize: '0.86rem', fontWeight: 800, color: '#5D4421', marginBottom: 8 }}>
              {question.op === 'mul'
                ? `${question.a} קְבוּצוֹת שֶׁל ${question.b} נְקֻדּוֹת:`
                : `חַלְּקִי ${question.a} נְקֻדּוֹת לְ-${question.b} קְבוּצוֹת שָׁווֹת — כַּמָּה בְּכָל קְבוּצָה?`}
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 6 }}>
              {Array.from({ length: dotGroupsCount }).map((_, g) => (
                <div
                  key={g}
                  style={{
                    background: '#FFF5DD',
                    border: '2px solid #F2C97D',
                    borderRadius: 12,
                    padding: '5px 7px',
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: 3,
                    maxWidth: 74,
                    justifyContent: 'center',
                  }}
                >
                  {Array.from({ length: dotsPerGroup }).map((__, i) => (
                    <span
                      key={i}
                      style={{
                        width: 9,
                        height: 9,
                        borderRadius: '50%',
                        background: g % 2 === 0 ? '#EF4D56' : '#1C75BC',
                        display: 'inline-block',
                      }}
                    />
                  ))}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Floating Balloons */}
        <div className="balloon-grid">
          {question.choices.map((val, idx) => (
            <button
              key={`${question.a}-${question.b}-${val}-${idx}`}
              className="balloon-btn"
              style={{
                background: BALLOON_COLORS[idx % BALLOON_COLORS.length],
                animationDelay: `${idx * 0.45}s`,
                opacity: wrongVal === val ? 0.42 : 1,
              }}
              onClick={() => handleBalloonClick(val)}
            >
              {val}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
