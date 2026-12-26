import { WORLDS } from '../data/gameData';
import type { Scene3DKind } from '../components/Scene3DCanvas';
import { TEACH_LULU_BY_WORLD } from '../components/TeachLuluModal';
import { generateProgressiveChallenge } from './challengeGenerator';

export interface JourneyStage {
  index: number;
  id: string;
  worldId: string;
  worldName: string;
  worldEmoji: string;
  accentColor: string;
  mode: 'question' | 'teach-lulu';
  op: 'add' | 'sub' | 'mul' | 'div';
  a: number;
  b: number;
  answer: number;
  equationDisplay: string;
  questionText: string;
  contextCaption: string;
  strategyLine: string;
  celebrationText: string;
  voiceQuestionKey?: string;
  voiceHintKey?: string;
  voiceWinKey?: string;
  scene3d: Scene3DKind;
  frogHiddenIndex?: number;
  splitAnchorA?: number;
  choices: number[];
  // For Teach-Lulu stages
  teachOptions?: { label: string; isCorrect: boolean }[];
  teachGuide?: string;
  // Twin bonus (for mul/div)
  twinQuestion?: string;
  twinAnswer?: number;
  twinChoices?: number[];
}

export interface ChapterJump {
  label: string;
  emoji: string;
  startIndex: number;
  color: string;
}

function getWorldScene3D(worldId: string, riddleId: string, op: 'mul' | 'div'): Scene3DKind {
  // Exact 1-to-1 match between EVERY riddle's story subject and its 3D scene!
  const EXACT_MAP: Record<string, Scene3DKind> = {
    'intro-1': 'ops-mul',          // 3 baskets of 3 apples
    'intro-2': 'soccer-balls',     // 5 rows of 2 soccer balls
    'intro-3': 'ops-div',          // 12 ÷ 3
    'intro-4': 'ops-div',          // 8 ÷ 2
    'w2-1': 'sky-clouds',          // 2 rain clouds × 8 drops
    'w2-2': 'sky-butterflies',     // 5 butterflies × 2 wings!
    'w2-3': 'sky-balloons',        // 2 hot air balloons × 7 kids!
    'w2-4': 'sky-clouds',          // 12 ÷ 2 birds on trees (uses exact div trays on sky bg)
    'w2-5': 'sky-balloons',        // 18 ÷ 2 kites
    'w3-1': 'forest-groups',       // 4 kittens × 3 yarn balls
    'w3-2': 'forest-clovers',      // 6 clovers × 3 leaves!
    'w3-3': 'forest-nests',        // 7 nests × 3 blue eggs!
    'w3-4': 'forest-groups',       // 15 ÷ 3 acorns
    'w3-5': 'forest-groups',       // 24 ÷ 3 mushrooms
    'w4-1': 'circus-hoops',        // 3 trainers × 4 lions
    'w4-2': 'circus-hoops',        // 4 fire hoops × 8 tigers!
    'w4-3': 'circus-weights',      // 5 acrobats × 4 weights!
    'w4-4': 'circus-hoops',        // 20 ÷ 4 rabbits
    'w4-5': 'circus-hoops',        // 28 ÷ 4 balls
    'w5-1': 'space-stars',         // 8 5-pointed stars!
    'w5-2': 'space-fuel',          // 5 fuel tanks × 6 liters!
    'w5-3': 'space-rockets',       // 5 rockets × 3 windows!
    'w5-4': 'space-rockets',       // 25 ÷ 5 moon rocks
    'w5-5': 'space-rockets',       // 35 ÷ 5 astronauts
    'w6-1': 'solar-station',       // 6 space stations × 6 solar panels!
    'w6-2': 'solar-station',       // 9 space stations × 6 solar panels!
    'w6-3': 'space-ufos',          // 7 UFOs × 6 aliens!
    'w6-4': 'space-ufos',          // 24 ÷ 6 crystals
    'w6-5': 'space-stars',         // 48 ÷ 6 stars
    'w78-1': 'ocean-octopuses',    // 3 octopuses × 8 arms!
    'w78-2': 'ocean-pearls',       // 7 clams × 8 pearls!
    'w78-3': 'ocean-fish',         // 7 fish schools × 7 fish!
    'w78-4': 'ocean-octopuses',    // 32 ÷ 8 coins
    'w78-5': 'ocean-pearls',       // 28 ÷ 7 starfish
    'w9-1': 'castle-crowns',       // 4 crowns × 9 diamonds!
    'w9-2': 'castle-gems',         // 7 unicorns × 9 stars!
    'w9-3': 'castle-balloons',     // 8 castle towers × 10 balloons!
    'w9-4': 'castle-crowns',       // 45 ÷ 9 cakes
    'w9-5': 'castle-balloons',     // 60 ÷ 10 flowers
  };
  if (EXACT_MAP[riddleId]) return EXACT_MAP[riddleId];
  if (worldId === 'world-6') return 'solar-station';
  if (worldId === 'world-5') return 'space-rockets';
  if (worldId === 'world-4') return 'circus-hoops';
  if (worldId === 'world-2') return 'sky-butterflies';
  if (worldId === 'world-3') return 'forest-clovers';
  if (worldId === 'world-78') return 'ocean-octopuses';
  if (worldId === 'world-910') return 'castle-crowns';
  return op === 'div' ? 'ops-div' : 'ops-mul';
}

