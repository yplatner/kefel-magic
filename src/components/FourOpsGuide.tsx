import React, { useState } from 'react';
import { playCorrect, playCountPip, playTap, playVoice, playWrong } from '../utils/sound';

type OpId = 'add' | 'sub' | 'mul' | 'div';

interface OpMeta {
  id: OpId;
  symbol: string;
  name: string;
  color: string;
  softBg: string;
  border: string;
  tagline: string;
  rule: string;
  oppositeLabel: string;
  voiceKey: string;
}

const OPS_META: OpMeta[] = [
  {
    id: 'add',
    symbol: '➕',
    name: 'חִבּוּר',
    color: '#1E9E5A',
    softBg: '#E9FBF1',
    border: '#38C97B',
    tagline: 'מְצָרְפִים יַחַד! הַכַּמּוּת גְּדֵלָה',
    rule: 'שָׂמִים בְּיַחַד שְׁתֵּי קְבוּצוֹת (גַּם אִם הֵן לֹא שָׁווֹת) וְסוֹפְרִים כַּמָּה יֵשׁ בַּסַּךְ הַכֹּל.',
    oppositeLabel: 'הַהֵפֶךְ מֵחִסּוּר ➖',
    voiceKey: 'op-explain-add',
  },
  {
    id: 'sub',
    symbol: '➖',
    name: 'חִסּוּר',
    color: '#D9434E',
    softBg: '#FFECEE',
    border: '#F26B74',
    tagline: 'מוֹרִידִים אוֹ אוֹכְלִים! הַכַּמּוּת קְטֵנָה',
    rule: 'יֵשׁ כַּמּוּת אַחַת, לוֹקְחִים מִמֶּנָּה חֵלֶק, וּבוֹדְקִים כַּמָּה נִשְׁאַר.',
    oppositeLabel: 'הַהֵפֶךְ מֵחִבּוּר ➕',
    voiceKey: 'op-explain-sub',
  },
  {
    id: 'mul',
    symbol: '✖️',
    name: 'כֶּפֶל',
    color: '#D97B00',
    softBg: '#FFF5DD',
    border: '#FFB82E',
    tagline: 'חִבּוּר מָהִיר שֶׁל קְבוּצוֹת שָׁווֹת!',
    rule: 'כְּשֶׁיֵּשׁ כַּמָּה קְבוּצוֹת עִם אוֹתָהּ כַּמּוּת בְּדִיּוּק, כּוֹפְלִים בִּמְקוֹם לְחַבֵּר שׁוּב וָשׁוּב.',
    oppositeLabel: 'הַהֵפֶךְ מֵחִלּוּק ➗',
    voiceKey: 'op-explain-mul',
  },
  {
    id: 'div',
    symbol: '➗',
    name: 'חִלּוּק',
    color: '#1C75BC',
    softBg: '#E6F4FF',
    border: '#49A9F2',
    tagline: 'מְחַלְּקִים בְּשָׁוֶה בֵּין חֲבֵרִים!',
    rule: 'לוֹקְחִים כַּמּוּת גְּדוֹלָה וּמְחַלְּקִים אוֹתָהּ הוֹגֵן וּבְשָׁוֶה לְכַמָּה קְבוּצוֹת.',
    oppositeLabel: 'הַהֵפֶךְ מִכֶּפֶל ✖️',
    voiceKey: 'op-explain-div',
  },
];

const COMPARE_PAIRS = [
  { a: 6, b: 2, emoji: '🍓', label: 'תּוּתִים' },
  { a: 8, b: 2, emoji: '🧁', label: 'עוּגִיּוֹת' },
  { a: 12, b: 3, emoji: '🍎', label: 'תַּפּוּחִים' },
  { a: 10, b: 5, emoji: '⭐', label: 'כּוֹכָבִים' },
];

interface StoryQuizItem {
  id: string;
  emoji: string;
  story: string;
  correctOp: OpId;
  equation: string;
  why: string;
}

