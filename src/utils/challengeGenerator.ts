export type ChallengeKind =
  | 'visual-groups'     // Tier 1: full visual groups
  | 'mystery-pods'      // Tier 2: closed pods labeled "×b" (stops 1-by-1 counting!)
  | 'frog-missing-leap' // Tier 2-3: skip-counting number line with missing jump(s)
  | 'missing-factor'    // Tier 3: ? × b = c  or  c ÷ ? = b (deep conceptual mastery!)
  | 'smart-split'       // Tier 3-4: break-apart anchor (e.g. 6×7 = (5×7) + ?)
  | 'mental-master'     // Tier 4+: clean mental math × and ÷ without dots
  | 'teach-lulu-inline';// Woven every 5th round: catch Lulu's cute mistake!

export interface GeneratedChallenge {
  id: string;
  tier: number; // 1, 2, 3, 4+
  kind: ChallengeKind;
  op: 'mul' | 'div';
  a: number;
  b: number;
  answer: number;
  prompt: string;
  equationDisplay: string;
  emoji: string;
  containerEmoji: string;
  // For frog-missing-leap
  frogStep?: number;
  frogTotalSteps?: number;
  frogHiddenIndex?: number;
  // For smart-split
  splitAnchorA?: number;
  splitAnchorVal?: number;
  splitExtraA?: number;
  // For teach-lulu-inline
  luluStatement?: string;
  luluOptions?: { label: string; isCorrect: boolean }[];
  luluSuccess?: string;
  luluGuide?: string;
  choices: number[];
  strategyHint: string;
}

const THEMES = [
  { emoji: '⭐', container: '🚀', name: 'חֲלָלִיּוֹת' },
  { emoji: '💎', container: '🛸', name: 'חַלָּלִיּוֹת חַיְזָרִים' },
  { emoji: '🍓', container: '🧺', name: 'סַלְסִלּוֹת' },
  { emoji: '🐯', container: '🔥', name: 'עִגּוּלֵי אֵשׁ' },
  { emoji: '🦋', container: '☁️', name: 'עֲנָנִים' },
  { emoji: '🐚', container: '🐙', name: 'תְּמָנוּנִים' },
  { emoji: '🧁', container: '🏰', name: 'מִגְדָּלִים' },
];

function buildChoices(answer: number, step: number): number[] {
  const set = new Set<number>([answer]);
  const offsets = [step, -step, 1, -1, 2, -2, step * 2, -step * 2];
  let guard = 0;
  while (set.size < 4 && guard < 40) {
    guard++;
    const off = offsets[Math.floor(Math.random() * offsets.length)];
    const cand = answer + off;
    if (cand > 0 && cand !== answer) set.add(cand);
  }
  while (set.size < 4) {
    set.add(answer + set.size + 1);
  }
  return Array.from(set).sort((x, y) => x - y);
}