function getShortContextCaption(riddleId: string, worldId: string): string {
  if (riddleId === 'w6-1' || riddleId === 'w6-2') {
    return '☀️ פָּנֶל סוֹלָארִי בְּתַחֲנַת הֶחָלָל הוֹפֵךְ אוֹר שֶׁמֶשׁ לְחַשְׁמַל עֲבוּר הָאַסְטְרוֹנָאוּטִים!';
  }
  if (worldId === 'world-5' || worldId === 'world-6') {
    return '🚀 מְנוֹעֵי הַחֲלָלִית דּוֹחֲפִים אֶשׁ לְאָחוֹר כְּדֵי לְזַנֵּק אֶל הַכּוֹכָבִים!';
  }
  if (riddleId === 'w2-1') {
    return '☁️ טִפּוֹת זְעִירוֹת מִתְחַבְּרוֹת בֶּעָנָן עַד שֶׁיּוֹרֵד גֶּשֶׁם!';
  }
  if (riddleId === 'w2-2') {
    return '🦋 כַּנְפֵי פַּרְפַּר הֵן תָּמִיד זּוּג סִימֶטְרִי — יָמִין וּשְׂמֹאל שָׁוִים בְּדִיּוּק!';
  }
  if (worldId === 'world-2') {
    return '🎈 אֲוִיר חַם קַל יוֹתֵר מֵאֲוִיר קַר, לָכֵן כַּדּוּר פּוֹרֵחַ עוֹלֶה גָּבוֹהַּ לַשָּׁמַיִם!';
  }
  if (worldId === 'world-3') {
    return '☘️ בַּטֶּבַע יֵשׁ הֲמוֹן קְבוּצוֹת שָׁווֹת שֶׁל שְׁלָשׁוֹת — כְּמוֹ עֲלֵי תִּלְתָּן וְקִנִּים!';
  }
  if (worldId === 'world-4') {
    return '🎪 טְרִיק הַקִּרְקָס: כֶּפֶל בְּ-4 זֶה כְּמוֹ לְהַכְפִּיל בְּ-2 פַּעֲמַיִם!';
  }
  if (riddleId === 'w78-2') {
    return '🐚 פְּנִינָה נוֹצֶרֶת כְּשֶׁצִּדְפָה עוֹטֶפֶת גַּרְגִּיר חוֹל קָטָן בִּשְׁכָבוֹת מַבְרִיקוֹת!';
  }
  if (worldId === 'world-78') {
    return '🐙 לִתְמָנוּן יֵשׁ 8 זְרוֹעוֹת גְּמִישׁוֹת וְגַם 3 לְבָבוֹת!';
  }
  if (worldId === 'world-910') {
    return '💎 יַהֲלוֹמִים מַחְזִירִים אוֹר מֵהֲמוֹן פֵּאוֹת וְיוֹצְרִים נִצְנוּץ קֶשֶׁת!';
  }
  return '🧺 סִדּוּר בִּקְבוּצוֹת שָׁווֹת עוֹזֵר לְחַשֵּׁב מַהֵר בְּלִי לִסְפֹּר אֶחָד-אֶחָד!';
}

function makeTwin(op: 'mul' | 'div', a: number, b: number, answer: number) {
  const twinQuestion = op === 'mul' ? `${answer} ÷ ${a} = ?` : `${answer} × ${b} = ?`;
  const twinAnswer = op === 'mul' ? b : a;
  const twinChoices = Array.from(
    new Set([twinAnswer, op === 'mul' ? a : b, twinAnswer + (op === 'mul' ? 2 : b)])
  )
    .slice(0, 3)
    .sort((x, y) => x - y);
  return { twinQuestion, twinAnswer, twinChoices };
}

// Build the handcrafted opening stages (4-ops intro + all 8 worlds + Teach-Lulu woven in!)
const HANDCRAFTED_STAGES: JourneyStage[] = [];
export const CHAPTER_JUMPS: ChapterJump[] = [];

