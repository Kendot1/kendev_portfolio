export const RANKED_SECONDS = 30;
export const RANKED_WORDS = 120;
export const MAX_WORD_LENGTH = 24;
export const CHALLENGE_TTL = 600;
export const CHALLENGE_PREFIX = "portfolio:typing:chal:";
export const ALL_TIME_BOARD = "portfolio:typing:lb:alltime";
export const WEEK_BOARD_PREFIX = "portfolio:typing:lb:week:";

export type LeaderboardEntry = {
  id: string;
  nickname: string;
  wpm: number;
  accuracy: number;
  timestamp: number;
};

// The last entry is the active word. Only preceding entries have a typed space.
export function scoreTyping(target: string[], typed: string[], elapsedMs: number) {
  let correct = 0, incorrect = 0, extra = 0, missed = 0, correctWords = 0;
  for (let i = 0; i < Math.min(target.length, typed.length); i++) {
    const word = typed[i];
    const expected = target[i];
    for (let j = 0; j < Math.min(word.length, expected.length); j++) {
      if (word[j] === expected[j]) correct++;
      else incorrect++;
    }
    extra += Math.max(0, word.length - expected.length);
    if (i < typed.length - 1) {
      correct++;
      missed += Math.max(0, expected.length - word.length);
    }
    if (word === expected) correctWords++;
  }
  const total = correct + incorrect + extra;
  const rate = elapsedMs > 0 ? 12_000 / elapsedMs : 0;
  return {
    wpm: Math.round(correct * rate), rawWpm: Math.round(total * rate),
    accuracy: total ? Math.round(correct / total * 100) : 0,
    correct, incorrect, extra, missed, correctWords,
  };
}