export function generateProgressiveChallenge(
  roundIndex: number,
  level: number,
  allowedTables: number[],
  opMode: 'both' | 'mul' | 'div'
): GeneratedChallenge {
  const tables = allowedTables.length > 0 ? allowedTables : [2, 3, 4, 5];
  const theme = THEMES[roundIndex % THEMES.length];

  // Every 5th round, weave in an automatic "Teach Lulu!" understanding check right into the flow!
  if (roundIndex > 0 && roundIndex % 5 === 0) {
    const t = tables[Math.floor(Math.random() * tables.length)];
    const other = 3 + Math.floor(Math.random() * 5);
    const prod = t * other;
    const isAddVsMul = roundIndex % 10 === 5;

    if (isAddVsMul) {
      return {
        id: `gen-${roundIndex}-${Date.now()}`,
        tier: level,
        kind: 'teach-lulu-inline',
        op: 'mul',
        a: other,
        b: t,
        answer: prod,
        prompt: '🐣 לוּלוּ מְבֻלְבֶּלֶת — תַּקְּנִי אוֹתָהּ!',
        equationDisplay: `${other} × ${t}`,
        emoji: theme.emoji,
        containerEmoji: theme.container,
        luluStatement: `יֵשׁ ${other} ${theme.name}, וּבְכָל אַחַת ${t} ${theme.emoji}. חָשַׁבְתִּי שֶׁזֶּה ${other} + ${t} = ${other + t}... צָדַקְתִּי?`,
        luluOptions: [
          { label: `לֹא לוּלוּ! אֵלֶּה קְבוּצוֹת שָׁווֹת: ${other} × ${t} = ${prod}! 😄`, isCorrect: true },
          { label: `כֵּן לוּלוּ, מְחַבְּרִים ${other} + ${t} = ${other + t}`, isCorrect: false },
        ],
        luluSuccess: `אַה!! תּוֹדָה מוֹרָה אַלּוּפָה! כְּשֶׁכָּל הַקְּבוּצוֹת שָׁווֹת עוֹשִׂים כֶּפֶל: ${other} × ${t} = ${prod}! 💖`,
        luluGuide: `יֵשׁ ${other} קְבוּצוֹת עִם ${t} בְּכָל אַחַת — לָכֵן זֶה ${other} פְּעָמִים ${t}, שֶׁזֶּה ${prod}!`,
        choices: [prod],
        strategyHint: `${other} קְבוּצוֹת שָׁווֹת שֶׁל ${t} זֶה כֶּפֶל!`,
      };
    } else {
      const badShare1 = other + 1;
      const badShare2 = Math.max(1, other - 1);
      return {
        id: `gen-${roundIndex}-${Date.now()}`,
        tier: level,
        kind: 'teach-lulu-inline',
        op: 'div',
        a: prod,
        b: t,
        answer: other,
        prompt: '🐣 לוּלוּ מְבֻלְבֶּלֶת — תַּקְּנִי אוֹתָהּ!',
        equationDisplay: `${prod} ÷ ${t}`,
        emoji: theme.emoji,
        containerEmoji: theme.container,
        luluStatement: `חִלַּקְתִּי ${prod} ${theme.emoji} לְ-${t} חֲבֵרִים: לָרִאשׁוֹן נָתַתִּי ${badShare1} וְלַשֵּׁנִי ${badShare2}. זֶה חִלּוּק בְּשָׁוֶה?`,
        luluOptions: [
          { label: `לֹא! בְּחִלּוּק בְּשָׁוֶה כָּל אֶחָד מְקַבֵּל ${other}! (${prod} ÷ ${t} = ${other})`, isCorrect: true },
          { label: 'כֵּן, לֹא מְשַׁנֶּה כַּמָּה כָּל אֶחָד מְקַבֵּל', isCorrect: false },
        ],
        luluSuccess: `צוֹדֶקֶת בְּ-100%! בְּחִלּוּק כֻּלָּם מְקַבְּלִים אוֹתָהּ כַּמּוּת בְּדִיּוּק: ${other}! 🌟`,
        luluGuide: `חִלּוּק הוֹגֵן אוֹמֵר שֶׁלְּכֻלָּם יֵשׁ בְּדִיּוּק אוֹתָהּ כַּמּוּת: ${other} × ${t} = ${prod}!`,
        choices: [other],
        strategyHint: `חִלּוּק בְּשָׁוֶה = אוֹתָהּ כַּמּוּת לְכָל אֶחָד!`,
      };
    }
  }

  // Pick table & multiplier scaled to level
  const maxFactor = level >= 4 ? 12 : level >= 3 ? 10 : level >= 2 ? 9 : 6;
  const minFactor = level >= 3 ? 3 : 2;
  const b = tables[Math.floor(Math.random() * tables.length)];
  const aFactor = minFactor + Math.floor(Math.random() * (maxFactor - minFactor + 1));
  const prod = aFactor * b;

  const op: 'mul' | 'div' =
    opMode === 'both' ? (Math.random() < 0.5 ? 'mul' : 'div') : opMode;

  // Choose progressive challenge mechanic based on Level!
  let kind: ChallengeKind = 'visual-groups';
  if (level === 1) {
    kind = roundIndex % 3 === 2 ? 'frog-missing-leap' : 'visual-groups';
  } else if (level === 2) {
    const pool: ChallengeKind[] = ['mystery-pods', 'frog-missing-leap', 'mystery-pods'];
    kind = pool[roundIndex % pool.length];
  } else if (level === 3) {
    const pool: ChallengeKind[] = ['missing-factor', 'frog-missing-leap', 'smart-split', 'mystery-pods'];
    kind = pool[roundIndex % pool.length];
  } else {
    const pool: ChallengeKind[] = ['mental-master', 'missing-factor', 'smart-split', 'frog-missing-leap'];
    kind = pool[roundIndex % pool.length];
  }

  // 1. Frog Missing-Leap challenge (MUST skip-count with hidden intermediate steps!)
  if (kind === 'frog-missing-leap') {
    const totalSteps = Math.min(Math.max(4, aFactor), 7);
    const hiddenIdx = Math.min(totalSteps, Math.max(2, totalSteps - (level >= 3 ? 0 : 1)));
    const ans = hiddenIdx * b;
    return {
      id: `gen-${roundIndex}-${Date.now()}`,
      tier: level,
      kind: 'frog-missing-leap',
      op: 'mul',
      a: hiddenIdx,
      b,
      answer: ans,
      prompt: `🐸 הַצְּפַרְדֵּעַ קוֹפֶצֶת בְּדִלּוּגִים שֶׁל +${b}! אֵיזֶה מִסְפָּר חָסֵר בַּקְּפִיצָה הַזֹּאת?`,
      equationDisplay: `${hiddenIdx} × ${b} = ?`,
      emoji: theme.emoji,
      containerEmoji: '🐸',
      frogStep: b,
      frogTotalSteps: totalSteps,
      frogHiddenIndex: hiddenIdx,
      choices: buildChoices(ans, b),
      strategyHint: `הוֹסִיפִי +${b} לַמִּסְפָּר שֶׁלִּפְנֵי הַקְּפִיצָה: ${(hiddenIdx - 1) * b} + ${b} = ${ans}!`,
    };
  }

  // 2. Smart Split challenge (Break-Apart strategy: e.g. 6 × 7 = (5 × 7) + ?)
  if (kind === 'smart-split' && op === 'mul' && aFactor >= 6) {
    const anchorA = 5;
    const extraA = aFactor - anchorA;
    const anchorVal = anchorA * b;
    const extraVal = extraA * b;
    return {
      id: `gen-${roundIndex}-${Date.now()}`,
      tier: level,
      kind: 'smart-split',
      op: 'mul',
      a: aFactor,
      b,
      answer: prod,
      prompt: `🧩 פֵּרוּק חָכָם! אִם ${anchorA} × ${b} = ${anchorVal}, אָז כַּמָּה זֶה ${aFactor} × ${b}?`,
      equationDisplay: `${aFactor} × ${b} = ${anchorVal} + ${extraVal} = ?`,
      emoji: theme.emoji,
      containerEmoji: theme.container,
      splitAnchorA: anchorA,
      splitAnchorVal: anchorVal,
      splitExtraA: extraA,
      choices: buildChoices(prod, b),
      strategyHint: `כְּבָר יֵשׁ ${anchorVal} (מִ-${anchorA}×${b}), מוֹסִיפִים עוֹד ${extraVal} (${extraA}×${b}) ← ${prod}!`,
    };
  }

  // 3. Missing Factor / Lock & Key (? × b = prod  OR  prod ÷ ? = aFactor)
  if (kind === 'missing-factor') {
    if (op === 'mul') {
      return {
        id: `gen-${roundIndex}-${Date.now()}`,
        tier: level,
        kind: 'missing-factor',
        op: 'mul',
        a: aFactor,
        b,
        answer: aFactor,
        prompt: `🔑 מִצְאִי אֶת הַמִּסְפָּר הַמִּסְתַּתֵּר! כַּמָּה קְבוּצוֹת שֶׁל ${b} נוֹתְנוֹת ${prod}?`,
        equationDisplay: `? × ${b} = ${prod}`,
        emoji: theme.emoji,
        containerEmoji: '🔑',
        choices: buildChoices(aFactor, 1),
        strategyHint: `אֵיזֶה מִסְפָּר כָּפוּל ${b} שָׁוֶה ${prod}? בְּדִיּוּק ${prod} ÷ ${b} = ${aFactor}!`,
      };
    } else {
      return {
        id: `gen-${roundIndex}-${Date.now()}`,
        tier: level,
        kind: 'missing-factor',
        op: 'div',
        a: prod,
        b: aFactor,
        answer: b,
        prompt: `🔑 חִידַת הַמַּפְתֵּחַ! לְכַמָּה חֲבֵרִים חִלַּקְנוּ ${prod} אִם כָּל אֶחָד קִבֵּל ${aFactor}?`,
        equationDisplay: `${prod} ÷ ? = ${aFactor}`,
        emoji: theme.emoji,
        containerEmoji: '🔑',
        choices: buildChoices(b, 1),
        strategyHint: `שׁוֹאֲלִים בְּכֶפֶל הָפוּךְ: ${aFactor} כָּפוּל כַּמָּה שָׁוֶה ${prod}? ${b}!`,
      };
    }
  }

  // 4. Visual Groups (Tier 1) | Mystery Closed Pods (Tier 2 — stops 1-by-1 counting!) | Mental Master (Tier 4+)
  if (op === 'mul') {
    return {
      id: `gen-${roundIndex}-${Date.now()}`,
      tier: level,
      kind: kind === 'smart-split' ? 'mystery-pods' : kind,
      op: 'mul',
      a: aFactor,
      b,
      answer: prod,
      prompt:
        kind === 'mental-master'
          ? `⚡ אֶתְגַּר אַלּוּפוֹת בָּרֹאשׁ! כַּמָּה זֶה ${aFactor} × ${b}?`
          : `יֵשׁ ${aFactor} ${theme.name}, וּבְכָל אַחַת ${b} ${theme.emoji}. כַּמָּה יֵשׁ בַּסַּךְ הַכֹּל?`,
      equationDisplay: `${aFactor} × ${b} = ?`,
      emoji: theme.emoji,
      containerEmoji: theme.container,
      choices: buildChoices(prod, b),
      strategyHint:
        b === 4
          ? `טְרִיק לוּחַ 4: מַכְפִּילִים ${aFactor} לְ-${aFactor * 2} וְשׁוּב לְ-${prod}!`
          : b === 9
            ? `טְרִיק לוּחַ 9: 10×${aFactor} זֶה ${aFactor * 10}, פָּחוֹת ${aFactor} זֶה ${prod}!`
            : `קִפְצִי בְּדִלּוּגִים שֶׁל ${b} — ${aFactor} פְּעָמִים!`,
    };
  } else {
    return {
      id: `gen-${roundIndex}-${Date.now()}`,
      tier: level,
      kind: kind === 'smart-split' ? 'mystery-pods' : kind,
      op: 'div',
      a: prod,
      b,
      answer: aFactor,
      prompt:
        kind === 'mental-master'
          ? `⚡ אֶתְגַּר חִלּוּק בָּרֹאשׁ! כַּמָּה זֶה ${prod} ÷ ${b}?`
          : `מְחַלְּקִים ${prod} ${theme.emoji} בְּשָׁוֶה לְ-${b} ${theme.name}. כַּמָּה בְּכָל אַחַת?`,
      equationDisplay: `${prod} ÷ ${b} = ?`,
      emoji: theme.emoji,
      containerEmoji: theme.container,
      choices: buildChoices(aFactor, 1),
      strategyHint: `הִפְכִי לְכֶפֶל! אֵיזֶה מִסְפָּר כָּפוּל ${b} שָׁוֶה ${prod}? ${aFactor}!`,
    };
  }
}