const STORY_QUIZ: StoryQuizItem[] = [
  {
    id: 'sq-0',
    emoji: '🍎',
    story: 'לְתָּמָר יֵשׁ 5 תַּפּוּחִים, וְאַבָּא נָתַן לָהּ עוֹד 3 תַּפּוּחִים. כַּמָּה תַּפּוּחִים יֵשׁ לָהּ עַכְשָׁו?',
    correctOp: 'add',
    equation: '5 + 3 = 8',
    why: 'צֵרַפְנוּ עוֹד תַּפּוּחִים לַכַּמּוּת שֶׁהָיְתָה — זֶה חִבּוּר ➕!',
  },
  {
    id: 'sq-1',
    emoji: '🍪',
    story: 'עַל הַצַּלַּחַת הָיוּ 9 עוּגִיּוֹת. לוּלוּ אָכְלָה 4 עוּגִיּוֹת. כַּמָּה עוּגִיּוֹת נִשְׁאֲרוּ?',
    correctOp: 'sub',
    equation: '9 − 4 = 5',
    why: 'הָיוּ עוּגִיּוֹת וְחֵלֶק נֶאֶכְלוּ וְיָרְדוּ — זֶה חִסּוּר ➖!',
  },
  {
    id: 'sq-2',
    emoji: '🦋',
    story: 'יֵשׁ 4 פַּרְפָּרִים, וּלְכָל פַּרְפַּר יֵשׁ 2 כְּנָפַיִם. כַּמָּה כְּנָפַיִם יֵשׁ בַּסַּךְ הַכֹּל?',
    correctOp: 'mul',
    equation: '4 × 2 = 8',
    why: 'יֵשׁ 4 קְבוּצוֹת שָׁווֹת שֶׁל 2 — זֶה כֶּפֶל ✖️!',
  },
  {
    id: 'sq-3',
    emoji: '🍓',
    story: 'יֵשׁ 12 תּוּתִים וְרוֹצִים לְחַלֵּק אוֹתָם בְּשָׁוֶה בֵּין 3 חֲבֵרוֹת. כַּמָּה תְּקַבֵּל כָּל אַחַת?',
    correctOp: 'div',
    equation: '12 ÷ 3 = 4',
    why: 'מְחַלְּקִים כַּמּוּת אַחַת בְּשָׁוֶה בֵּין חֲבֵרוֹת — זֶה חִלּוּק ➗!',
  },
  {
    id: 'sq-4',
    emoji: '🚀',
    story: 'בְּכָל חֲלָלִית יֵשׁ 5 חַלּוֹנוֹת. כַּמָּה חַלּוֹנוֹת יֵשׁ בְּ-3 חֲלָלִיּוֹת?',
    correctOp: 'mul',
    equation: '3 × 5 = 15',
    why: '3 חֲלָלִיּוֹת עִם אוֹתָהּ כַּמּוּת שֶׁל 5 בְּכָל אַחַת — זֶה כֶּפֶל ✖️!',
  },
  {
    id: 'sq-5',
    emoji: '🎈',
    story: 'הָיוּ 10 בָּלוֹנִים, וְ-3 בָּלוֹנִים עָפוּ לַשָּׁמַיִם. כַּמָּה בָּלוֹנִים נִשְׁאֲרוּ בַּיָּד?',
    correctOp: 'sub',
    equation: '10 − 3 = 7',
    why: 'חֵלֶק מֵהַבָּלוֹנִים עָפוּ וְהַכַּמּוּת קָטְנָה — זֶה חִסּוּר ➖!',
  },
  {
    id: 'sq-6',
    emoji: '🧁',
    story: 'הֵכַנּוּ 15 עוּגוֹת וְסִדַּרְנוּ אוֹתָן בְּשָׁוֶה בְּ-5 קֻפְסָאוֹת. כַּמָּה עוּגוֹת בְּכָל קֻפְסָה?',
    correctOp: 'div',
    equation: '15 ÷ 5 = 3',
    why: 'חִלַּקְנוּ 15 בְּשָׁוֶה לְ-5 קֻפְסָאוֹת — זֶה חִלּוּק ➗!',
  },
  {
    id: 'sq-7',
    emoji: '🌟',
    story: 'בַּשָּׁמַיִם הָיוּ 6 כּוֹכָבִים, וְאַחַר כָּךְ נִדְלְקוּ עוֹד 4 כּוֹכָבִים. כַּמָּה כּוֹכָבִים יֵשׁ יַחַד?',
    correctOp: 'add',
    equation: '6 + 4 = 10',
    why: 'הִצְטָרְפוּ עוֹד כּוֹכָבִים יַחַד — זֶה חִבּוּר ➕!',
  },
];