// Chapter 0: 4 Operations 3D Discovery (➕ ➖ ✖️ ➗)
CHAPTER_JUMPS.push({ label: '➕➖✖️➗ הֶבְדֵּל', emoji: '🔍', startIndex: 0, color: '#2BB673' });

HANDCRAFTED_STAGES.push(
  {
    index: 0,
    id: 'intro-ops-add',
    worldId: 'world-ops',
    worldName: 'מָה הַהֶבְדֵּל? ➕ ➖ ✖️ ➗',
    worldEmoji: '🔍',
    accentColor: '#2BB673',
    mode: 'question',
    op: 'add',
    a: 4,
    b: 3,
    answer: 7,
    equationDisplay: '4 + 3 = ?',
    questionText: '➕ חִבּוּר: מְצָרְפִים 4 תּוּתִים אֲדֻמִּים וְעוֹד 3 תּוּתִים יְרֻקִּים. כַּמָּה יֵשׁ יַחַד?',
    contextCaption: '➕ בְּחִבּוּר מְצָרְפִים שְׁתֵּי קְבוּצוֹת יַחַד וְהַכַּמּוּת גְּדֵלָה!',
    strategyLine: '4 וְעוֹד 3 זֶה 7!',
    celebrationText: 'נָכוֹן! בְּחִבּוּר מְצָרְפִים יַחַד: 4 + 3 = 7!',
    voiceQuestionKey: 'op-explain-add',
    voiceWinKey: 'praise-0',
    scene3d: 'ops-add',
    choices: [5, 7, 8, 12],
  },
  {
    index: 1,
    id: 'intro-ops-sub',
    worldId: 'world-ops',
    worldName: 'מָה הַהֶבְדֵּל? ➕ ➖ ✖️ ➗',
    worldEmoji: '🔍',
    accentColor: '#EF4D56',
    mode: 'question',
    op: 'sub',
    a: 7,
    b: 3,
    answer: 4,
    equationDisplay: '7 − 3 = ?',
    questionText: '➖ חִסּוּר: הָיוּ 7 כַּדּוּרִים זְהֻבִּים, וְ-3 עָפוּ לְמַעְלָה. כַּמָּה נִשְׁאֲרוּ?',
    contextCaption: '➖ חִסּוּר הוּא הַהֵפֶךְ מֵחִבּוּר — לוֹקְחִים חֵלֶק וְהַכַּמּוּת קְטֵנָה!',
    strategyLine: '7 פָּחוֹת 3 זֶה 4!',
    celebrationText: 'יֹופִי! בְּחִסּוּר מוֹרִידִים חֵלֶק: 7 − 3 = 4!',
    voiceQuestionKey: 'op-explain-sub',
    voiceWinKey: 'praise-1',
    scene3d: 'ops-sub',
    choices: [3, 4, 5, 10],
  },
  {
    index: 2,
    id: 'intro-ops-mul',
    worldId: 'world-ops',
    worldName: 'מָה הַהֶבְדֵּל? ➕ ➖ ✖️ ➗',
    worldEmoji: '🔍',
    accentColor: '#E08E00',
    mode: 'question',
    op: 'mul',
    a: 4,
    b: 3,
    answer: 12,
    equationDisplay: '4 × 3 = ?',
    questionText: '✖️ כֶּפֶל: יֵשׁ 4 מַגָּשִׁים וּבְכָל מַגָּשׁ בְּדִיּוּק 3 תּוּתִים. כַּמָּה יֵשׁ בַּסַּךְ הַכֹּל?',
    contextCaption: '✖️ כֶּפֶל הוּא חִבּוּר מָהִיר שֶׁל קְבוּצוֹת שָׁווֹת: 3 + 3 + 3 + 3 = 4 × 3!',
    strategyLine: 'קְפִיצוֹת שֶׁל 3: 3, 6, 9, 12!',
    celebrationText: 'אַלּוּפָה! כֶּפֶל מְחַבֵּר קְבוּצוֹת שָׁווֹת בְּרֶגַע: 4 × 3 = 12!',
    voiceQuestionKey: 'op-explain-mul',
    voiceWinKey: 'praise-2',
    scene3d: 'ops-mul',
    choices: [7, 9, 12, 15],
    ...makeTwin('mul', 4, 3, 12),
  },
  {
    index: 3,
    id: 'intro-ops-div',
    worldId: 'world-ops',
    worldName: 'מָה הַהֶבְדֵּל? ➕ ➖ ✖️ ➗',
    worldEmoji: '🔍',
    accentColor: '#1C75BC',
    mode: 'question',
    op: 'div',
    a: 12,
    b: 4,
    answer: 3,
    equationDisplay: '12 ÷ 4 = ?',
    questionText: '➗ חִלּוּק: מְחַלְּקִים 12 תּוּתִים בְּשָׁוֶה עַל 4 מַגָּשִׁים. כַּמָּה בְּכָל מַגָּשׁ?',
    contextCaption: '➗ חִלּוּק הוּא הַהֵפֶךְ מִכֶּפֶל — מְחַלְּקִים בְּשָׁוֶה בֵּין חֲבֵרִים!',
    strategyLine: 'שׁוֹאֲלִים בְּכֶפֶל הָפוּךְ: אֵיזֶה מִסְפָּר כָּפוּל 4 שָׁוֶה 12? 3!',
    celebrationText: 'גְּאוֹנָה! 12 ÷ 4 = 3 תּוּתִים בְּכָל מַגָּשׁ!',
    voiceQuestionKey: 'op-explain-div',
    voiceWinKey: 'praise-3',
    scene3d: 'ops-div',
    choices: [2, 3, 4, 6],
    ...makeTwin('div', 12, 4, 3),
  }
);

