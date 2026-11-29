export const WORD_BANK = [
  "the", "be", "of", "and", "a", "to", "in", "he", "have", "it",
  "that", "for", "they", "with", "as", "not", "on", "she", "at", "by",
  "this", "we", "you", "do", "but", "from", "or", "which", "one", "would",
  "all", "will", "there", "say", "who", "make", "when", "can", "more", "if",
  "no", "out", "other", "so", "what", "time", "up", "go", "about", "than",
  "into", "could", "state", "only", "new", "year", "some", "take", "come", "these",
  "know", "see", "use", "get", "like", "then", "first", "any", "work", "now",
  "may", "such", "give", "over", "think", "most", "even", "find", "day", "also",
  "after", "way", "many", "must", "look", "before", "great", "back", "through", "long",
  "where", "much", "should", "well", "people", "down", "own", "just", "because", "good",
  "each", "those", "feel", "seem", "how", "high", "too", "place", "little", "world",
  "very", "still", "nation", "hand", "old", "life", "tell", "write", "become", "here",
  "show", "house", "both", "between", "need", "mean", "call", "develop", "under", "last",
  "right", "move", "thing", "general", "school", "never", "same", "another", "begin", "while",
  "number", "part", "turn", "real", "leave", "might", "want", "point", "form", "off",
  "child", "few", "small", "since", "against", "ask", "late", "home", "interest", "large",
  "person", "end", "open", "public", "follow", "during", "present", "without", "again", "hold",
  "govern", "around", "possible", "head", "consider", "word", "program", "problem", "however", "lead",
  "system", "set", "order", "eye", "plan", "run", "keep", "face", "fact", "group",
  "play", "stand", "increase", "early", "course", "change", "help", "line", "code", "build",
  "craft", "design", "focus", "clean", "light", "speed", "test", "drive", "stack", "react",
];

export function getRandomWords(count: number = 50): string[] {
  const words: string[] = [];
  for (let i = 0; i < count; i++) {
    const randomIndex = Math.floor(Math.random() * WORD_BANK.length);
    words.push(WORD_BANK[randomIndex]);
  }
  return words;
}

export function getIsoWeekKey(date = new Date()): string {
  const target = new Date(date.valueOf());
  const dayNr = (date.getUTCDay() + 6) % 7;
  target.setUTCDate(target.getUTCDate() - dayNr + 3);
  const firstThursday = target.valueOf();
  target.setUTCMonth(0, 1);
  if (target.getUTCDay() !== 4) {
    target.setUTCMonth(0, 1 + ((4 - target.getUTCDay()) + 7) % 7);
  }
  const weekNumber = 1 + Math.ceil((firstThursday - target.valueOf()) / 604800000);
  return `${target.getUTCFullYear()}-W${String(weekNumber).padStart(2, "0")}`;
}
