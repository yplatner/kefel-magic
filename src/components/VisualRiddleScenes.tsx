import React from 'react';
import type { FlapRiddle } from '../data/gameData';

interface VisualRiddleSceneProps {
  riddle: FlapRiddle;
  themeClass: string;
  countedGroups: number[];
  dealtCount: number;
  onGroupTap: (idx: number) => void;
  onDealStep: () => void;
}

const SCENE_STYLES: Record<
  string,
  {
    bg: string;
    border: string;
    textColor: string;
    subText: string;
    cardBg: string;
    cardActiveBg: string;
    cardBorder: string;
    cardActiveBorder: string;
    badgeBg: string;
    badgeText: string;
  }
> = {
  'theme-notebook': {
    bg: 'repeating-linear-gradient(0deg, rgba(95,165,220,0.14) 0 1px, transparent 1px 24px), repeating-linear-gradient(90deg, rgba(95,165,220,0.14) 0 1px, transparent 1px 24px), #FFFDF8',
    border: '#D8E5F2',
    textColor: '#24344D',
    subText: '#536A87',
    cardBg: '#FFFFFF',
    cardActiveBg: '#FFF3CC',
    cardBorder: '#B9D3EE',
    cardActiveBorder: '#EF4D56',
    badgeBg: '#EF4D56',
    badgeText: '#FFFFFF',
  },
  'theme-sky': {
    bg: 'linear-gradient(180deg, #6BC7F7 0%, #BBE8FF 72%, #7AD371 72%, #62BE59 100%)',
    border: '#5BB6EB',
    textColor: '#123659',
    subText: '#1D4F7A',
    cardBg: 'rgba(255,255,255,0.92)',
    cardActiveBg: '#FFF8CC',
    cardBorder: '#FFFFFF',
    cardActiveBorder: '#FFB82E',
    badgeBg: '#1C75BC',
    badgeText: '#FFFFFF',
  },
  'theme-forest': {
    bg: 'linear-gradient(180deg, #9EE8BE 0%, #D9F9D4 65%, #5DB867 65%, #469B50 100%)',
    border: '#58B668',
    textColor: '#173E22',
    subText: '#2A5D36',
    cardBg: 'rgba(255,253,245,0.94)',
    cardActiveBg: '#FFF3BD',
    cardBorder: '#97D99C',
    cardActiveBorder: '#F59F00',
    badgeBg: '#248A49',
    badgeText: '#FFFFFF',
  },
  'theme-circus': {
    bg: 'repeating-linear-gradient(90deg, rgba(239,77,86,0.22) 0 34px, rgba(255,214,102,0.16) 34px 68px), linear-gradient(180deg, #252E52 0%, #364575 74%, #E67E22 74%, #D35400 100%)',
    border: '#FFB82E',
    textColor: '#FFFFFF',
    subText: '#FFE8A3',
    cardBg: 'rgba(255,250,238,0.96)',
    cardActiveBg: '#FFE58F',
    cardBorder: '#FF9F43',
    cardActiveBorder: '#FF4757',
    badgeBg: '#EF4D56',
    badgeText: '#FFFFFF',
  },
  'theme-space': {
    bg: 'radial-gradient(circle at 20% 20%, rgba(255,220,90,0.2), transparent 32%), radial-gradient(circle at 80% 75%, rgba(92,184,255,0.22), transparent 34%), linear-gradient(160deg, #10152B 0%, #1F274F 58%, #141A36 100%)',
    border: '#4D61B8',
    textColor: '#FFFFFF',
    subText: '#B9D6FF',
    cardBg: 'rgba(30, 40, 82, 0.88)',
    cardActiveBg: 'rgba(72, 102, 198, 0.92)',
    cardBorder: '#5C74D6',
    cardActiveBorder: '#FFD147',
    badgeBg: '#FFD147',
    badgeText: '#241B00',
  },
  'theme-station': {
    bg: 'radial-gradient(circle at 82% 22%, rgba(56,229,189,0.22), transparent 34%), linear-gradient(160deg, #10203A 0%, #1D3A61 60%, #111F3A 100%)',
    border: '#38B2AC',
    textColor: '#FFFFFF',
    subText: '#A8F0EA',
    cardBg: 'rgba(20, 48, 79, 0.9)',
    cardActiveBg: 'rgba(35, 118, 134, 0.92)',
    cardBorder: '#4FD1C5',
    cardActiveBorder: '#FFD147',
    badgeBg: '#38E5BD',
    badgeText: '#0D2926',
  },
  'theme-ocean': {
    bg: 'linear-gradient(180deg, #2EC4E6 0%, #1A88B8 68%, #12618C 84%, #E8C580 84%, #DAB062 100%)',
    border: '#25A1C8',
    textColor: '#FFFFFF',
    subText: '#D6F7FF',
    cardBg: 'rgba(255,255,255,0.92)',
    cardActiveBg: '#FFF3BD',
    cardBorder: '#7CE4F7',
    cardActiveBorder: '#FFB82E',
    badgeBg: '#FF7B54',
    badgeText: '#FFFFFF',
  },
  'theme-castle': {
    bg: 'linear-gradient(180deg, #FFA3C6 0%, #FFD4A8 46%, #88D6F7 46%, #62BCEB 80%, #6ACB77 80%, #4FAE5E 100%)',
    border: '#F06595',
    textColor: '#2E1F42',
    subText: '#4F356E',
    cardBg: 'rgba(255,253,248,0.95)',
    cardActiveBg: '#FFE8F4',
    cardBorder: '#FFB3D1',
    cardActiveBorder: '#E64980',
    badgeBg: '#E64980',
    badgeText: '#FFFFFF',
  },
};

