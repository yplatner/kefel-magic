import React, { useState } from 'react';
import type { FlapRiddle, WorldConfig } from '../data/gameData';
import type { MonsterAccessory, MonsterPalette } from '../utils/storage';
import { NineFingerTrick, WorldBackdropDecor } from './StoryArt';
import { FlapModal } from './FlapModal';
import { TEACH_LULU_BY_WORLD, TeachLuluModal } from './TeachLuluModal';
import { EndlessJourney } from './EndlessJourney';
import { playFlapOpen, playStickerUnlock, playTap, playVoice } from '../utils/sound';

const WORLD_EASTER_EGGS: Record<string, { emoji: string; label: string; foundMsg: string }> = {
  'world-intro': { emoji: '🦔', label: 'קִפּוֹד מִסְתַּתֵּר!', foundMsg: 'מָצָאת אֶת הַקִּפּוֹד מֵהַכְּרִיכָה עִם הָעֶפְרוֹנוֹת! +2 כּוֹכָבִים!' },
  'world-2': { emoji: '🌈', label: 'עֲנַן קֶשֶׁת סוֹדִי!', foundMsg: 'וָאוּ! הַקֶּשֶׁת הַסּוֹדִית בַּשָּׁמַיִם הִתְגַּלְּתָה! +2 כּוֹכָבִים!' },
  'world-3': { emoji: '🧚', label: 'פֵיַת הַיַּעַר!', foundMsg: 'פֵיַת הַיַּעַר מְפַזֶּרֶת אַבְקַת קֶסֶם! +2 כּוֹכָבִים!' },
  'world-4': { emoji: '🐰', label: 'אַרְנָב קוֹסֵם!', foundMsg: 'אָבְּרָא-קָדָבְּרָא! מָצָאת אֶת הָאַרְנָב הַמִּסְתַּתֵּר בַּקִּרְקָס! +2 כּוֹכָבִים!' },
  'world-5': { emoji: '🛸', label: 'חַלָּלִית חַיְזָרִים!', foundMsg: 'בִּיפּ בּוּפּ! חַיְזָרִים חֲמוּדִים שׁוֹלְחִים לָךְ דָּ״שׁ מֵהֶחָלָל! +2 כּוֹכָבִים!' },
  'world-6': { emoji: '👩‍🚀', label: 'אַסְטְרוֹנָאוּטִית רוֹקֶדֶת!', foundMsg: 'שִׁגּוּר עַל-קֶסֶם! הָאַסְטְרוֹנָאוּטִית מְרִיעָה לָךְ! +2 כּוֹכָבִים!' },
  'world-78': { emoji: '🐚', label: 'צִדְפַת הַפְּנִינָה!', foundMsg: 'אוֹצַר הַמְּצוּלוֹת נִפְתַּח עִם פְּנִינָה נוֹצֶצֶת! +2 כּוֹכָבִים!' },
  'world-910': { emoji: '🦄', label: 'חַד-קֶרֶן מִסְתַּתֵּר!', foundMsg: 'מָצָאת אֶת חַד-הַקֶּרֶן הַסּוֹדִי שֶׁל הָאַרְמוֹן! +2 כּוֹכָבִים!' },
};

interface WorldSpreadViewProps {
  world: WorldConfig;
  solvedFlaps: string[];
  foundEasterEggs: string[];
  teachLuluSolved: string[];
  monsterColor: MonsterPalette;
  monsterAccessory: MonsterAccessory;
  onSolveFlap: (riddle: FlapRiddle, world: WorldConfig, firstTry: boolean) => void;
  onTwinBonus: () => void;
  onSolveTeachLulu: (worldId: string) => void;
  onEndlessSolve: (q: { op: 'mul' | 'div'; a: number; b: number; answer: number; firstTry: boolean; isTeachLulu?: boolean }) => void;
  onFindEasterEgg: (worldId: string, message: string) => void;
  onBack: () => void;
}

