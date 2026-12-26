import React, { useState } from 'react';
import type { MonsterAccessory, MonsterPalette } from '../utils/storage';
import { ACCESSORIES_META, LuluMonster } from './StoryArt';
import { playCountPip, playStickerUnlock, speakHebrew } from '../utils/sound';

const FUN_JOKES = [
  'מָה אָמַר כּוֹכָב אֶחָד לְכוֹכָב שֵׁנִי בֶּחָלָל? "אַתָּה נוֹצֵץ הַיּוֹם בִּמְיֻחָד!" 🌟',
  'לָמָּה הַחֲלָלִית הָיְתָה כָּל כָּךְ שְׂמֵחָה? כִּי הִיא יָדְעָה אֶת כָּל לוּחַ הַכֶּפֶל שֶׁל 5! 🚀',
  'מָה קוֹרֶה כְּשֶׁתְּמָנוּן עוֹשֶׂה חִבּוּק? זֶה 8 חִבּוּקִים בְּבַת אַחַת! 🐙',
  'לָמָּה הָאַרְנָב יָצָא מֵהַכּוֹבַע בַּקִּרְקָס? כִּי הוּא בָּא לַחֲגֹג אִתָּךְ אֶת הַהַצְלָחָה! 🐰🎩',
];

export type SurpriseOutcome =
  | { kind: 'accessory'; accessory: MonsterAccessory; label: string; emoji: string }
  | { kind: 'bubbles'; joke: string }
  | { kind: 'rocket'; joke: string };

interface SurpriseBoxModalProps {
  unlockedAccessories: MonsterAccessory[];
  monsterColor: MonsterPalette;
  onClaim: (outcome: SurpriseOutcome) => void;
  onClose: () => void;
}

