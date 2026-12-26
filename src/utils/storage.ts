export type MonsterPalette = 'orange' | 'mint' | 'berry' | 'sky';
export type MonsterAccessory = 'crown' | 'bow' | 'astronaut' | 'unicorn' | 'shades' | 'tophat';

export interface PlayerProgress {
  solvedFlaps: string[];
  stars: number;
  stickers: string[];
  masteredFacts: string[]; // e.g. "3x4"
  mulSolvedCount: number;
  divSolvedCount: number;
  arcadePoppedCount: number;
  labSharedCount: number;
  // Quiet understanding analytics for parents (never stressful for child!)
  firstTryCount: number;
  assistedCount: number;
  twinChecksPassed: number;
  teachLuluSolved: string[]; // worldIds where she caught Lulu's mistake!
  builderChallengesSolved: number;
  soundOn: boolean;
  voiceOn: boolean;
  monsterColor: MonsterPalette;
  monsterAccessory: MonsterAccessory;
  unlockedAccessories: MonsterAccessory[];
  foundEasterEggs: string[];
  surprisesOpened: number;
}

const STORAGE_KEY = 'kefel_magic_progress_v2';

export const DEFAULT_PROGRESS: PlayerProgress = {
  solvedFlaps: [],
  stars: 0,
  stickers: [],
  masteredFacts: [],
  mulSolvedCount: 0,
  divSolvedCount: 0,
  arcadePoppedCount: 0,
  labSharedCount: 0,
  firstTryCount: 0,
  assistedCount: 0,
  twinChecksPassed: 0,
  teachLuluSolved: [],
  builderChallengesSolved: 0,
  soundOn: true,
  voiceOn: true,
  monsterColor: 'orange',
  monsterAccessory: 'crown',
  unlockedAccessories: ['crown'],
  foundEasterEggs: [],
  surprisesOpened: 0,
};

export function loadProgress(): PlayerProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<PlayerProgress>;
    return { ...DEFAULT_PROGRESS, ...parsed };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function saveProgress(p: PlayerProgress) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(p));
  } catch {
    // Ignore storage quota errors in sandboxed iframes
  }
}
