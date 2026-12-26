import React, { useEffect, useState } from 'react';
import { LuluMonster } from './StoryArt';
import type { MonsterAccessory, MonsterPalette } from '../utils/storage';
import { playCorrect, playTap, playVoice, stopVoice } from '../utils/sound';

export interface TeachLuluChallenge {
  worldId: string;
  luluMistake: string;
  visualBadge: string;
  options: { id: string; text: string; isCorrect: boolean }[];
  correctReply: string;
  gentleGuide: string;
}

export const TEACH_LULU_BY_WORLD: Record<string, TeachLuluChallenge> = {
  'world-intro': {
    worldId: 'world-intro',
    luluMistake: 'חָשַׁבְתִּי שֶׁ-3 סַלְסִלּוֹת עִם 3 תַּפּוּחִים בְּכָל אַחַת זֶה 3 + 3 = 6... צָדַקְתִּי?',
    visualBadge: '🧺🍎🍎🍎  🧺🍎🍎🍎  🧺🍎🍎🍎',
    options: [
      { id: 'a', text: 'כֵּן לוּלוּ, זֶה 3 + 3 = 6', isCorrect: false },
      { id: 'b', text: 'לֹא לוּלוּ! יֵשׁ 3 סַלְסִלּוֹת: 3 × 3 = 9! 😄', isCorrect: true },
    ],
    correctReply: 'אַה!! שָׁכַחְתִּי אֶת הַסַּלְסִלָּה הַשְּׁלִישִׁית! תּוֹדָה מוֹרָה אַלּוּפָה! 💖',
    gentleGuide: 'בּוֹאִי נִסְתַּכֵּל יַחַד עַל 3 הַסַּלְסִלּוֹת לְמַעְלָה: 3, וְעוֹד 3 זֶה 6, וְעוֹד 3 זֶה 9!',
  },
  'world-2': {
    worldId: 'world-2',
    luluMistake: 'יֵשׁ לִי 10 סֻכָּרִיּוֹת לְ-2 חֲבֵרִים. נָתַתִּי לָרִאשׁוֹן 7 וְלַשֵּׁנִי 3. זֶה חִלּוּק בְּשָׁוֶה?',
    visualBadge: '🧒 7 🍬   |   🧒 3 🍬',
    options: [
      { id: 'a', text: 'לֹא! חִלּוּק בְּשָׁוֶה זֶה 5 לְכָל אֶחָד! 🍬', isCorrect: true },
      { id: 'b', text: 'כֵּן, כִּי 7 + 3 = 10', isCorrect: false },
    ],
    correctReply: 'וַואלָּה! בְּחִלּוּק כֻּלָּם צְרִיכִים לְקַבֵּל אוֹתוֹ דָּבָר: 10 ÷ 2 = 5! 🌟',
    gentleGuide: 'אִם חָבֵר אֶחָד מְקַבֵּל 7 וְהַשֵּׁנִי רַק 3 זֶה לֹא הוֹגֵן! בְּחִלּוּק מְחַלְּקִים בְּשָׁוֶה — חֲצִי לְכָל אֶחָד!',
  },
  'world-3': {
    worldId: 'world-3',
    luluMistake: 'כְּדֵי לְחַשֵּׁב 4 × 3 אֲנִי תָּמִיד סוֹפֶרֶת מֵ-1 עַד 12... יֵשׁ דֶּרֶךְ מְהִירָה יוֹתֵר?',
    visualBadge: '🐸 0 → 3 → 6 → 9 → 12',
    options: [
      { id: 'a', text: 'כֵּן! קוֹפְצִים בִּשְׁלָשׁוֹת: 3, 6, 9, 12! 🐸', isCorrect: true },
      { id: 'b', text: 'לֹא, אֶפְשָׁר רַק לִסְפֹּר מֵ-1', isCorrect: false },
    ],
    correctReply: 'וָאוּ! קְפִיצוֹת הַצְּפַרְדֵּעַ הַרְבֵּה יוֹתֵר מְהִירוֹת וְכֵיפִיּוֹת! 🐸✨',
    gentleGuide: 'תִּרְאִי אֶת הַצְּפַרְדֵּעַ לְמַעְלָה — בִּמְקוֹם 12 סְפִירוֹת קְטַנּוֹת, עוֹשִׂים רַק 4 קְפִיצוֹת גְּדוֹלוֹת!',
  },
  'world-4': {
    worldId: 'world-4',
    luluMistake: 'קָשֶׁה לִי לִזְכֹּר כַּמָּה זֶה 4 × 6 בַּקִּרְקָס! אֵיזוֹ טֶכְנִיקָה תַּעְזֹר לִי?',
    visualBadge: '6 → (×2) → 12 → (×2) → 24',
    options: [
      { id: 'a', text: 'מַכְפִּילִים 6 לְ-12 וְשׁוּב לְ-24! ✌️✌️', isCorrect: true },
      { id: 'b', text: 'מוֹסִיפִים 4 לְ-6 וּמְקַבְּלִים 10', isCorrect: false },
    ],
    correctReply: 'אֵיזֶה טְרִיק גְּאוֹנִי! לִכְפֹּל בְּ-4 זֶה לְהַכְפִּיל בְּ-2 פַּעֲמַיִם! 🎪',
    gentleGuide: 'זִכְרִי אֶת סוֹד הַקִּרְקָס: 6 + 6 = 12, וְ-12 + 12 = 24!',
  },
  'world-5': {
    worldId: 'world-5',
    luluMistake: 'נִחַשְׁתִּי שֶׁ-5 × 7 זֶה 33... יָכוֹל לִהְיוֹת שֶׁצָּדַקְתִּי?',
    visualBadge: '5, 10, 15, 20, 25, 30, 35...',
    options: [
      { id: 'a', text: 'אֵין סִכּוּי! לוּחַ 5 נִגְמָר רַק בְּ-0 אוֹ בְּ-5! 🚀', isCorrect: true },
      { id: 'b', text: 'אוּלַי כֵּן, 33 קָרוֹב לְ-35', isCorrect: false },
    ],
    correctReply: 'בְּלַשִּׁית מָתֵמָטִיקָה אֲמִתִּית! כָּל תּוֹצָאָה שֶׁל 5 נִגְמֶרֶת בְּ-0 אוֹ בְּ-5 — לָכֵן זֶה 35! 🌟',
    gentleGuide: 'הִסְתַּכְּלִי עַל הַשּׁוּרָה לְמַעְלָה: 5, 10, 15, 20, 25, 30, 35 — אַף פַּעַם לֹא נִגְמָר בְּ-3!',
  },
  'world-6': {
    worldId: 'world-6',
    luluMistake: 'יָדַעְתִּי שֶׁ-5 × 6 = 30, אֲבָל אֵין לִי מֻשָּׂג כַּמָּה זֶה 6 × 6! תַּעְזְרִי לִי?',
    visualBadge: '5 × 6 = 30  ➕  עוֹד 6 = ?',
    options: [
      { id: 'a', text: 'פָּשׁוּט מוֹסִיפִים עוֹד 6 לְ-30 ← 36! 🛰️', isCorrect: true },
      { id: 'b', text: 'מוֹסִיפִים רַק 1 לְ-30 ← 31', isCorrect: false },
    ],
    correctReply: 'יֵשׁ!! מִ-5 קְבוּצוֹת שֶׁל 6 לְ-6 קְבוּצוֹת שֶׁל 6 מוֹסִיפִים עוֹד קְבוּצָה שֶׁל 6 ← 36! 🛸',
    gentleGuide: 'בְּ-6 × 6 יֵשׁ קְבוּצָה אַחַת יוֹתֵר שֶׁל 6 מֵאֲשֶׁר בְּ-5 × 6, אָז מוֹסִיפִים 6 לְ-30!',
  },
  'world-78': {
    worldId: 'world-78',
    luluMistake: 'רוֹצָה לִפְתֹּר 32 ÷ 8 אֲבָל קָשֶׁה לִי לַחְלֹק בָּרֹאשׁ! אֵיזוֹ שְׁאֵלַת כֶּפֶל הֲפוּכָה תַּעְזֹר?',
    visualBadge: '32 ÷ 8 = ?   🔑   ? × 8 = 32',
    options: [
      { id: 'a', text: 'שׁוֹאֲלִים: "כַּמָּה כָּפוּל 8 שָׁוֶה 32?" ← 4! 🔑', isCorrect: true },
      { id: 'b', text: 'שׁוֹאֲלִים: "כַּמָּה זֶה 32 + 8?"', isCorrect: false },
    ],
    correctReply: 'מַלְכַּת הַחִלּוּק! כְּשֶׁהוֹפְכִים חִלּוּק לְכֶפֶל הָפוּךְ הַכֹּל נִפְתָּח! 🐙🔓',
    gentleGuide: 'כֶּפֶל וְחִלּוּק הֵם הֲפָכִים! אִם 4 × 8 = 32, אָז 32 ÷ 8 = 4!',
  },
  'world-910': {
    worldId: 'world-910',
    luluMistake: 'אֲנִי יוֹדַעַת שֶׁ-10 × 7 = 70, אָז אֵיךְ מוֹצְאִים מַהֵר כַּמָּה זֶה 9 × 7?',
    visualBadge: '10 × 7 = 70  ➖  7 = ?',
    options: [
      { id: 'a', text: 'מוֹרִידִים 7 מִ-70 וּמְקַבְּלִים 63! 👑', isCorrect: true },
      { id: 'b', text: 'מוֹסִיפִים 7 לְ-70 וּמְקַבְּלִים 77', isCorrect: false },
    ],
    correctReply: 'קֶסֶם אֲמִתִּי! 9 קְבוּצוֹת זֶה קְבוּצָה אַחַת פָּחוֹת מִ-10 קְבוּצוֹת ← 70 פָּחוֹת 7 = 63! 🦄',
    gentleGuide: '9 קָטָן מִ-10 בְּ-1, לָכֵן מוֹרִידִים קְבוּצָה אַחַת שֶׁל 7 מִ-70!',
  },
};