export const WorldSpreadView: React.FC<WorldSpreadViewProps> = ({
  world,
  solvedFlaps,
  foundEasterEggs,
  teachLuluSolved,
  monsterColor,
  monsterAccessory,
  onSolveFlap,
  onTwinBonus,
  onSolveTeachLulu,
  onEndlessSolve,
  onFindEasterEgg,
  onBack,
}) => {
  const [filterOp, setFilterOp] = useState<'all' | 'mul' | 'div'>('all');
  const [activeRiddle, setActiveRiddle] = useState<FlapRiddle | null>(null);
  const [teachOpen, setTeachOpen] = useState(false);
  const [endlessInWorld, setEndlessInWorld] = useState(false);
  const [tipOpen, setTipOpen] = useState(false);
  const [selectedTableRow, setSelectedTableRow] = useState<number>(3);
  const [activeTable, setActiveTable] = useState<number>(world.tableNum === 0 ? 3 : world.tableNum);
  const [eggBurst, setEggBurst] = useState(false);

  const visibleFlaps = world.flaps.filter((f) => (filterOp === 'all' ? true : f.op === filterOp));
  const solvedInWorld = world.flaps.filter((f) => solvedFlaps.includes(f.id)).length;
  const egg = WORLD_EASTER_EGGS[world.id];
  const eggFound = foundEasterEggs.includes(world.id);
  const teachChallenge = TEACH_LULU_BY_WORLD[world.id];
  const isTeachDone = teachLuluSolved.includes(world.id);

  const worldTables =
    world.tableNum === 0
      ? [2, 3]
      : world.secondaryTable
        ? [world.tableNum, world.secondaryTable]
        : [world.tableNum];

  if (endlessInWorld) {
    return (
      <EndlessJourney
        initialTables={worldTables}
        titleOverride={`${world.worldEmoji} שְׁלָבִים אֵינְסוֹפִיִּים בְּ${world.title}`}
        monsterColor={monsterColor}
        monsterAccessory={monsterAccessory}
        onSolveQuestion={onEndlessSolve}
        onBack={() => setEndlessInWorld(false)}
      />
    );
  }

  return (
    <div>
      <div className={`world-spread ${world.themeClass}`}>
        <WorldBackdropDecor themeClass={world.themeClass} />

        {/* Header */}
        <div className="spread-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            <button
              className="btn-tactile btn-paper"
              style={{ minHeight: 46, padding: '8px 16px', fontSize: '0.96rem' }}
              onClick={() => {
                playTap();
                onBack();
              }}
            >
              ➜ חֲזָרָה לָעוֹלָמוֹת
            </button>
            <div>
              <h1 style={{ margin: 0, fontSize: 'clamp(1.45rem, 3vw, 2.05rem)', fontWeight: 900 }}>
                {world.worldEmoji} {world.title}
              </h1>
              <div style={{ fontSize: '0.98rem', fontWeight: 700, opacity: 0.92 }}>
                {world.subtitle} ({solvedInWorld}/{world.flaps.length} לְשׁוֹנִיּוֹת נִפְתְּחוּ ⭐)
              </div>
            </div>
          </div>

          {/* Operation Filter + Hidden Easter Egg Surprise */}
          <div className="spread-controls">
            {egg && (
              <button
                onClick={() => {
                  setEggBurst(true);
                  playStickerUnlock();
                  playVoice(`egg-${world.id}`);
                  onFindEasterEgg(world.id, egg.foundMsg);
                  setTimeout(() => setEggBurst(false), 1200);
                }}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '8px 14px',
                  borderRadius: 999,
                  background: eggFound ? 'rgba(255,244,200,0.95)' : 'rgba(255,255,255,0.88)',
                  color: '#3A2600',
                  fontWeight: 900,
                  fontSize: '0.9rem',
                  border: '2px solid #FFD147',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.16)',
                  transform: eggBurst ? 'scale(1.18) rotate(-6deg)' : 'scale(1)',
                  transition: 'transform 0.2s ease',
                }}
                className={!eggFound ? 'anim-float' : ''}
                title="הפתעה סודית בעמוד!"
              >
                <span style={{ fontSize: '1.35rem' }}>{egg.emoji}</span>
                <span>{eggFound ? 'הַפְתָּעָה נִמְצְאָה! ✨' : 'מַשֶּׁהוּ מְנַצְנֵץ...'}</span>
              </button>
            )}

            <div className="op-pill-group" role="tablist" aria-label="סינון סוג תרגילים">
              <button
                className={`op-pill ${filterOp === 'all' ? 'active' : ''}`}
                onClick={() => {
                  playTap();
                  setFilterOp('all');
                }}
              >
                הַכֹּל (× ו-÷)
              </button>
              <button
                className={`op-pill ${filterOp === 'mul' ? 'active' : ''}`}
                onClick={() => {
                  playTap();
                  setFilterOp('mul');
                }}
              >
                כֶּפֶל ×
              </button>
              <button
                className={`op-pill ${filterOp === 'div' ? 'active' : ''}`}
                onClick={() => {
                  playTap();
                  setFilterOp('div');
                }}
              >
                חִלּוּק ÷
              </button>
            </div>
          </div>
        </div>

        {/* Main Spread Layout */}
        <div className="spread-layout">
          <div>
            <div className="flaps-grid">
              {visibleFlaps.map((flap) => {
                const isSolved = solvedFlaps.includes(flap.id);
                return (
                  <div key={flap.id} className="flap-card-wrap">
                    <div
                      className={`flap-card ${isSolved ? 'solved' : ''}`}
                      onClick={() => {
                        playFlapOpen();
                        setActiveRiddle(flap);
                      }}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          playFlapOpen();
                          setActiveRiddle(flap);
                        }
                      }}
                    >
                      <div className="flap-underside">
                        <div style={{ fontSize: '2.1rem', lineHeight: 1 }}>
                          {flap.groupEmoji} {flap.emoji}
                        </div>
                        <div className="flap-equation-ltr" style={{ fontSize: '1.65rem', color: '#1B7B4A' }}>
                          {flap.op === 'mul'
                            ? `${flap.a} × ${flap.b} = ${flap.answer}`
                            : `${flap.a} ÷ ${flap.b} = ${flap.answer}`}
                        </div>
                        <div style={{ fontWeight: 800, fontSize: '0.9rem', color: '#5D4000' }}>
                          {flap.answer} {flap.unitLabel} ⭐
                        </div>
                        <span style={{ fontSize: '0.78rem', fontWeight: 700, color: '#8A6518' }}>
                          לַחֲצִי לְשַׂחֵק שׁוּב
                        </span>
                      </div>

                      <div className="flap-cover">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span className={`flap-tag ${flap.op}`}>
                            {flap.op === 'mul' ? '✖️ כֶּפֶל' : '➗ חִלּוּק'}
                          </span>
                          <span style={{ fontSize: '1.7rem' }}>
                            {flap.groupEmoji}
                            {flap.emoji}
                          </span>
                        </div>

                        <div>
                          <div style={{ fontWeight: 900, fontSize: '1.08rem', marginBottom: 4 }}>
                            {flap.shortTitle}
                          </div>
                          <div style={{ fontSize: '0.9rem', lineHeight: 1.4, color: '#545066' }}>
                            {flap.question}
                          </div>
                        </div>

                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            marginTop: 4,
                          }}
                        >
                          <span
                            className="flap-equation-ltr"
                            style={{
                              background: '#FFF2CC',
                              padding: '3px 10px',
                              borderRadius: 10,
                              fontSize: '1rem',
                              color: '#4F3400',
                            }}
                          >
                            {flap.op === 'mul' ? `${flap.a} × ${flap.b} = ?` : `${flap.a} ÷ ${flap.b} = ?`}
                          </span>
                          <span style={{ fontSize: '0.84rem', fontWeight: 900, color: '#D86C00' }}>
                            הָרִימִי 👆
                          </span>
                        </div>
                        <div className="flap-peel-tab" />
                      </div>
                    </div>
                  </div>
                );
              })}

              {/* WOVEN "TEACH LULU!" CARD RIGHT AMONG THE FLAPS! */}
              {teachChallenge && (
                <button
                  onClick={() => {
                    playFlapOpen();
                    setTeachOpen(true);
                  }}
                  style={{
                    minHeight: 190,
                    borderRadius: 24,
                    padding: 16,
                    background: isTeachDone
                      ? 'linear-gradient(135deg, #E8FBF1 0%, #FFF7D6 100%)'
                      : 'linear-gradient(135deg, #FFF3CC 0%, #FFE082 100%)',
                    color: '#3E2500',
                    border: `3px solid ${isTeachDone ? '#2BB673' : '#FFAE19'}`,
                    boxShadow: '0 8px 0 rgba(0,0,0,0.16)',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    textAlign: 'right',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                    <span
                      style={{
                        background: '#FFFFFF',
                        padding: '4px 10px',
                        borderRadius: 999,
                        fontWeight: 900,
                        fontSize: '0.8rem',
                        color: '#995400',
                      }}
                    >
                      🐣 אַתְּ הַמּוֹרָה!
                    </span>
                    <span style={{ fontSize: '1.8rem' }}>{isTeachDone ? '🏆' : '👾❓'}</span>
                  </div>
                  <div>
                    <div style={{ fontWeight: 900, fontSize: '1.12rem', marginBottom: 4 }}>
                      {isTeachDone ? 'תִּקַּנְתְּ אֶת לוּלוּ! ⭐' : 'לוּלוּ מְבֻלְבֶּלֶת — עִזְרִי לָהּ!'}
                    </div>
                    <div style={{ fontSize: '0.88rem', fontWeight: 700, opacity: 0.9 }}>
                      {isTeachDone
                        ? 'כָּל הַכָּבוֹד! לַחֲצִי כְּדֵי לְשַׂחֵק שׁוּב.'
                        : 'לוּלוּ עָשְׂתָה טָעוּת מַצְחִיקָה — בּוֹאִי לְתַקֵּן אוֹתָהּ וְלִזְכּוֹת בְּ-+2 ⭐!'}
                    </div>
                  </div>
                  <div style={{ fontWeight: 900, fontSize: '0.9rem', color: '#B35900' }}>
                    {isTeachDone ? 'שַׂחֲקִי שׁוּב ➜' : 'תַּקְּנִי אֶת לוּלוּ! 👆'}
                  </div>
                </button>
              )}
            </div>

            {/* INFINITE ESCALATING LEVELS RIGHT INSIDE THIS WORLD! */}
            <div style={{ marginTop: 14, display: 'flex', flexWrap: 'wrap', gap: 10 }}>
              <button
                className="btn-tactile btn-coral"
                style={{ flex: 1, minWidth: 240 }}
                onClick={() => {
                  playTap();
                  setEndlessInWorld(true);
                }}
              >
                ⚡ מַמְשִׁיכִים לִשְׁלָבִים אֵינְסוֹפִיִּים בָּעוֹלָם הַזֶּה! (עוֹלֶה בָּרָמָה 🚀)
              </button>
            </div>

            {/* Secret Tip Flap */}
            <div
              className="secret-tip-flap"
              onClick={() => {
                playFlapOpen();
                const next = !tipOpen;
                setTipOpen(next);
                if (next) playVoice(`tip-${world.id}`);
              }}
              role="button"
              tabIndex={0}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                <strong style={{ fontSize: '1.05rem' }}>
                  {tipOpen ? '🔓' : '🔒'} {world.secretTipTitle}
                </strong>
                <span style={{ fontWeight: 900, fontSize: '0.9rem' }}>{tipOpen ? 'סִגְרִי ▲' : 'פִּתְחִי ▼'}</span>
              </div>
              {tipOpen && (
                <p style={{ margin: '10px 0 0', fontSize: '1rem', lineHeight: 1.55, fontWeight: 700 }}>
                  ✨ {world.secretTipBody}
                </p>
              )}
            </div>

            {world.id === 'world-910' && <NineFingerTrick />}
          </div>

          {/* Interactive Book Reference Strip */}
          <aside className="table-strip-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 900 }}>
                📋 לוּחַ שֶׁל {activeTable}
              </h3>
              {world.secondaryTable && (
                <div style={{ display: 'flex', gap: 4 }}>
                  {[world.tableNum, world.secondaryTable].map((t) => (
                    <button
                      key={t}
                      onClick={() => {
                        playTap();
                        setActiveTable(t);
                      }}
                      style={{
                        padding: '4px 10px',
                        borderRadius: 10,
                        fontWeight: 900,
                        background: activeTable === t ? '#EF4D56' : '#F3E8D8',
                        color: activeTable === t ? '#FFFFFF' : '#24212E',
                      }}
                    >
                      ×{t}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {world.commutativityUpTo && (
              <div
                style={{
                  background: '#E7FAEF',
                  border: '2px solid #2BB673',
                  borderRadius: 14,
                  padding: '6px 10px',
                  fontSize: '0.84rem',
                  fontWeight: 800,
                  color: '#176E41',
                  marginBottom: 8,
                }}
              >
                💚 מִ-1 עַד {world.commutativityUpTo} — אֶת כָּל זֶה אַתְּ כְּבָר יוֹדַעַת!
              </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
              {Array.from({ length: 10 }, (_, idx) => {
                const n = idx + 1;
                const prod = n * activeTable;
                const isKnown = Boolean(world.commutativityUpTo && n <= world.commutativityUpTo);
                const isSelected = selectedTableRow === n;
                return (
                  <button
                    key={n}
                    className={`table-strip-row ${isKnown ? 'already-known' : ''} ${isSelected ? 'selected-row' : ''}`}
                    onClick={() => {
                      playTap();
                      setSelectedTableRow(n);
                    }}
                  >
                    <span>
                      {n} × {activeTable} = <strong>{prod}</strong>
                    </span>
                    <span style={{ fontSize: '0.78rem', color: '#545066' }}>
                      {prod} ÷ {activeTable} = {n}
                    </span>
                  </button>
                );
              })}
            </div>

            <div
              style={{
                marginTop: 10,
                padding: 10,
                borderRadius: 16,
                background: '#FFF7E6',
                border: '2px solid #F2D8A7',
                textAlign: 'center',
              }}
            >
              <div style={{ fontSize: '0.84rem', fontWeight: 800, color: '#6E4C1B', marginBottom: 6 }}>
                תְּמוּנַת הַתַּרְגִּיל ({selectedTableRow} קְבוּצוֹת שֶׁל {activeTable}):
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 3, alignItems: 'center' }}>
                {Array.from({ length: Math.min(selectedTableRow, 6) }).map((_, r) => (
                  <div key={r} style={{ display: 'flex', gap: 3 }}>
                    {Array.from({ length: activeTable }).map((__, c) => (
                      <span
                        key={c}
                        style={{
                          width: 11,
                          height: 11,
                          borderRadius: '50%',
                          background: r % 2 === 0 ? '#EF4D56' : '#248EE0',
                          display: 'inline-block',
                        }}
                      />
                    ))}
                  </div>
                ))}
                {selectedTableRow > 6 && (
                  <span style={{ fontSize: '0.78rem', fontWeight: 800, color: '#7A644B' }}>
                    + עוֹד {selectedTableRow - 6} שׁוּרוֹת ({selectedTableRow * activeTable} בַּסַּךְ הַכֹּל!)
                  </span>
                )}
              </div>
            </div>
          </aside>
        </div>
      </div>

      {activeRiddle && (
        <FlapModal
          riddle={activeRiddle}
          themeClass={world.themeClass}
          worldDifficultyTier={world.tableNum >= 4 ? 2 : 1}
          alreadySolved={solvedFlaps.includes(activeRiddle.id)}
          monsterColor={monsterColor}
          monsterAccessory={monsterAccessory}
          onSolved={(r, firstTry) => onSolveFlap(r, world, firstTry)}
          onTwinBonus={onTwinBonus}
          onClose={() => setActiveRiddle(null)}
        />
      )}

      {teachOpen && teachChallenge && (
        <TeachLuluModal
          challenge={teachChallenge}
          monsterColor={monsterColor}
          monsterAccessory={monsterAccessory}
          onComplete={() => onSolveTeachLulu(world.id)}
          onClose={() => setTeachOpen(false)}
        />
      )}
    </div>
  );
};