interface FourOpsGuideProps {
  onQuizCorrect?: () => void;
}

export const FourOpsGuide: React.FC<FourOpsGuideProps> = ({ onQuizCorrect }) => {
  const [activeOp, setActiveOp] = useState<OpId>('add');
  const [animStep, setAnimStep] = useState<boolean>(true);
  const [pairIdx, setPairIdx] = useState<number>(0);

  // Story Quiz state
  const [quizIdx, setQuizIdx] = useState<number>(0);
  const [quizState, setQuizState] = useState<'idle' | 'wrong' | 'correct'>('idle');
  const [wrongOp, setWrongOp] = useState<OpId | null>(null);

  const selectedMeta = OPS_META.find((o) => o.id === activeOp)!;
  const pair = COMPARE_PAIRS[pairIdx];
  const quiz = STORY_QUIZ[quizIdx % STORY_QUIZ.length];

  const handleSelectOp = (id: OpId) => {
    playTap();
    setActiveOp(id);
    setAnimStep(false);
    const meta = OPS_META.find((o) => o.id === id);
    if (meta) playVoice(meta.voiceKey);
    setTimeout(() => setAnimStep(true), 220);
  };

  const handleQuizChoice = (op: OpId) => {
    if (quizState === 'correct') return;
    if (op === quiz.correctOp) {
      setQuizState('correct');
      setWrongOp(null);
      playCorrect();
      playVoice(`sq-win-${quizIdx % STORY_QUIZ.length}`);
      onQuizCorrect?.();
    } else {
      setQuizState('wrong');
      setWrongOp(op);
      playWrong();
      setTimeout(() => setQuizState('idle'), 550);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Section 1: Interactive 4 Operations Explorer */}
      <div className="panel-card" style={{ background: 'linear-gradient(135deg, #FFFDF8 0%, #FFF4E2 100%)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 14 }}>
          <div>
            <h1 style={{ margin: '0 0 4px', fontSize: 'clamp(1.4rem, 3vw, 1.95rem)', fontWeight: 900 }}>
              🔍 מָה הַהֶבְדֵּל בֵּין ➕ ➖ ✖️ ➗ ?
            </h1>
            <p style={{ margin: 0, color: '#545066', fontWeight: 700 }}>
              לַחֲצִי עַל כָּל פְּעֻלָּה כְּדֵי לִרְאוֹת וְלִשְׁמֹעַ אֵיךְ הִיא עוֹבֶדֶת בֶּאֱמֶת!
            </p>
          </div>
          <button
            className="btn-tactile btn-paper"
            style={{ minHeight: 42, padding: '6px 14px', fontSize: '0.92rem' }}
            onClick={() => playVoice(selectedMeta.voiceKey)}
          >
            🔊 הַסְבִּירִי לִי בְּקוֹל
          </button>
        </div>

        {/* 4 Operation Selector Pills */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(145px, 1fr))', gap: 10 }}>
          {OPS_META.map((op) => {
            const isActive = op.id === activeOp;
            return (
              <button
                key={op.id}
                onClick={() => handleSelectOp(op.id)}
                style={{
                  padding: '14px 12px',
                  borderRadius: 22,
                  background: isActive ? op.softBg : '#FFFFFF',
                  border: `3px solid ${isActive ? op.border : '#EDE0CE'}`,
                  boxShadow: isActive ? `0 6px 0 ${op.border}` : '0 4px 0 #E5D5BF',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 4,
                  transform: isActive ? 'translateY(-2px)' : 'none',
                  transition: 'all 0.16s ease',
                }}
              >
                <span style={{ fontSize: '2rem', lineHeight: 1 }}>{op.symbol}</span>
                <strong style={{ fontSize: '1.15rem', color: op.color }}>{op.name}</strong>
                <span style={{ fontSize: '0.78rem', fontWeight: 700, color: '#6E5E4B' }}>{op.oppositeLabel}</span>
              </button>
            );
          })}
        </div>

        {/* Live Animated Visual Demonstration Stage */}
        <div
          style={{
            marginTop: 16,
            borderRadius: 24,
            padding: 18,
            background: selectedMeta.softBg,
            border: `3px solid ${selectedMeta.border}`,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
            <div>
              <div style={{ fontSize: '1.35rem', fontWeight: 900, color: selectedMeta.color }}>
                {selectedMeta.symbol} {selectedMeta.name}: {selectedMeta.tagline}
              </div>
              <div style={{ fontSize: '1rem', fontWeight: 700, color: '#2E2A3A', marginTop: 4 }}>
                {selectedMeta.rule}
              </div>
            </div>
            <button
              className="btn-tactile btn-sun"
              style={{ minHeight: 42, padding: '6px 16px', fontSize: '0.92rem' }}
              onClick={() => {
                playCountPip(3);
                setAnimStep((v) => !v);
              }}
            >
              {animStep ? '🔄 הַרְאִי לִפְנֵי' : '▶️ הַפְעִילִי אֶת הַפְּעֻלָּה!'}
            </button>
          </div>

          {/* Operation-Specific Interactive Animation */}
          <div
            style={{
              marginTop: 14,
              background: '#FFFFFF',
              borderRadius: 20,
              padding: 16,
              border: '2px solid rgba(0,0,0,0.06)',
              textAlign: 'center',
            }}
          >
            {activeOp === 'add' && (
              <div>
                <div className="flap-equation-ltr" style={{ fontSize: '1.9rem', color: '#1E9E5A', marginBottom: 10 }}>
                  4 + 3 = {animStep ? 7 : '?'}
                </div>
                <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: animStep ? 4 : 22, flexWrap: 'wrap', transition: 'gap 0.45s ease' }}>
                  <div style={{ background: '#E9FBF1', border: '2px solid #38C97B', borderRadius: 16, padding: '10px 14px', fontSize: '1.75rem' }}>
                    🍓🍓🍓🍓
                    <div style={{ fontSize: '0.82rem', fontWeight: 800, color: '#177542' }}>קְבוּצָה שֶׁל 4</div>
                  </div>
                  <span style={{ fontSize: '1.7rem', fontWeight: 900, color: '#1E9E5A' }}>{animStep ? '➡️' : '➕'}</span>
                  <div style={{ background: '#FFF5DD', border: '2px solid #FFB82E', borderRadius: 16, padding: '10px 14px', fontSize: '1.75rem' }}>
                    🍓🍓🍓
                    <div style={{ fontSize: '0.82rem', fontWeight: 800, color: '#8A5600' }}>וְעוֹד 3</div>
                  </div>
                  {animStep && (
                    <div style={{ background: '#D8F8E5', border: '3px solid #1E9E5A', borderRadius: 16, padding: '10px 16px', fontSize: '1.75rem', animation: 'popIn 0.3s ease' }}>
                      🍓🍓🍓🍓🍓🍓🍓
                      <div style={{ fontSize: '0.88rem', fontWeight: 900, color: '#126337' }}>יַחַד בְּסַל אֶחָד = 7!</div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeOp === 'sub' && (
              <div>
                <div className="flap-equation-ltr" style={{ fontSize: '1.9rem', color: '#D9434E', marginBottom: 10 }}>
                  7 − 3 = {animStep ? 4 : '?'}
                </div>
                <div style={{ display: 'flex', justifyContent: 'center', gap: 10, flexWrap: 'wrap', fontSize: '2.1rem' }}>
                  {Array.from({ length: 7 }).map((_, i) => {
                    const eaten = animStep && i >= 4;
                    return (
                      <div
                        key={i}
                        style={{
                          padding: '6px 10px',
                          borderRadius: 14,
                          background: eaten ? '#FFE5E7' : '#FFF7E6',
                          border: `2px solid ${eaten ? '#EF4D56' : '#F2C97D'}`,
                          opacity: eaten ? 0.32 : 1,
                          transform: eaten ? 'scale(0.8) translateY(-10px)' : 'scale(1)',
                          textDecoration: eaten ? 'line-through' : 'none',
                          transition: 'all 0.45s ease',
                        }}
                      >
                        🧁
                      </div>
                    );
                  })}
                </div>
                <div style={{ marginTop: 10, fontWeight: 800, color: '#A12630' }}>
                  {animStep ? 'הָיוּ 7 עוּגִיּוֹת, לוּלוּ אָכְלָה 3 — וְנִשְׁאֲרוּ 4!' : 'הָיוּ 7 עוּגִיּוֹת עַל הַמַּגָּשׁ...'}
                </div>
              </div>
            )}

            {activeOp === 'mul' && (
              <div>
                <div className="flap-equation-ltr" style={{ fontSize: '1.9rem', color: '#D97B00', marginBottom: 8 }}>
                  4 × 3 = {animStep ? 12 : '?'}
                </div>
                <div style={{ fontWeight: 800, color: '#7D4900', marginBottom: 10 }}>
                  בִּמְקוֹם לִכְתֹּב <span className="flap-equation-ltr">3 + 3 + 3 + 3</span> ← כּוֹתְבִים קָצָר: <span className="flap-equation-ltr">4 × 3</span>!
                </div>
                <div style={{ display: 'flex', justifyContent: 'center', gap: 10, flexWrap: 'wrap' }}>
                  {Array.from({ length: 4 }).map((_, idx) => (
                    <div
                      key={idx}
                      style={{
                        background: animStep ? '#FFF3CC' : '#FAF6EF',
                        border: `3px solid ${animStep ? '#FFB82E' : '#E5D5BF'}`,
                        borderRadius: 16,
                        padding: '8px 12px',
                        transition: 'all 0.35s ease',
                        transform: animStep ? 'scale(1.04)' : 'scale(0.96)',
                      }}
                    >
                      <div style={{ fontSize: '1.5rem' }}>🍎🍎🍎</div>
                      <div style={{ fontSize: '0.84rem', fontWeight: 900, color: '#995800' }}>
                        {animStep ? `קְפִיצָה: ${(idx + 1) * 3}` : `קְבוּצָה ${idx + 1}`}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeOp === 'div' && (
              <div>
                <div className="flap-equation-ltr" style={{ fontSize: '1.9rem', color: '#1C75BC', marginBottom: 8 }}>
                  12 ÷ 4 = {animStep ? 3 : '?'}
                </div>
                {!animStep ? (
                  <div style={{ padding: 12, background: '#E6F4FF', borderRadius: 16, fontSize: '1.65rem' }}>
                    🍓🍓🍓🍓🍓🍓🍓🍓🍓🍓🍓🍓
                    <div style={{ fontSize: '0.92rem', fontWeight: 800, color: '#14588F', marginTop: 4 }}>
                      12 תּוּתִים יַחַד — בּוֹאִי נְחַלֵּק בְּשָׁוֶה בֵּין 4 חֲבֵרִים!
                    </div>
                  </div>
                ) : (
                  <div style={{ display: 'flex', justifyContent: 'center', gap: 10, flexWrap: 'wrap' }}>
                    {['👾', '🐱', '🐰', '🧸'].map((friend, idx) => (
                      <div
                        key={idx}
                        style={{
                          background: '#E6F4FF',
                          border: '3px solid #49A9F2',
                          borderRadius: 16,
                          padding: '8px 14px',
                          animation: 'popIn 0.3s ease',
                        }}
                      >
                        <div style={{ fontSize: '1.45rem' }}>{friend}</div>
                        <div style={{ fontSize: '1.45rem' }}>🍓🍓🍓</div>
                        <div style={{ fontSize: '0.84rem', fontWeight: 900, color: '#14588F' }}>3 בְּשָׁוֶה!</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Opposites Visual Family Bar */}
          <div
            style={{
              marginTop: 12,
              display: 'flex',
              justifyContent: 'center',
              gap: 14,
              flexWrap: 'wrap',
              fontSize: '0.92rem',
              fontWeight: 900,
            }}
          >
            <span style={{ background: '#FFFFFF', padding: '6px 14px', borderRadius: 999, border: '2px solid #D7EEDB' }}>
              🔄 ➕ חִבּוּר וְ-➖ חִסּוּר הֵם הֲפָכִים!
            </span>
            <span style={{ background: '#FFFFFF', padding: '6px 14px', borderRadius: 999, border: '2px solid #F6DDA6' }}>
              🔄 ✖️ כֶּפֶל וְ-➗ חִלּוּק הֵם הֲפָכִים!
            </span>
          </div>
        </div>
      </div>

      {/* Section 2: SAME TWO NUMBERS — ALL 4 OPERATIONS SIDE BY SIDE! */}
      <div className="panel-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 14 }}>
          <div>
            <h2 style={{ margin: '0 0 4px', fontSize: '1.35rem', fontWeight: 900 }}>
              ✨ אוֹתָם שְׁנֵי מִסְפָּרִים — 4 תּוֹצָאוֹת שׁוֹנוֹת לְגַמְרֵי!
            </h2>
            <div style={{ fontSize: '0.94rem', color: '#545066', fontWeight: 700 }}>
              תִּרְאִי מָה קוֹרֶה כְּשֶׁעוֹשִׂים ➕ ➖ ✖️ ➗ עַל אוֹתָם הַמִּסְפָּרִים ({pair.a} וְ-{pair.b}):
            </div>
          </div>

          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {COMPARE_PAIRS.map((p, i) => (
              <button
                key={`${p.a}-${p.b}`}
                onClick={() => {
                  playCountPip(i);
                  setPairIdx(i);
                }}
                style={{
                  padding: '8px 14px',
                  borderRadius: 999,
                  fontWeight: 900,
                  background: pairIdx === i ? '#EF4D56' : '#FFF4E4',
                  color: pairIdx === i ? '#FFFFFF' : '#4A3B28',
                  border: `2px solid ${pairIdx === i ? '#C4323D' : '#EBD6B9'}`,
                }}
              >
                {p.emoji} {p.a} וְ-{p.b}
              </button>
            ))}
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 12 }}>
          {/* Addition Card */}
          <div style={{ background: '#E9FBF1', border: '3px solid #38C97B', borderRadius: 20, padding: 14 }}>
            <div style={{ fontWeight: 900, color: '#167B47', fontSize: '1.02rem' }}>➕ חִבּוּר (מְצָרְפִים)</div>
            <div className="flap-equation-ltr" style={{ fontSize: '1.65rem', color: '#126337', margin: '4px 0 8px' }}>
              {pair.a} + {pair.b} = {pair.a + pair.b}
            </div>
            <div style={{ background: '#FFFFFF', borderRadius: 14, padding: 8, fontSize: '1.1rem', lineHeight: 1.4 }}>
              <span>{pair.emoji.repeat(pair.a)}</span>
              <strong style={{ margin: '0 6px', color: '#1E9E5A' }}>+</strong>
              <span>{pair.emoji.repeat(pair.b)}</span>
            </div>
            <div style={{ fontSize: '0.82rem', fontWeight: 800, color: '#1E6B42', marginTop: 6 }}>
              {pair.a} וְעוֹד {pair.b} יַחַד = {pair.a + pair.b} {pair.label}
            </div>
          </div>

          {/* Subtraction Card */}
          <div style={{ background: '#FFECEE', border: '3px solid #F26B74', borderRadius: 20, padding: 14 }}>
            <div style={{ fontWeight: 900, color: '#BA2734', fontSize: '1.02rem' }}>➖ חִסּוּר (מוֹרִידִים)</div>
            <div className="flap-equation-ltr" style={{ fontSize: '1.65rem', color: '#A31D29', margin: '4px 0 8px' }}>
              {pair.a} − {pair.b} = {pair.a - pair.b}
            </div>
            <div style={{ background: '#FFFFFF', borderRadius: 14, padding: 8, fontSize: '1.1rem', lineHeight: 1.4 }}>
              <span>{pair.emoji.repeat(pair.a - pair.b)}</span>
              <span style={{ opacity: 0.28, textDecoration: 'line-through', marginRight: 4 }}>
                {pair.emoji.repeat(pair.b)}
              </span>
            </div>
            <div style={{ fontSize: '0.82rem', fontWeight: 800, color: '#99222D', marginTop: 6 }}>
              הָיוּ {pair.a}, הוֹרַדְנוּ {pair.b} = נִשְׁאֲרוּ {pair.a - pair.b}
            </div>
          </div>

          {/* Multiplication Card */}
          <div style={{ background: '#FFF5DD', border: '3px solid #FFB82E', borderRadius: 20, padding: 14 }}>
            <div style={{ fontWeight: 900, color: '#B36200', fontSize: '1.02rem' }}>✖️ כֶּפֶל (קְבוּצוֹת שָׁווֹת)</div>
            <div className="flap-equation-ltr" style={{ fontSize: '1.65rem', color: '#995200', margin: '4px 0 8px' }}>
              {pair.a} × {pair.b} = {pair.a * pair.b}
            </div>
            <div style={{ background: '#FFFFFF', borderRadius: 14, padding: 8, display: 'flex', flexWrap: 'wrap', gap: 4, justifyContent: 'center' }}>
              {Array.from({ length: Math.min(pair.a, 6) }).map((_, g) => (
                <span key={g} style={{ background: '#FFF3CC', borderRadius: 8, padding: '2px 5px', fontSize: '0.92rem' }}>
                  {pair.emoji.repeat(pair.b)}
                </span>
              ))}
              {pair.a > 6 && (
                <span style={{ fontSize: '0.78rem', fontWeight: 900, color: '#995200', width: '100%', textAlign: 'center' }}>
                  ({pair.a} קְבוּצוֹת שָׁווֹת שֶׁל {pair.b})
                </span>
              )}
            </div>
            <div style={{ fontSize: '0.82rem', fontWeight: 800, color: '#8A4B00', marginTop: 6 }}>
              {pair.a} פְּעָמִים {pair.b} = {pair.a * pair.b} {pair.label}!
            </div>
          </div>

          {/* Division Card */}
          <div style={{ background: '#E6F4FF', border: '3px solid #49A9F2', borderRadius: 20, padding: 14 }}>
            <div style={{ fontWeight: 900, color: '#145C96', fontSize: '1.02rem' }}>➗ חִלּוּק (חֲלֻקָּה בְּשָׁוֶה)</div>
            <div className="flap-equation-ltr" style={{ fontSize: '1.65rem', color: '#0F4B7A', margin: '4px 0 8px' }}>
              {pair.a} ÷ {pair.b} = {pair.a / pair.b}
            </div>
            <div style={{ background: '#FFFFFF', borderRadius: 14, padding: 8, display: 'flex', flexWrap: 'wrap', gap: 5, justifyContent: 'center' }}>
              {Array.from({ length: pair.b }).map((_, g) => (
                <span key={g} style={{ background: '#E6F4FF', borderRadius: 8, padding: '2px 6px', fontSize: '0.94rem' }}>
                  👾{pair.emoji.repeat(pair.a / pair.b)}
                </span>
              ))}
            </div>
            <div style={{ fontSize: '0.82rem', fontWeight: 800, color: '#145C96', marginTop: 6 }}>
              {pair.a} מִתְחַלְּקִים בְּשָׁוֶה לְ-{pair.b} = {pair.a / pair.b} לְכָל אֶחָד!
            </div>
          </div>
        </div>
      </div>

      {/* Section 3: Mini Interactive Quiz — Pick the Operation for the Story! */}
      <div className="panel-card" style={{ background: 'linear-gradient(135deg, #FFFDF8 0%, #F4F9FF 100%)', borderColor: '#C9E4FA' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
          <h2 style={{ margin: 0, fontSize: '1.35rem', fontWeight: 900 }}>
            🎯 חִידוֹן מָהִיר: אֵיזוֹ פְּעֻלָּה מַתְאִימָה לַסִּפּוּר?
          </h2>
          <button
            className="btn-tactile btn-paper"
            style={{ minHeight: 40, padding: '6px 14px', fontSize: '0.88rem' }}
            onClick={() => playVoice(`sq-q-${quizIdx % STORY_QUIZ.length}`)}
          >
            🔊 הַקְרִיאִי אֶת הַסִּפּוּר
          </button>
        </div>

        <div
          style={{
            margin: '14px 0',
            background: '#FFFFFF',
            borderRadius: 22,
            padding: '16px 18px',
            border: '3px solid #E5EEF7',
            display: 'flex',
            alignItems: 'center',
            gap: 14,
          }}
        >
          <span style={{ fontSize: '2.7rem', lineHeight: 1 }}>{quiz.emoji}</span>
          <div style={{ fontSize: '1.15rem', fontWeight: 900, lineHeight: 1.5 }}>{quiz.story}</div>
        </div>

        {quizState === 'correct' ? (
          <div
            style={{
              background: '#E8FBF1',
              border: '3px solid #2BB673',
              borderRadius: 20,
              padding: 16,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 12,
            }}
          >
            <div>
              <div style={{ fontSize: '1.2rem', fontWeight: 900, color: '#157A47' }}>
                🎉 בּוּל! <span className="flap-equation-ltr">{quiz.equation}</span>
              </div>
              <div style={{ fontWeight: 800, color: '#244A34', marginTop: 4 }}>{quiz.why}</div>
            </div>
            <button
              className="btn-tactile btn-mint"
              onClick={() => {
                playTap();
                const next = (quizIdx + 1) % STORY_QUIZ.length;
                setQuizIdx(next);
                setQuizState('idle');
                setWrongOp(null);
                playVoice(`sq-q-${next}`);
              }}
            >
              הַסִּפּוּר הַבָּא ➜
            </button>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(135px, 1fr))', gap: 10 }}>
            {OPS_META.map((op) => {
              const isWrong = quizState === 'wrong' && wrongOp === op.id;
              return (
                <button
                  key={op.id}
                  onClick={() => handleQuizChoice(op.id)}
                  className={isWrong ? 'answer-btn wrong' : 'answer-btn'}
                  style={{
                    minHeight: 74,
                    fontSize: '1.15rem',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 4,
                    background: isWrong ? '#FFE5E7' : op.softBg,
                    borderColor: isWrong ? '#EF4D56' : op.border,
                    color: op.color,
                  }}
                >
                  <span style={{ fontSize: '1.7rem', lineHeight: 1 }}>{op.symbol}</span>
                  <span>{op.name}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
