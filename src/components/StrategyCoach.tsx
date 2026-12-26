import React, { useState } from 'react';
import type { FlapRiddle } from '../data/gameData';
import { playCorrect, playCountPip, playTap, playWrong } from '../utils/sound';

// Smart per-riddle strategy coach: teaches HOW to solve without counting 1-by-1!
export const RiddleStrategyCoach: React.FC<{ riddle: FlapRiddle }> = ({ riddle }) => {
  const [step, setStep] = useState(0);
  const [triedKey, setTriedKey] = useState<number | null>(null);

  // Pick the smartest pedagogical strategy for this exact equation!
  const { op, a, b, answer } = riddle;

  // 1. Division -> Think-Multiplication Lock & Key OR Halving Ladder (for ÷2, ÷4, ÷10)
  if (op === 'div') {
    if (b === 10) {
      return (
        <div className="strategy-box">
          <div className="strategy-title">0️⃣ טֶכְנִיקַת קֶסֶם הָאֶפֶס (חִלּוּק בְּ-10)</div>
          <p className="strategy-desc">
            לֹא צָרִיךְ לִסְפֹּר! כְּשֶׁמְּחַלְּקִים בְּ-10, פָּשׁוּט <strong>מוֹחֲקִים אֶת הָאֶפֶס</strong> בַּסּוֹף!
          </p>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, flexWrap: 'wrap' }}>
            <span className="flap-equation-ltr" style={{ fontSize: '1.8rem', background: '#FFFFFF', padding: '6px 16px', borderRadius: 14, border: '2px solid #FFB82E' }}>
              {Math.floor(a / 10)}
              <span style={{ color: '#EF4D56', textDecoration: step > 0 ? 'line-through' : 'none', opacity: step > 0 ? 0.3 : 1 }}>0</span>
            </span>
            <button
              className="btn-tactile btn-sun"
              style={{ minHeight: 40, padding: '6px 14px', fontSize: '0.9rem' }}
              onClick={() => {
                playCountPip(4);
                setStep((s) => (s === 0 ? 1 : 0));
              }}
            >
              {step === 0 ? '🪄 מַחֲקִי אֶת הָאֶפֶס!' : '🔄 הַחְזִירִי'}
            </button>
            {step > 0 && (
              <span className="flap-equation-ltr" style={{ fontSize: '1.8rem', color: '#17824B', fontWeight: 900 }}>
                = {answer}!
              </span>
            )}
          </div>
        </div>
      );
    }

    if (b === 4) {
      const half1 = a / 2;
      return (
        <div className="strategy-box">
          <div className="strategy-title">✂️ טֶכְנִיקַת "חֲצִי וְעוֹד חֲצִי" (חִלּוּק בְּ-4!)</div>
          <p className="strategy-desc">
            לַחֲלֹק בְּ-4 זֶה לָקַחַת <strong>חֲצִי פַּעֲמַיִם</strong>! נַסִּי לְפָרֵק אֶת {a}:
          </p>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, flexWrap: 'wrap', direction: 'ltr' }}>
            <span className="strategy-pill">{a}</span>
            <span>→ חֲצִי →</span>
            <button
              className="strategy-pill interactive"
              onClick={() => {
                playCountPip(2);
                setStep((s) => Math.max(s, 1));
              }}
            >
              {step >= 1 ? half1 : '? (לַחֲצִי)'}
            </button>
            <span>→ חֲצִי →</span>
            <button
              className="strategy-pill interactive"
              onClick={() => {
                playCountPip(5);
                setStep(2);
              }}
            >
              {step >= 2 ? answer : '? (לַחֲצִי)'}
            </button>
          </div>
        </div>
      );
    }

    // Universal Division Superpower: Think-Multiplication Lock & Key!
    const candidates = Array.from(new Set([Math.max(1, answer - 1), answer, answer + 1])).sort((x, y) => x - y);
    return (
      <div className="strategy-box">
        <div className="strategy-title">🔑 טֶכְנִיקַת הַמַּנְעוּל וְהַמַּפְתֵּחַ: הוֹפְכִים חִלּוּק לְכֶפֶל!</div>
        <p className="strategy-desc">
          בִּמְקוֹם לִסְפֹּר, שׁוֹאֲלִים בְּכֶפֶל הָפוּךְ: <strong>אֵיזֶה מַפְתֵּחַ כָּפוּל {b} שָׁוֶה {a}?</strong>
        </p>
        <div style={{ display: 'flex', justifyContent: 'center', gap: 10, flexWrap: 'wrap', marginTop: 8 }}>
          {candidates.map((k) => {
            const prod = k * b;
            const isPicked = triedKey === k;
            const isHit = prod === a;
            return (
              <button
                key={k}
                onClick={() => {
                  setTriedKey(k);
                  if (isHit) playCorrect();
                  else playWrong();
                }}
                style={{
                  padding: '8px 14px',
                  borderRadius: 16,
                  background: isPicked ? (isHit ? '#D9F9E6' : '#FFE5E7') : '#FFFFFF',
                  border: `3px solid ${isPicked ? (isHit ? '#2BB673' : '#EF4D56') : '#DFC7A5'}`,
                  fontWeight: 900,
                  fontSize: '1rem',
                }}
              >
                <div>🔑 {k}</div>
                <div className="flap-equation-ltr" style={{ fontSize: '0.88rem', color: isPicked ? (isHit ? '#177A48' : '#C42B37') : '#545066' }}>
                  {k} × {b} = {prod} {isPicked ? (isHit ? '🔓 בּוּל!' : prod < a ? 'קָטָן מִדַּי' : 'גָּדוֹל מִדַּי') : ''}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // 2. Multiplication by 4 -> Doubling Ladder (×2 then ×2!)
  if (a === 4 || b === 4) {
    const other = a === 4 ? b : a;
    const step1 = other * 2;
    return (
      <div className="strategy-box">
        <div className="strategy-title">✌️✌️ טֶכְנִיקַת הַכְפָּלָה כְּפוּלָה (טְרִיק לוּחַ 4!)</div>
        <p className="strategy-desc">
          לִכְפֹּל בְּ-4 זֶה <strong>לְהַכְפִּיל בְּ-2 וְשׁוּב בְּ-2</strong>! בְּלִי לִסְפֹּר אֶחָד-אֶחָד:
        </p>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, flexWrap: 'wrap', direction: 'ltr' }}>
          <span className="strategy-pill">{other}</span>
          <span>→ ×2 →</span>
          <button
            className="strategy-pill interactive"
            onClick={() => {
              playCountPip(2);
              setStep((s) => Math.max(s, 1));
            }}
          >
            {step >= 1 ? `${other}+${other} = ${step1}` : 'לַחֲצִי לְהַכְפִּיל!'}
          </button>
          <span>→ ×2 →</span>
          <button
            className="strategy-pill interactive"
            onClick={() => {
              playCountPip(5);
              setStep(2);
            }}
          >
            {step >= 2 ? `${step1}+${step1} = ${answer}!` : 'וְעוֹד פַּעַם ×2!'}
          </button>
        </div>
      </div>
    );
  }

  // 3. Multiplication by 9 -> Anchor 10× minus 1 group!
  if (a === 9 || b === 9) {
    const other = a === 9 ? b : a;
    const byTen = other * 10;
    return (
      <div className="strategy-box">
        <div className="strategy-title">🧩 טֶכְנִיקַת "שָׁכֵן קַל": כּוֹפְלִים בְּ-10 וּמוֹרִידִים פַּעַם אַחַת!</div>
        <p className="strategy-desc">
          קַל לָדַעַת <span className="flap-equation-ltr">10 × {other} = {byTen}</span>! אָז <span className="flap-equation-ltr">9 × {other}</span> זֶה פָּשׁוּט {byTen} פָּחוֹת {other}:
        </p>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, flexWrap: 'wrap', direction: 'ltr' }}>
          <span className="strategy-pill" style={{ background: '#E7FAEF', borderColor: '#2BB673' }}>
            10 × {other} = {byTen}
          </span>
          <button
            className="strategy-pill interactive"
            onClick={() => {
              playCountPip(5);
              setStep((s) => (s === 0 ? 1 : 0));
            }}
          >
            {step === 0 ? `− ${other} = ? (לַחֲצִי!)` : `${byTen} − ${other} = ${answer}! ✨`}
          </button>
        </div>
      </div>
    );
  }

  // 4. Hard facts (6×6, 7×6, 7×7, 7×8) -> Anchor 5× plus remainder!
  if ((a >= 6 && b >= 6) || (a === 7 && b === 3)) {
    const anchorGroups = a >= 6 ? 5 : 5;
    const extraGroups = a - anchorGroups;
    const anchorVal = anchorGroups * b;
    const extraVal = extraGroups * b;
    return (
      <div className="strategy-box">
        <div className="strategy-title">🧩 טֶכְנִיקַת הַפֵּרוּק לְשָׁכֵן קַל (בְּלִי לִסְפֹּר!)</div>
        <p className="strategy-desc">
          מְפָרְקִים תַּרְגִּיל גָּדוֹל לִשְׁנֵי תַּרְגִּילִים קְטַנִּים שֶׁכְּבָר יוֹדְעִים (לְמָשָׁל לוּחַ 5 הקַל!):
        </p>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, flexWrap: 'wrap', direction: 'ltr' }}>
          <span className="strategy-pill" style={{ background: '#E7FAEF', borderColor: '#2BB673' }}>
            {anchorGroups} × {b} = {anchorVal}
          </span>
          <strong>+</strong>
          <span className="strategy-pill" style={{ background: '#FFF2CC', borderColor: '#FFB82E' }}>
            {extraGroups} × {b} = {extraVal}
          </span>
          <button
            className="strategy-pill interactive"
            onClick={() => {
              playCountPip(6);
              setStep(1);
            }}
          >
            {step > 0 ? `= ${anchorVal} + ${extraVal} = ${answer}!` : '= חַבְּרִי אוֹתָם! ✨'}
          </button>
        </div>
      </div>
    );
  }

  // 5. Multiplication by 10 -> Zero Magic!
  if (a === 10 || b === 10) {
    const other = a === 10 ? b : a;
    return (
      <div className="strategy-box">
        <div className="strategy-title">0️⃣ טֶכְנִיקַת קֶסֶם הָאֶפֶס (לוּחַ 10!)</div>
        <p className="strategy-desc">כְּשֶׁכּוֹפְלִים בְּ-10, פָּשׁוּט שָׂמִים אֶת הַמִּסְפָּר וּמוֹסִיפִים <strong>0</strong> בַּסּוֹף!</p>
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 10 }}>
          <button
            className="strategy-pill interactive flap-equation-ltr"
            onClick={() => {
              playCountPip(5);
              setStep((s) => (s === 0 ? 1 : 0));
            }}
          >
            {step === 0 ? `${other} + 0 בסוף ← לַחֲצִי!` : `${other}0 = ${answer}! ✨`}
          </button>
        </div>
      </div>
    );
  }

  // 6. Default: Skip-Counting Number Line Frog! (Teaches skip-counting leaps instead of 1-by-1 counting!)
  const leaps = Math.min(a, 10);
  const jumpSize = b;
  return (
    <div className="strategy-box">
      <div className="strategy-title">🐸 טֶכְנִיקַת צְפַרְדֵּעַ הַקְּפִיצוֹת (דִּלּוּגִים שֶׁל {jumpSize}!)</div>
      <p className="strategy-desc">
        לֹא סוֹפְרִים 1, 2, 3... קוֹפְצִים בִּדְלוּגִים שָׁוִים שֶׁל <strong>+{jumpSize}</strong>! לַחֲצִי כְּדֵי לְהַקְפִּיץ אֶת הַצְּפַרְדֵּעַ:
      </p>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, flexWrap: 'wrap', direction: 'ltr' }}>
        {Array.from({ length: leaps + 1 }, (_, i) => {
          const val = i * jumpSize;
          const reached = i <= step;
          const isCurrent = i === step;
          return (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <div
                style={{
                  minWidth: 38,
                  height: 38,
                  borderRadius: '50%',
                  background: isCurrent ? '#2BB673' : reached ? '#E7FAEF' : '#FFFFFF',
                  color: isCurrent ? '#FFFFFF' : '#24212E',
                  border: `2.5px solid ${reached ? '#2BB673' : '#DFC7A5'}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 900,
                  fontSize: '0.94rem',
                  transform: isCurrent ? 'scale(1.16)' : 'scale(1)',
                  transition: 'all 0.2s ease',
                }}
              >
                {isCurrent ? `🐸${val}` : reached ? val : '?'}
              </div>
              {i < leaps && <span style={{ fontSize: '0.78rem', fontWeight: 900, color: '#D47B00' }}>+{jumpSize}→</span>}
            </div>
          );
        })}
      </div>
      <div style={{ textAlign: 'center', marginTop: 10 }}>
        <button
          className="btn-tactile btn-mint"
          style={{ minHeight: 40, padding: '6px 16px', fontSize: '0.92rem' }}
          onClick={() => {
            if (step < leaps) {
              const next = step + 1;
              setStep(next);
              playCountPip(next);
            } else {
              setStep(0);
              playTap();
            }
          }}
        >
          {step < leaps ? `🐸 קְפִיצָה ${step + 1} (+${jumpSize})!` : '🔄 קִפְצִי שׁוּב מֵהַהַתְחָלָה'}
        </button>
      </div>
    </div>
  );
};

// Full interactive 5-Technique Academy Playground (inside Lab!)
const DEMO_RIDDLES: { id: string; title: string; badge: string; riddle: FlapRiddle }[] = [
  {
    id: 'demo-frog',
    title: '🐸 צְפַרְדֵּעַ הַקְּפִיצוֹת',
    badge: '5 × 3',
    riddle: {
      id: 'd1', op: 'mul', a: 5, b: 3, answer: 15, emoji: '⭐', groupEmoji: '🐸',
      unitLabel: '', shortTitle: '', question: '', hintText: '', celebrationText: '', choices: [15],
    },
  },
  {
    id: 'demo-double',
    title: '✌️✌️ הַכְפָּלָה כְּפוּלָה (×4)',
    badge: '4 × 7',
    riddle: {
      id: 'd2', op: 'mul', a: 4, b: 7, answer: 28, emoji: '🐯', groupEmoji: '🔥',
      unitLabel: '', shortTitle: '', question: '', hintText: '', celebrationText: '', choices: [28],
    },
  },
  {
    id: 'demo-split',
    title: '🧩 פֵּרוּק לְשָׁכֵן קַל (מִ-5×)',
    badge: '6 × 7',
    riddle: {
      id: 'd3', op: 'mul', a: 6, b: 7, answer: 42, emoji: '🛰️', groupEmoji: '✨',
      unitLabel: '', shortTitle: '', question: '', hintText: '', celebrationText: '', choices: [42],
    },
  },
  {
    id: 'demo-nine',
    title: '🔟 שָׁכֵן מִ-10 (×9)',
    badge: '9 × 6',
    riddle: {
      id: 'd4', op: 'mul', a: 9, b: 6, answer: 54, emoji: '💎', groupEmoji: '👑',
      unitLabel: '', shortTitle: '', question: '', hintText: '', celebrationText: '', choices: [54],
    },
  },
  {
    id: 'demo-lock',
    title: '🔑 מַנְעוּל וּמַפְתֵּחַ (חִלּוּק!)',
    badge: '24 ÷ 6',
    riddle: {
      id: 'd5', op: 'div', a: 24, b: 6, answer: 4, emoji: '💎', groupEmoji: '🛸',
      unitLabel: '', shortTitle: '', question: '', hintText: '', celebrationText: '', choices: [4],
    },
  },
  {
    id: 'demo-half',
    title: '✂️ חֲצִי וְעוֹד חֲצִי (÷4)',
    badge: '28 ÷ 4',
    riddle: {
      id: 'd6', op: 'div', a: 28, b: 4, answer: 7, emoji: '🤹', groupEmoji: '🤡',
      unitLabel: '', shortTitle: '', question: '', hintText: '', celebrationText: '', choices: [7],
    },
  },
];

export const StrategyAcademy: React.FC = () => {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const current = DEMO_RIDDLES[selectedIdx];

  return (
    <div className="panel-card" style={{ background: 'linear-gradient(135deg, #FFFDF8 0%, #FFF5E0 100%)' }}>
      <h2 style={{ margin: '0 0 6px', fontSize: 'clamp(1.35rem, 2.8vw, 1.85rem)', fontWeight: 900 }}>
        🪄 אֲקָדֶמְיַת טֶכְנִיקוֹת הַחִשּׁוּב (בְּלִי לִסְפֹּר אֶחָד-אֶחָד!)
      </h2>
      <p style={{ margin: '0 0 14px', color: '#545066', fontWeight: 700 }}>
        בַּחֲרִי כֹּחַ-עַל וְנַסִּי אוֹתוֹ בַּיָּדַיִם — כָּכָה פּוֹתְרִים כֶּפֶל וְחִלּוּק מַהֵר כְּמוֹ קוֹסֶמֶת!
      </p>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 10, marginBottom: 16 }}>
        {DEMO_RIDDLES.map((item, i) => {
          const active = i === selectedIdx;
          return (
            <button
              key={item.id}
              onClick={() => {
                playTap();
                setSelectedIdx(i);
              }}
              style={{
                padding: '12px 10px',
                borderRadius: 18,
                background: active ? '#FFE499' : '#FFFFFF',
                border: `3px solid ${active ? '#E69A00' : '#EBDAC3'}`,
                boxShadow: active ? '0 5px 0 #CC8400' : '0 3px 0 #DFCEB6',
                fontWeight: 900,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 4,
              }}
            >
              <span style={{ fontSize: '0.96rem' }}>{item.title}</span>
              <span className="flap-equation-ltr" style={{ fontSize: '0.9rem', color: '#C42B37' }}>
                {item.badge}
              </span>
            </button>
          );
        })}
      </div>

      <RiddleStrategyCoach key={current.id} riddle={current.riddle} />
    </div>
  );
};