export const VisualRiddleScene: React.FC<VisualRiddleSceneProps> = ({
  riddle,
  themeClass,
  countedGroups,
  dealtCount,
  onGroupTap,
  onDealStep,
}) => {
  const st = SCENE_STYLES[themeClass] || SCENE_STYLES['theme-notebook'];
  const isDarkTheme = themeClass === 'theme-space' || themeClass === 'theme-station';

  const renderGroupCardShape = (gIdx: number, isCounted: boolean, order: number, itemsCount: number, isDiv: boolean) => {
    const labelText = isDiv
      ? `${riddle.groupEmoji} (${itemsCount})`
      : isCounted
        ? `✨ ${(order + 1) * riddle.b}`
        : `${riddle.groupEmoji} ${gIdx + 1}`;

    // Custom visual shape per world!
    // 1. Sky Rain Cloud / Cloud shape!
    if (themeClass === 'theme-sky') {
      return (
        <button
          key={gIdx}
          onClick={() => (isDiv ? onDealStep() : onGroupTap(gIdx))}
          style={{
            position: 'relative',
            minWidth: 96,
            padding: '10px 14px 12px',
            borderRadius: '34px 34px 22px 22px',
            background: isCounted ? '#FFF7C2' : '#FFFFFF',
            border: `3px solid ${isCounted ? '#FFB82E' : '#9EDBFF'}`,
            boxShadow: isCounted ? '0 6px 0 #E09C14' : '0 6px 0 rgba(28,117,188,0.22)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 5,
            transform: isCounted ? 'translateY(-4px) scale(1.04)' : 'none',
            transition: 'all 0.2s cubic-bezier(0.34, 1.56, 0.64, 1)',
            color: '#173A5E',
          }}
        >
          <span style={{ fontSize: '0.82rem', fontWeight: 900, background: '#E5F5FF', padding: '2px 9px', borderRadius: 999 }}>
            {labelText}
          </span>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 3, maxWidth: 112, fontSize: itemsCount > 6 ? '1.08rem' : '1.35rem' }}>
            {itemsCount === 0 ? (
              <span style={{ opacity: 0.4, fontSize: '0.82rem' }}>לַחֲצִי לְחַלֵּק</span>
            ) : (
              Array.from({ length: itemsCount }).map((_, i) => <span key={i}>{riddle.emoji}</span>)
            )}
          </div>
        </button>
      );
    }

    // 2. Circus Fire Hoop / Velvet Hat!
    if (themeClass === 'theme-circus') {
      const isHoop = riddle.id === 'w4-2';
      return (
        <button
          key={gIdx}
          onClick={() => (isDiv ? onDealStep() : onGroupTap(gIdx))}
          style={{
            minWidth: 98,
            padding: '10px 12px',
            borderRadius: isHoop ? '50%' : '18px 18px 8px 8px',
            aspectRatio: isHoop ? '1 / 1' : undefined,
            background: isCounted ? '#FFF1B8' : '#FFFDF8',
            border: isHoop
              ? `5px solid ${isCounted ? '#FF4757' : '#FF9F43'}`
              : `3px solid ${isCounted ? '#FF4757' : '#FFD147'}`,
            boxShadow: isHoop
              ? '0 0 16px rgba(255, 130, 30, 0.65)'
              : '0 6px 0 rgba(0,0,0,0.28)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 4,
            transform: isCounted ? 'scale(1.06)' : 'none',
            transition: 'all 0.2s cubic-bezier(0.34, 1.56, 0.64, 1)',
            color: '#2B1F2E',
          }}
        >
          <span
            style={{
              fontSize: '0.8rem',
              fontWeight: 900,
              background: isCounted ? '#EF4D56' : '#252E52',
              color: '#FFFFFF',
              padding: '2px 9px',
              borderRadius: 999,
            }}
          >
            {labelText}
          </span>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 2, maxWidth: 105, fontSize: itemsCount > 6 ? '1rem' : '1.3rem' }}>
            {itemsCount === 0 ? (
              <span style={{ opacity: 0.45, fontSize: '0.8rem' }}>🎩 רֵיק</span>
            ) : (
              Array.from({ length: itemsCount }).map((_, i) => <span key={i}>{riddle.emoji}</span>)
            )}
          </div>
        </button>
      );
    }

    // 3. Space Glowing Pod / Orbiting Planet!
    if (isDarkTheme) {
      return (
        <button
          key={gIdx}
          onClick={() => (isDiv ? onDealStep() : onGroupTap(gIdx))}
          style={{
            minWidth: 94,
            padding: '10px 12px',
            borderRadius: 24,
            background: isCounted ? st.cardActiveBg : st.cardBg,
            border: `3px solid ${isCounted ? st.cardActiveBorder : st.cardBorder}`,
            boxShadow: isCounted
              ? '0 0 18px rgba(255, 209, 71, 0.55)'
              : '0 4px 14px rgba(0,0,0,0.35)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 5,
            transform: isCounted ? 'scale(1.06)' : 'none',
            transition: 'all 0.2s cubic-bezier(0.34, 1.56, 0.64, 1)',
            color: '#FFFFFF',
          }}
        >
          <span
            style={{
              fontSize: '0.8rem',
              fontWeight: 900,
              background: isCounted ? '#FFD147' : 'rgba(255,255,255,0.16)',
              color: isCounted ? '#241B00' : '#E2EEFF',
              padding: '2px 9px',
              borderRadius: 999,
            }}
          >
            {labelText}
          </span>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 3, maxWidth: 112, fontSize: itemsCount > 6 ? '1.05rem' : '1.35rem' }}>
            {itemsCount === 0 ? (
              <span style={{ opacity: 0.55, fontSize: '0.8rem' }}>🛸 מְחַכֶּה</span>
            ) : (
              Array.from({ length: itemsCount }).map((_, i) => <span key={i}>{riddle.emoji}</span>)
            )}
          </div>
        </button>
      );
    }

    // 4. Ocean Bubble / Shell Pod!
    if (themeClass === 'theme-ocean') {
      return (
        <button
          key={gIdx}
          onClick={() => (isDiv ? onDealStep() : onGroupTap(gIdx))}
          style={{
            minWidth: 94,
            padding: '10px 12px',
            borderRadius: '28px 28px 34px 34px',
            background: isCounted
              ? 'radial-gradient(circle at 30% 25%, #FFFFFF 0%, #FFF3B0 100%)'
              : 'radial-gradient(circle at 30% 25%, #FFFFFF 0%, #D9F7FF 100%)',
            border: `3px solid ${isCounted ? '#FFB82E' : '#8BE8F8'}`,
            boxShadow: '0 6px 0 rgba(12, 74, 110, 0.24)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 5,
            transform: isCounted ? 'translateY(-4px) scale(1.05)' : 'none',
            transition: 'all 0.2s cubic-bezier(0.34, 1.56, 0.64, 1)',
            color: '#10496B',
          }}
        >
          <span style={{ fontSize: '0.8rem', fontWeight: 900, background: '#0E7490', color: '#FFFFFF', padding: '2px 9px', borderRadius: 999 }}>
            {labelText}
          </span>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 3, maxWidth: 110, fontSize: itemsCount > 6 ? '1.05rem' : '1.32rem' }}>
            {itemsCount === 0 ? (
              <span style={{ opacity: 0.45, fontSize: '0.8rem' }}>🐚 רֵיק</span>
            ) : (
              Array.from({ length: itemsCount }).map((_, i) => <span key={i}>{riddle.emoji}</span>)
            )}
          </div>
        </button>
      );
    }

    // 5. Notebook with red grouping bracket underneath (just like Photo 2!)
    if (themeClass === 'theme-notebook') {
      return (
        <button
          key={gIdx}
          onClick={() => (isDiv ? onDealStep() : onGroupTap(gIdx))}
          style={{
            minWidth: 92,
            padding: '10px 12px 8px',
            borderRadius: 16,
            background: isCounted ? '#FFF6D1' : '#FFFFFF',
            border: `2.5px solid ${isCounted ? '#EF4D56' : '#8EBBE0'}`,
            borderBottom: `6px solid ${isCounted ? '#EF4D56' : '#1C75BC'}`,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 5,
            transform: isCounted ? 'scale(1.05)' : 'none',
            transition: 'all 0.18s ease',
            color: '#24344D',
          }}
        >
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 3, maxWidth: 108, fontSize: '1.4rem' }}>
            {itemsCount === 0 ? (
              <span style={{ opacity: 0.4, fontSize: '0.82rem' }}>רֵיק</span>
            ) : (
              Array.from({ length: itemsCount }).map((_, i) => <span key={i}>{riddle.emoji}</span>)
            )}
          </div>
          <span
            style={{
              fontSize: '0.82rem',
              fontWeight: 900,
              color: isCounted ? '#C42B37' : '#1C75BC',
              borderTop: '2px dashed #C7D9EB',
              paddingTop: 3,
              width: '100%',
              textAlign: 'center',
            }}
          >
            {labelText}
          </span>
        </button>
      );
    }

    // 6. Forest & Magic Castle cozy illustrated cards
    return (
      <button
        key={gIdx}
        onClick={() => (isDiv ? onDealStep() : onGroupTap(gIdx))}
        style={{
          minWidth: 94,
          padding: '10px 12px',
          borderRadius: themeClass === 'theme-castle' ? '26px 26px 14px 14px' : 20,
          background: isCounted ? st.cardActiveBg : st.cardBg,
          border: `3px solid ${isCounted ? st.cardActiveBorder : st.cardBorder}`,
          boxShadow: '0 6px 0 rgba(36,33,46,0.12)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 5,
          transform: isCounted ? 'scale(1.05)' : 'none',
          transition: 'all 0.2s cubic-bezier(0.34, 1.56, 0.64, 1)',
          color: '#24212E',
        }}
      >
        <span
          style={{
            fontSize: '0.8rem',
            fontWeight: 900,
            background: isCounted ? st.badgeBg : 'rgba(0,0,0,0.07)',
            color: isCounted ? st.badgeText : '#4D3F31',
            padding: '2px 9px',
            borderRadius: 999,
          }}
        >
          {labelText}
        </span>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 3, maxWidth: 110, fontSize: itemsCount > 6 ? '1.08rem' : '1.35rem' }}>
          {itemsCount === 0 ? (
            <span style={{ opacity: 0.45, fontSize: '0.82rem' }}>רֵיק</span>
          ) : (
            Array.from({ length: itemsCount }).map((_, i) => <span key={i}>{riddle.emoji}</span>)
          )}
        </div>
      </button>
    );
  };

  return (
    <div
      style={{
        background: st.bg,
        border: `3px solid ${st.border}`,
        borderRadius: 24,
        padding: 15,
        margin: '12px 0',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Top Interactive Bar */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 8,
          marginBottom: 12,
          color: st.textColor,
        }}
      >
        {riddle.op === 'mul' ? (
          <>
            <span style={{ fontSize: '0.92rem', fontWeight: 900, background: isDarkTheme ? 'rgba(0,0,0,0.35)' : 'rgba(255,255,255,0.78)', padding: '4px 12px', borderRadius: 999 }}>
              👆 לַחֲצִי עַל כָּל {riddle.groupEmoji} לִסְפֹּר בִּקְפִיצוֹת שֶׁל {riddle.b}!
            </span>
            {countedGroups.length > 0 && (
              <span
                style={{
                  background: st.badgeBg,
                  color: st.badgeText,
                  padding: '4px 13px',
                  borderRadius: 999,
                  fontWeight: 900,
                  fontSize: '0.92rem',
                }}
              >
                סָפַרְתְּ: {countedGroups.length * riddle.b} ✨
              </span>
            )}
          </>
        ) : (
          <>
            <span style={{ fontSize: '0.94rem', fontWeight: 900, background: isDarkTheme ? 'rgba(0,0,0,0.35)' : 'rgba(255,255,255,0.82)', padding: '5px 12px', borderRadius: 999 }}>
              נִשְׁאֲרוּ לַחֲלֻקָּה: <strong>{riddle.a - dealtCount}</strong> {riddle.emoji}
            </span>
            <button
              className="btn-tactile btn-sun"
              style={{ minHeight: 40, padding: '6px 14px', fontSize: '0.9rem' }}
              onClick={onDealStep}
            >
              {dealtCount < riddle.a ? '🪄 חַלְּקִי סִבּוּב (+1 לְכָל אֶחָד)' : '🔄 חַלְּקִי שׁוּב'}
            </button>
          </>
        )}
      </div>

      {/* Groups / Bowls */}
      <div className="groups-grid">
        {riddle.op === 'mul'
          ? Array.from({ length: riddle.a }).map((_, gIdx) => {
              const isCounted = countedGroups.includes(gIdx);
              const order = countedGroups.indexOf(gIdx);
              return renderGroupCardShape(gIdx, isCounted, order, riddle.b, false);
            })
          : Array.from({ length: riddle.b }).map((_, gIdx) => {
              const perGroup = Math.floor(dealtCount / riddle.b);
              return renderGroupCardShape(gIdx, dealtCount === riddle.a, gIdx, perGroup, true);
            })}
      </div>
    </div>
  );
};