interface TeachLuluModalProps {
  challenge: TeachLuluChallenge;
  monsterColor: MonsterPalette;
  monsterAccessory: MonsterAccessory;
  onComplete: () => void;
  onClose: () => void;
}

export const TeachLuluModal: React.FC<TeachLuluModalProps> = ({
  challenge,
  monsterColor,
  monsterAccessory,
  onComplete,
  onClose,
}) => {
  const [solved, setSolved] = useState(false);
  const [showGuide, setShowGuide] = useState(false);

  useEffect(() => {
    playVoice(`teach-q-${challenge.worldId}`);
    return () => stopVoice();
  }, [challenge.worldId]);

  const handlePick = (isCorrect: boolean) => {
    if (solved) return;
    if (isCorrect) {
      setSolved(true);
      setShowGuide(false);
      playCorrect();
      playVoice(`teach-win-${challenge.worldId}`);
      onComplete();
    } else {
      // Zero frustration! Soft tap + warm friendly visual explanation
      playTap();
      setShowGuide(true);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-card"
        role="dialog"
        aria-modal="true"
        style={{
          maxWidth: 580,
          background: 'linear-gradient(180deg, #FFFDF8 0%, #FFF3DE 100%)',
          borderColor: '#FFBA49',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
          <span
            style={{
              background: '#FFE4A3',
              color: '#5C3800',
              padding: '5px 14px',
              borderRadius: 999,
              fontWeight: 900,
              fontSize: '0.92rem',
            }}
          >
            🐣 אַתְּ הַמּוֹרָה! תַּקְּנִי אֶת לוּלוּ!
          </span>
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              className="btn-tactile btn-paper"
              style={{ minHeight: 40, padding: '5px 12px', fontSize: '0.88rem' }}
              onClick={() => playVoice(`teach-q-${challenge.worldId}`)}
            >
              🔊 הַקְרִיאִי
            </button>
            <button className="icon-round-btn" onClick={onClose} aria-label="סגירה">
              ✕
            </button>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginTop: 14, flexWrap: 'wrap', justifyContent: 'center' }}>
          <LuluMonster
            palette={monsterColor}
            accessory={monsterAccessory}
            mood={solved ? 'cheer' : 'think'}
            size={104}
          />
          <div
            style={{
              flex: 1,
              minWidth: 220,
              background: '#FFFFFF',
              borderRadius: 22,
              padding: '14px 16px',
              border: '3px solid #F0D6B4',
              fontWeight: 900,
              fontSize: '1.12rem',
              lineHeight: 1.5,
            }}
          >
            "{solved ? challenge.correctReply : challenge.luluMistake}"
          </div>
        </div>

        <div
          style={{
            margin: '14px 0',
            background: '#FFFFFF',
            borderRadius: 18,
            padding: '12px 14px',
            border: '2px dashed #E4C699',
            textAlign: 'center',
            fontWeight: 900,
            fontSize: '1.22rem',
            direction: 'ltr',
          }}
        >
          {challenge.visualBadge}
        </div>

        {solved ? (
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontWeight: 900, color: '#177A48', fontSize: '1.1rem', marginBottom: 12 }}>
              🌟 כָּל הַכָּבוֹד מוֹרָה אַלּוּפָה! זָכִית בְּ-+2 כּוֹכָבִים!
            </div>
            <button className="btn-tactile btn-mint" onClick={onClose}>
              יֵשׁ! חֲזָרָה לָעוֹלָם ✨
            </button>
          </div>
        ) : (
          <>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {challenge.options.map((opt) => (
                <button
                  key={opt.id}
                  onClick={() => handlePick(opt.isCorrect)}
                  style={{
                    minHeight: 60,
                    padding: '12px 18px',
                    borderRadius: 20,
                    background: '#FFFFFF',
                    border: '3px solid #EBDAC3',
                    boxShadow: '0 5px 0 #DFC9AC',
                    fontWeight: 900,
                    fontSize: '1.08rem',
                    textAlign: 'right',
                    color: '#24212E',
                  }}
                >
                  {opt.text}
                </button>
              ))}
            </div>

            {showGuide && (
              <div
                style={{
                  marginTop: 12,
                  background: '#E8F7FF',
                  border: '2px solid #6CC7F5',
                  borderRadius: 16,
                  padding: '10px 14px',
                  fontWeight: 800,
                  color: '#114266',
                  fontSize: '0.96rem',
                }}
              >
                💡 בּוֹאִי נִבְדֹּק יַחַד: {challenge.gentleGuide}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};
