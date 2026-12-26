import React, { useState } from 'react';
import { STICKERS } from '../data/gameData';
import type { MonsterAccessory, MonsterPalette, PlayerProgress } from '../utils/storage';
import { ACCESSORIES_META, LuluMonster } from './StoryArt';
import { playCountPip, playStickerUnlock, playTap } from '../utils/sound';

interface StickerAlbumProps {
  progress: PlayerProgress;
  onChangeMonsterColor: (color: MonsterPalette) => void;
  onChangeMonsterAccessory: (acc: MonsterAccessory) => void;
  onOpenSurprise: () => void;
  onResetProgress: () => void;
}

const COLOR_OPTIONS: { id: MonsterPalette; label: string; dot: string }[] = [
  { id: 'orange', label: 'כָּתֹם שֶׁמֶשׁ', dot: '#FF8A3D' },
  { id: 'mint', label: 'יָרֹק מִנְתָּה', dot: '#36C98E' },
  { id: 'berry', label: 'וָרֹד פֶּטֶל', dot: '#EE5D9B' },
  { id: 'sky', label: 'כָּחֹל שָׁמַיִם', dot: '#45A9F5' },
];

export const StickerAlbumAndGrid: React.FC<StickerAlbumProps> = ({
  progress,
  onChangeMonsterColor,
  onChangeMonsterAccessory,
  onOpenSurprise,
  onResetProgress,
}) => {
  const [gridCell, setGridCell] = useState<{ r: number; c: number }>({ r: 3, c: 4 });
  const [showInstallTip, setShowInstallTip] = useState(false);
  const [showParentReport, setShowParentReport] = useState(false);

  const product = gridCell.r * gridCell.c;
  const totalAttempts = progress.firstTryCount + progress.assistedCount;
  const firstTryPct = totalAttempts > 0 ? Math.round((progress.firstTryCount / totalAttempts) * 100) : 0;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Lulu Customization Wardrobe + Summary */}
      <div className="panel-card" style={{ background: 'linear-gradient(135deg, #FFFDF8 0%, #FFF1DC 100%)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
            <LuluMonster
              palette={progress.monsterColor}
              accessory={progress.monsterAccessory}
              mood="cheer"
              size={116}
            />
            <div>
              <h1 style={{ margin: '0 0 6px', fontSize: 'clamp(1.4rem, 3vw, 1.95rem)', fontWeight: 900 }}>
                🏅 אַלְבּוֹם הַמַּדְבֵּקוֹת וְחֶדֶר הַהַלְבָּשָׁה שֶׁל לוּלוּ
              </h1>
              <div style={{ fontWeight: 800, color: '#545066', marginBottom: 10 }}>
                ⭐ {progress.stars} כּוֹכָבִים · 🏅 {progress.stickers.length}/{STICKERS.length} מַדְבֵּקוֹת · 🥚 {progress.foundEasterEggs.length}/8 הַפְתָּעוֹת בָּעוֹלָמוֹת
              </div>

              {/* Color selector */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 8 }}>
                <span style={{ fontWeight: 800, fontSize: '0.9rem' }}>צֶבַע:</span>
                {COLOR_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    onClick={() => {
                      playTap();
                      onChangeMonsterColor(opt.id);
                    }}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 6,
                      padding: '6px 12px',
                      borderRadius: 999,
                      background: progress.monsterColor === opt.id ? '#24212E' : '#FFFFFF',
                      color: progress.monsterColor === opt.id ? '#FFFFFF' : '#24212E',
                      border: '2px solid #EBDAC3',
                      fontWeight: 800,
                      fontSize: '0.85rem',
                    }}
                  >
                    <span style={{ width: 14, height: 14, borderRadius: '50%', background: opt.dot, display: 'inline-block' }} />
                    {opt.label}
                  </button>
                ))}
              </div>

              {/* Unlockable Accessories wardrobe */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <span style={{ fontWeight: 800, fontSize: '0.9rem' }}>אַבִיזָרִים:</span>
                {ACCESSORIES_META.map((acc) => {
                  const unlocked = progress.unlockedAccessories.includes(acc.id);
                  const active = progress.monsterAccessory === acc.id;
                  return (
                    <button
                      key={acc.id}
                      disabled={!unlocked}
                      onClick={() => {
                        if (!unlocked) return;
                        playTap();
                        onChangeMonsterAccessory(acc.id);
                      }}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 5,
                        padding: '6px 11px',
                        borderRadius: 999,
                        background: active ? '#EF4D56' : unlocked ? '#FFFFFF' : '#F3ECE2',
                        color: active ? '#FFFFFF' : unlocked ? '#24212E' : '#9B8F7E',
                        border: `2px solid ${active ? '#C4323D' : '#EBDAC3'}`,
                        fontWeight: 800,
                        fontSize: '0.84rem',
                        opacity: unlocked ? 1 : 0.65,
                      }}
                      title={unlocked ? acc.label : 'נִפְתָּח בְּתֵיבַת הַהַפְתָּעָה!'}
                    >
                      <span>{unlocked ? acc.emoji : '🔒'}</span>
                      <span>{acc.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <button className="btn-tactile btn-sun" onClick={onOpenSurprise}>
              🎁 פִּתְחִי תֵּיבַת הַפְתָּעָה!
            </button>
            <button
              className="btn-tactile btn-paper"
              style={{ minHeight: 40, padding: '6px 14px', fontSize: '0.86rem' }}
              onClick={() => {
                playTap();
                setShowParentReport((v) => !v);
              }}
            >
              👨‍👩‍👧 דּוֹחַ הֲבָנָה לַהוֹרִים
            </button>
            <button
              className="btn-tactile btn-paper"
              style={{ minHeight: 40, padding: '6px 14px', fontSize: '0.86rem' }}
              onClick={() => {
                playTap();
                setShowInstallTip((v) => !v);
              }}
            >
              📱 הוֹסָפָה לָאַיְיפָּד / אַנְדְרוֹאִיד
            </button>
          </div>
        </div>

        {/* Quiet Parent Insights Drawer (hidden from kid flow, calm & constructive!) */}
        {showParentReport && (
          <div
            style={{
              marginTop: 14,
              background: '#FFFFFF',
              borderRadius: 20,
              padding: 16,
              border: '3px solid #CBE4FA',
            }}
          >
            <h3 style={{ margin: '0 0 10px', fontSize: '1.1rem', fontWeight: 900, color: '#14588F' }}>
              👨‍👩‍👧 תמונת מצב הבנה (להורים בלבד)
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 10 }}>
              <div style={{ background: '#E9FBF1', borderRadius: 14, padding: 10 }}>
                <div style={{ fontSize: '0.82rem', fontWeight: 800, color: '#166E3E' }}>נפתרו בניסיון ראשון</div>
                <div style={{ fontSize: '1.35rem', fontWeight: 900, color: '#125932' }}>
                  {progress.firstTryCount} ({firstTryPct}%)
                </div>
              </div>
              <div style={{ background: '#FFF5DD', borderRadius: 14, padding: 10 }}>
                <div style={{ fontSize: '0.82rem', fontWeight: 800, color: '#8F5000' }}>תיקנה טעויות של לולו 🐣</div>
                <div style={{ fontSize: '1.35rem', fontWeight: 900, color: '#754000' }}>
                  {progress.teachLuluSolved.length}
                </div>
              </div>
              <div style={{ background: '#E6F4FF', borderRadius: 14, padding: 10 }}>
                <div style={{ fontSize: '0.82rem', fontWeight: 800, color: '#14588F' }}>קשר כפל↔חילוק (תרגיל תאום)</div>
                <div style={{ fontSize: '1.35rem', fontWeight: 900, color: '#0F4470' }}>
                  {progress.twinChecksPassed}
                </div>
              </div>
              <div style={{ background: '#F7ECFF', borderRadius: 14, padding: 10 }}>
                <div style={{ fontSize: '0.82rem', fontWeight: 800, color: '#692496' }}>עובדות כפל שולטת בהן</div>
                <div style={{ fontSize: '1.35rem', fontWeight: 900, color: '#53197A' }}>
                  {progress.masteredFacts.length}
                </div>
              </div>
            </div>
            <p style={{ margin: '10px 0 0', fontSize: '0.9rem', color: '#3F4C59', lineHeight: 1.5 }}>
              💡 <strong>טיפ להורים:</strong>{' '}
              {progress.divSolvedCount < progress.mulSolvedCount / 2
                ? 'היא מתקדמת נהדר בכפל! כדאי לשחק יחד בסינון "חילוק ÷" או ב"תרגיל התאום" בסוף כל חידה.'
                : progress.firstTryCount >= 6 && firstTryPct >= 75
                  ? 'שליטה מצוינת בניסיון ראשון! כדאי להעלות אותה לרמה 3–4 במסע האינסופי (חידות מספר חסר ופירוק בראש).'
                  : 'מעולה שהיא מתנסה ולומדת מהטכניקות — נסו יחד את צפרדע הקפיצות ואת אתגרי "תקני את לולו" בכל עולם.'}
            </p>
          </div>
        )}

        {showInstallTip && (
          <div
            style={{
              marginTop: 14,
              background: '#FFFFFF',
              borderRadius: 18,
              padding: 14,
              border: '2px solid #F0D6B4',
              fontSize: '0.94rem',
              lineHeight: 1.6,
            }}
          >
            <strong>📱 הפיכה לאפליקציה במסך מלא (ישירות מהדפדפן, ללא חנות אפליקציות!):</strong>
            <br />• <strong>ב-iPad (Safari):</strong> לוחצים על כפתור השיתוף ⬆️ ← <em>"הוסף למסך הבית"</em> (Add to Home Screen).
            <br />• <strong>ב-Android (Chrome):</strong> לוחצים על התפריט ⋮ ← <em>"התקן אפליקציה"</em> או <em>"הוסף למסך הבית"</em>.
            <div style={{ marginTop: 10 }}>
              <button
                className="btn-tactile btn-paper"
                style={{ minHeight: 36, padding: '4px 12px', fontSize: '0.82rem', color: '#C42B37' }}
                onClick={() => {
                  if (window.confirm('לאפס את ההתקדמות ולהתחיל את המשחק מהתחלה?')) {
                    onResetProgress();
                  }
                }}
              >
                🔄 אִפּוּס הִתְקַדְּמוּת
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Stickers Collection */}
      <div className="panel-card">
        <h2 style={{ margin: '0 0 14px', fontSize: '1.35rem', fontWeight: 900 }}>
          ✨ אוֹסֶף הַמַּדְבֵּקוֹת ({progress.stickers.length}/{STICKERS.length})
        </h2>
        <div className="stickers-grid">
          {STICKERS.map((st) => {
            const unlocked = progress.stickers.includes(st.id);
            return (
              <div
                key={st.id}
                className={`sticker-slot ${unlocked ? 'unlocked' : ''}`}
                onClick={() => {
                  if (unlocked) playStickerUnlock();
                  else playTap();
                }}
                role="button"
                tabIndex={0}
              >
                <div
                  style={{
                    width: 62,
                    height: 62,
                    borderRadius: '50%',
                    background: unlocked ? st.bg : '#EFE7DB',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '2.1rem',
                    filter: unlocked ? 'none' : 'grayscale(1) opacity(0.35)',
                  }}
                >
                  {st.emoji}
                </div>
                <div style={{ fontWeight: 900, fontSize: '0.94rem', color: unlocked ? '#24212E' : '#8A7E6E' }}>
                  {unlocked ? st.name : 'מַדְבֵּקָה סוֹדִית'}
                </div>
                {!unlocked && (
                  <div style={{ fontSize: '0.76rem', color: '#8A7E6E', lineHeight: 1.3 }}>{st.unlockHint}</div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Interactive 10x10 Magic Multiplication & Division Grid */}
      <div className="panel-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 14 }}>
          <div>
            <h2 style={{ margin: '0 0 4px', fontSize: '1.35rem', fontWeight: 900 }}>
              ✨ לוּחַ הַכֶּפֶל הַקָּסוּם 10×10
            </h2>
            <div style={{ fontSize: '0.92rem', color: '#545066', fontWeight: 700 }}>
              לַחֲצִי עַל כָּל מִסְפָּר בַּלּוּחַ כְּדֵי לִרְאוֹת אֶת הַמַּלְבֵּן וְאֶת תַּרְגִּילֵי הַכֶּפֶל וְהַחִלּוּק שֶׁלּוֹ!
            </div>
          </div>

          <div
            style={{
              background: '#FFF5DA',
              border: '3px solid #FFB82E',
              borderRadius: 18,
              padding: '8px 16px',
              display: 'flex',
              gap: 14,
              flexWrap: 'wrap',
              fontWeight: 900,
            }}
          >
            <span className="flap-equation-ltr" style={{ color: '#C42B37', fontSize: '1.25rem' }}>
              {gridCell.r} × {gridCell.c} = {product}
            </span>
            <span className="flap-equation-ltr" style={{ color: '#1C75BC', fontSize: '1.25rem' }}>
              {product} ÷ {gridCell.r} = {gridCell.c}
            </span>
          </div>
        </div>

        <div className="magic-grid-scroll">
          <div className="magic-grid">
            <div className="magic-cell header">×</div>
            {Array.from({ length: 10 }, (_, c) => (
              <div key={`h-${c}`} className="magic-cell header">
                {c + 1}
              </div>
            ))}

            {Array.from({ length: 10 }, (_, rIdx) => {
              const r = rIdx + 1;
              return (
                <React.Fragment key={`row-${r}`}>
                  <div className="magic-cell header">{r}</div>
                  {Array.from({ length: 10 }, (_, cIdx) => {
                    const c = cIdx + 1;
                    const isSelected = r === gridCell.r && c === gridCell.c;
                    const inRect = r <= gridCell.r && c <= gridCell.c;
                    const isMastered =
                      progress.masteredFacts.includes(`${r}x${c}`) ||
                      progress.masteredFacts.includes(`${c}x${r}`);
                    return (
                      <button
                        key={`${r}-${c}`}
                        className={`magic-cell ${isSelected ? 'selected' : inRect ? 'in-rect' : isMastered ? 'mastered' : ''}`}
                        onClick={() => {
                          setGridCell({ r, c });
                          playCountPip((r + c) % 10);
                        }}
                      >
                        {r * c}
                      </button>
                    );
                  })}
                </React.Fragment>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
