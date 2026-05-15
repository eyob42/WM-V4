/**
 * Wudase Maryam V4 — Ge'ez String Similarity
 * Used SERVER-SIDE ONLY in the exam evaluation API.
 * Never trust the client to grade themselves.
 */

/**
 * Normalize Ge'ez text for comparison:
 * - Strip all punctuation (፡ ። ፣ ፤ commas periods etc.)
 * - Collapse whitespace
 * - Trim
 */
function normalize(str) {
  return str
    .replace(/[፡።፣፤፥፦፧፨،,.\-–—;:!?'"()[\]{}]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Levenshtein distance between two strings.
 * O(m*n) — fine for stanza-length texts.
 */
function levenshtein(a, b) {
  const m = a.length;
  const n = b.length;
  const dp = Array.from({ length: m + 1 }, (_, i) => [i]);
  for (let j = 0; j <= n; j++) dp[0][j] = j;

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost
      );
    }
  }
  return dp[m][n];
}

/**
 * Calculate similarity score 0–100.
 * Operates on NORMALIZED Ge'ez text (target = description field).
 */
export function calculateSimilarity(userInput, targetGeez) {
  const s1 = normalize(userInput);
  const s2 = normalize(targetGeez);

  if (!s1 && !s2) return 100;
  if (!s1 || !s2) return 0;
  if (s1 === s2)  return 100;

  const dist   = levenshtein(s1, s2);
  const maxLen = Math.max(s1.length, s2.length);
  return Math.round(((maxLen - dist) / maxLen) * 100);
}

/**
 * Find which phrases the user got wrong.
 * Splits both strings by natural phrase boundary characters.
 * Returns array of { wrong, correct } objects.
 */
export function findWrongPhrases(userInput, targetGeez) {
  const splitPhrases = (str) =>
    str
      .split(/[።፡]/)
      .map(p => p.trim())
      .filter(p => p.length > 2);

  const userPhrases   = splitPhrases(normalize(userInput));
  const targetPhrases = splitPhrases(normalize(targetGeez));

  const wrongs = [];
  const maxLen = Math.max(userPhrases.length, targetPhrases.length);

  for (let i = 0; i < maxLen; i++) {
    const up = userPhrases[i]   || '(missing)';
    const tp = targetPhrases[i] || '(extra)';
    if (up !== tp) {
      // Only flag if similarity < 80% at phrase level
      const phraseSim = calculateSimilarity(up, tp);
      if (phraseSim < 80) {
        wrongs.push({ wrong: up, correct: tp, index: i });
      }
    }
  }

  return wrongs;
}