// Now weave all 8 worlds (flaps + Teach-Lulu at end of each world!) smoothly in sequence!
const WORLD_ACCENTS: Record<string, string> = {
  'world-intro': '#F26B1D',
  'world-2': '#248EE0',
  'world-3': '#2BB673',
  'world-4': '#EF4D56',
  'world-5': '#6C5CE7',
  'world-6': '#0096C7',
  'world-78': '#0077B6',
  'world-910': '#E64980',
};

for (const w of WORLDS) {
  CHAPTER_JUMPS.push({
    label: `${w.badgeText} ${w.title.split(' ')[0]}`,
    emoji: w.worldEmoji,
    startIndex: HANDCRAFTED_STAGES.length,
    color: WORLD_ACCENTS[w.id] || '#EF4D56',
  });

  for (const f of w.flaps) {
    HANDCRAFTED_STAGES.push({
      index: HANDCRAFTED_STAGES.length,
      id: f.id,
      worldId: w.id,
      worldName: w.title,
      worldEmoji: w.worldEmoji,
      accentColor: WORLD_ACCENTS[w.id] || '#EF4D56',
      mode: 'question',
      op: f.op,
      a: f.a,
      b: f.b,
      answer: f.answer,
      equationDisplay: f.op === 'mul' ? `${f.a} × ${f.b} = ?` : `${f.a} ÷ ${f.b} = ?`,
      questionText: f.question,
      contextCaption: getShortContextCaption(f.id, w.id),
      strategyLine: f.hintText,
      celebrationText: f.celebrationText,
      voiceQuestionKey: `q-${f.id}`,
      voiceHintKey: `h-${f.id}`,
      voiceWinKey: `c-${f.id}`,
      scene3d: getWorldScene3D(w.id, f.id, f.op),
      splitAnchorA: 5,
      choices: f.choices,
      ...makeTwin(f.op, f.a, f.b, f.answer),
    });
  }

  // Seamlessly weave "Teach Lulu!" at the end of each world!
  const teach = TEACH_LULU_BY_WORLD[w.id];
  if (teach) {
    HANDCRAFTED_STAGES.push({
      index: HANDCRAFTED_STAGES.length,
      id: `teach-${w.id}`,
      worldId: w.id,
      worldName: w.title,
      worldEmoji: '🐣',
      accentColor: '#E08E00',
      mode: 'teach-lulu',
      op: 'mul',
      a: Math.max(2, w.tableNum || 3),
      b: 3,
      answer: 1,
      equationDisplay: teach.visualBadge,
      questionText: teach.luluMistake,
      contextCaption: '🐣 אַתְּ הַמּוֹרָה שֶׁל לוּלוּ! תַּקְּנִי אֶת הַטָּעוּת הַמַּצְחִיקָה שֶׁלָּהּ!',
      strategyLine: teach.gentleGuide,
      celebrationText: teach.correctReply,
      voiceQuestionKey: `teach-q-${w.id}`,
      voiceWinKey: `teach-win-${w.id}`,
      scene3d: getWorldScene3D(w.id, '', 'mul'),
      choices: [],
      teachOptions: teach.options.map((o) => ({ label: o.text, isCorrect: o.isCorrect })),
      teachGuide: teach.gentleGuide,
    });
  }
}