export const SurpriseBoxModal: React.FC<SurpriseBoxModalProps> = ({
  unlockedAccessories,
  monsterColor,
  onClaim,
  onClose,
}) => {
  const [taps, setTaps] = useState(0);
  const [outcome, setOutcome] = useState<SurpriseOutcome | null>(null);

  const handleGiftTap = () => {
    if (outcome) return;
    const next = taps + 1;
    setTaps(next);
    if (next < 3) {
      playCountPip(next + 2);
      return;
    }

    // 3rd tap bursts the gift box open!
    playStickerUnlock();
    const lockedAcc = ACCESSORIES_META.filter((a) => !unlockedAccessories.includes(a.id));
    let chosen: SurpriseOutcome;
    if (lockedAcc.length > 0 && Math.random() < 0.72) {
      const pick = lockedAcc[Math.floor(Math.random() * lockedAcc.length)];
      chosen = { kind: 'accessory', accessory: pick.id, label: pick.label, emoji: pick.emoji };
      speakHebrew(`וואו! הפתעה! זכית באביזר חדש ללולו: ${pick.label}!`);
    } else if (Math.random() < 0.5) {
      const joke = FUN_JOKES[Math.floor(Math.random() * FUN_JOKES.length)];
      chosen = { kind: 'bubbles', joke };
      speakHebrew(`הפתעת בועות קסם! ${joke}`);
    } else {
      const joke = FUN_JOKES[Math.floor(Math.random() * FUN_JOKES.length)];
      chosen = { kind: 'rocket', joke };
      speakHebrew(`שיגור חללית הפתעה! ${joke}`);
    }
    setOutcome(chosen);
    onClaim(chosen);
  };

  return (
    <div className="modal-backdrop" onClick={outcome ? onClose : undefined}>
      <div
        className="modal-card"
        role="dialog"
        aria-modal="true"
        style={{
          maxWidth: 500,
          textAlign: 'center',
          background: 'linear-gradient(180deg, #FFFDF5 0%, #FFF2D0 100%)',
          borderColor: '#FFBA26',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {!outcome ? (
          <>
            <h2 style={{ margin: '0 0 8px', fontSize: '1.65rem', fontWeight: 900, color: '#B32433' }}>
              🎁 הַפְתָּעָה מְיֻחֶדֶת בִּשְׁבִילֵךְ!
            </h2>
            <p style={{ margin: '0 0 18px', fontWeight: 800, color: '#5D4421', fontSize: '1.05rem' }}>
              לַחֲצִי עַל תֵּיבַת הַמַּתָּנָה {3 - taps} {3 - taps === 1 ? 'פַּעַם אַחֲרוֹנָה' : 'פְּעָמִים'} כְּדֵי לִפְתֹּחַ אוֹתָהּ!
            </p>
            <button
              onClick={handleGiftTap}
              style={{
                fontSize: '6.5rem',
                lineHeight: 1,
                padding: 20,
                borderRadius: 34,
                background: '#FFFFFF',
                border: '4px solid #FFD24C',
                boxShadow: '0 10px 0 #E0A21B',
                transform: `scale(${1 + taps * 0.08}) rotate(${taps === 1 ? -6 : taps === 2 ? 7 : 0}deg)`,
                transition: 'transform 0.16s cubic-bezier(0.34, 1.56, 0.64, 1)',
              }}
              aria-label="פתחי את תיבת ההפתעה"
            >
              🎁
            </button>
            <div style={{ marginTop: 16, fontWeight: 900, color: '#D47B00', fontSize: '1.1rem' }}>
              {taps === 0 ? 'טוֹק טוֹק... מָה יֵשׁ בִּפְנִים?' : taps === 1 ? 'עוֹד קְצָת! הִיא רוֹעֶדֶת! ✨' : 'עוֹד לְחִיצָה אַחַת וְנִפְתַּח! 💥'}
            </div>
          </>
        ) : (
          <>
            <div style={{ fontSize: '1.1rem', fontWeight: 900, color: '#1B8B52' }}>🎉 טָא-דָאם!! 🎉</div>
            {outcome.kind === 'accessory' ? (
              <>
                <h2 style={{ margin: '8px 0 10px', fontSize: '1.6rem', fontWeight: 900 }}>
                  זָכִית בְּאַבִיזָר חָדָשׁ לְלוּלוּ: {outcome.emoji} {outcome.label}!
                </h2>
                <div style={{ display: 'flex', justifyContent: 'center', margin: '10px 0' }}>
                  <LuluMonster palette={monsterColor} accessory={outcome.accessory} mood="cheer" size={146} />
                </div>
                <p style={{ margin: '0 0 18px', fontWeight: 700, color: '#545066' }}>
                  לוּלוּ כְּבָר לָבְשָׁה אֶת הָאַבִיזָר הֶחָדָשׁ! תּוּכְלִי לְהַחְלִיף אַבִיזָרִים מָתַי שֶׁתִּרְצִי בָּאַלְבּוֹם!
                </p>
              </>
            ) : (
              <>
                <div style={{ fontSize: '4.5rem', margin: '8px 0' }}>
                  {outcome.kind === 'bubbles' ? '🫧🌈🫧' : '🚀🌌✨'}
                </div>
                <h2 style={{ margin: '6px 0 10px', fontSize: '1.5rem', fontWeight: 900 }}>
                  {outcome.kind === 'bubbles' ? 'מְסִבַּת בּוּעוֹת קֶסֶם עַל כָּל הַמָּסָךְ!' : 'שִׁגּוּר חֲלָלִית קֶשֶׁת בֶּחָלָל!'}
                </h2>
                <p
                  style={{
                    background: '#FFFFFF',
                    padding: '12px 16px',
                    borderRadius: 18,
                    border: '2px solid #F0D6B4',
                    fontWeight: 800,
                    fontSize: '1.05rem',
                    lineHeight: 1.5,
                  }}
                >
                  {outcome.joke}
                </p>
              </>
            )}
            <button className="btn-tactile btn-mint" onClick={onClose} style={{ marginTop: 10 }}>
              יֵשׁ! הַמְשִׁיכִי לְשַׂחֵק! 🌟
            </button>
          </>
        )}
      </div>
    </div>
  );
};

// Interactive Floating Surprise Bubbles overlay that she can actually POP!
export const MagicBubblesOverlay: React.FC<{ active: boolean; onDone: () => void }> = ({ active, onDone }) => {
  const [popped, setPopped] = useState<number[]>([]);

  if (!active) return null;

  const bubbles = [
    { id: 1, left: '12%', top: '26%', emoji: '🫧', color: '#FF85A1' },
    { id: 2, left: '76%', top: '22%', emoji: '⭐', color: '#FFD166' },
    { id: 3, left: '42%', top: '18%', emoji: '🦋', color: '#6DD5FA' },
    { id: 4, left: '24%', top: '58%', emoji: '🌈', color: '#74E39A' },
    { id: 5, left: '68%', top: '55%', emoji: '🦄', color: '#C77DFF' },
    { id: 6, left: '50%', top: '42%', emoji: '🚀', color: '#FF9F68' },
  ];

  const handlePop = (id: number, idx: number) => {
    playCountPip(idx + 3);
    const next = [...popped, id];
    setPopped(next);
    if (next.length >= bubbles.length) {
      setTimeout(() => {
        setPopped([]);
        onDone();
      }, 300);
    }
  };

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 95, pointerEvents: 'none' }}>
      {bubbles.map((b, idx) =>
        popped.includes(b.id) ? null : (
          <button
            key={b.id}
            onClick={() => handlePop(b.id, idx)}
            style={{
              position: 'fixed',
              left: b.left,
              top: b.top,
              width: 76,
              height: 76,
              borderRadius: '50%',
              background: `radial-gradient(circle at 30% 30%, #FFFFFF 0%, ${b.color}CC 75%, ${b.color} 100%)`,
              border: '3px solid rgba(255,255,255,0.9)',
              boxShadow: '0 8px 20px rgba(0,0,0,0.18)',
              fontSize: '2rem',
              pointerEvents: 'auto',
              animation: `floatBob ${2.3 + idx * 0.2}s ease-in-out infinite`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
            aria-label="פוצצי בועת הפתעה"
          >
            {b.emoji}
          </button>
        )
      )}
    </div>
  );
};

// Space Rocket Flyby Animation across the screen!
export const RocketFlybyOverlay: React.FC<{ active: boolean }> = ({ active }) => {
  if (!active) return null;
  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 110,
        pointerEvents: 'none',
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          position: 'absolute',
          bottom: '18%',
          left: '-120px',
          fontSize: '4.5rem',
          animation: 'rocketFly 2.4s cubic-bezier(0.25, 0.8, 0.4, 1) forwards',
        }}
      >
        🌈🔥🚀
      </div>
      <style>{`
        @keyframes rocketFly {
          0% { transform: translate(0, 0) rotate(-18deg) scale(0.9); opacity: 1; }
          60% { transform: translate(60vw, -36vh) rotate(-12deg) scale(1.2); opacity: 1; }
          100% { transform: translate(125vw, -65vh) rotate(-8deg) scale(1); opacity: 0; }
        }
      `}</style>
    </div>
  );
};