// Styled themed answer buttons (planets in space, clouds in sky, bubbles in ocean, circus tickets in circus!)
export function getThemedAnswerBtnStyle(themeClass: string, idx: number, isWrong: boolean): React.CSSProperties {
  if (isWrong) return {};
  if (themeClass === 'theme-space' || themeClass === 'theme-station') {
    const planetColors = [
      'linear-gradient(135deg, #FF7B54 0%, #FFB26B 100%)',
      'linear-gradient(135deg, #4361EE 0%, #4CC9F0 100%)',
      'linear-gradient(135deg, #F72585 0%, #FF85A1 100%)',
      'linear-gradient(135deg, #2EC4B6 0%, #80ED99 100%)',
    ];
    return {
      borderRadius: 999,
      background: planetColors[idx % 4],
      color: '#FFFFFF',
      border: '3px solid rgba(255,255,255,0.75)',
      boxShadow: '0 6px 0 rgba(16, 21, 43, 0.38)',
      textShadow: '0 2px 0 rgba(0,0,0,0.22)',
    };
  }
  if (themeClass === 'theme-sky' || themeClass === 'theme-ocean') {
    return {
      borderRadius: '36px 36px 26px 26px',
      background: 'linear-gradient(180deg, #FFFFFF 0%, #E6F6FF 100%)',
      border: '3px solid #6CC7F5',
      boxShadow: '0 6px 0 #379BD4',
      color: '#12406A',
    };
  }
  if (themeClass === 'theme-circus') {
    return {
      borderRadius: 16,
      background: 'linear-gradient(180deg, #FFF5CC 0%, #FFE082 100%)',
      border: '3px dashed #EF4D56',
      boxShadow: '0 6px 0 #C4323D',
      color: '#5C161D',
    };
  }
  if (themeClass === 'theme-castle') {
    return {
      borderRadius: '26px 26px 14px 14px',
      background: 'linear-gradient(180deg, #FFF0F6 0%, #FFD6E7 100%)',
      border: '3px solid #F06595',
      boxShadow: '0 6px 0 #C23D6E',
      color: '#63173B',
    };
  }
  return {};
}