export const ENDLESS_START_INDEX = HANDCRAFTED_STAGES.length;
CHAPTER_JUMPS.push({
  label: 'גָּלַקְסְיָה אֵינְסוֹפִית',
  emoji: '🌌',
  startIndex: ENDLESS_START_INDEX,
  color: '#6C5CE7',
});

export function getStageAt(index: number): JourneyStage {
  const safeIdx = Math.max(0, index);
  if (safeIdx < HANDCRAFTED_STAGES.length) {
    return HANDCRAFTED_STAGES[safeIdx];
  }

  // Infinite Escalating 3D Galaxy Stages (Level 2 -> 3 -> 4 -> 5+!)
  const endlessRound = safeIdx - HANDCRAFTED_STAGES.length;
  const level = Math.min(5, 2 + Math.floor(endlessRound / 5));
  const tables = level >= 4 ? [3, 4, 5, 6, 7, 8, 9, 10] : [2, 3, 4, 5, 6, 7, 8, 9];
  const gen = generateProgressiveChallenge(endlessRound, level, tables, 'both');

  if (gen.kind === 'teach-lulu-inline' && gen.luluOptions) {
    return {
      index: safeIdx,
      id: gen.id,
      worldId: 'world-endless',
      worldName: `גָּלַקְסְיָה אֵינְסוֹפִית · רָמָה ${level}`,
      worldEmoji: '🐣',
      accentColor: '#E08E00',
      mode: 'teach-lulu',
      op: gen.op,
      a: gen.a,
      b: gen.b,
      answer: gen.answer,
      equationDisplay: gen.equationDisplay,
      questionText: gen.luluStatement || gen.prompt,
      contextCaption: '🐣 לוּלוּ מְבֻלְבֶּלֶת בֶּחָלָל! עִזְרִי לָהּ לְהָבִין!',
      strategyLine: gen.luluGuide || gen.strategyHint,
      celebrationText: gen.luluSuccess || 'כָּל הַכָּבוֹד מוֹרָה אַלּוּפָה!',
      voiceWinKey: `praise-${endlessRound % 6}`,
      scene3d: 'space-rockets',
      choices: [],
      teachOptions: gen.luluOptions,
      teachGuide: gen.luluGuide,
    };
  }

  const scene3d: Scene3DKind =
    gen.kind === 'frog-missing-leap'
      ? 'frog-stones'
      : gen.kind === 'smart-split'
        ? 'split-blocks'
        : gen.kind === 'mystery-pods' || gen.kind === 'missing-factor'
          ? 'mystery-pods'
          : endlessRound % 3 === 0
            ? 'solar-station'
            : endlessRound % 3 === 1
              ? 'ocean-pearls'
              : 'castle-gems';

  return {
    index: safeIdx,
    id: gen.id,
    worldId: 'world-endless',
    worldName: `גָּלַקְסְיָה אֵינְסוֹפִית · רָמָה ${level}`,
    worldEmoji: '🌌',
    accentColor: '#6C5CE7',
    mode: 'question',
    op: gen.op,
    a: gen.a,
    b: gen.b,
    answer: gen.answer,
    equationDisplay: gen.equationDisplay,
    questionText: gen.prompt,
    contextCaption:
      gen.kind === 'frog-missing-leap'
        ? `🐸 הַצְּפַרְדֵּעַ קוֹפֶצֶת בְּדִלּוּגִים שֶׁל +${gen.b} — מִצְאִי אֶת הָאֶבֶן הַחֲסֵרָה!`
        : gen.kind === 'smart-split'
          ? '🧩 פֵּרוּק חָכָם: מְחַבְּרִים בְּלוֹק יָרֹק קַל עִם בְּלוֹק זָהֹב קָטָן!'
          : gen.kind === 'missing-factor'
            ? '🔑 חִידַת הַמַּפְתֵּחַ: הוֹפְכִים אֶת הַתַּרְגִּיל כְּדֵי לִמְצֹא אֶת הַמִּסְפָּר הֶחָסֵר!'
            : '🚀 תָּאִים תְּלַת-מְמַדִּיִּים סְגוּרִים — חַשְּׁבִי בְּטֶכְנִיקָה בְּלִי לִסְפֹּר 1-2-3!',
    strategyLine: gen.strategyHint,
    celebrationText: `אַלּוּפָה! ${gen.equationDisplay.replace('?', String(gen.answer))} 🌟`,
    voiceWinKey: `praise-${endlessRound % 6}`,
    scene3d,
    frogHiddenIndex: gen.frogHiddenIndex,
    splitAnchorA: gen.splitAnchorA,
    choices: gen.choices,
    ...makeTwin(gen.op, gen.a, gen.b, gen.answer),
  };
}
