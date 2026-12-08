// VoiceCheck keyword spotting - same rules as keywords.py (Python)
// register / repeat / cancel / help, small mishearings allowed.
(function (root) {
  const KEYWORDS = { register: "Register", repeat: "Repeat", cancel: "Cancel", help: "Help" };
  const SIMILARITY = 0.8;
  const NEGATIONS = ["dont", "not", "no", "never"];
  const QUESTION_WORDS = ["how", "what", "where", "why"];

  function splitWords(text) {
    return (text.toLowerCase().replace(/['’]/g, "").match(/[a-z]+/g)) || [];
  }

  // Same as Python's difflib.SequenceMatcher(None, a, b).ratio() for short words
  function matches(a, b) {
    let best = [0, 0, 0];
    for (let i = 0; i < a.length; i++)
      for (let j = 0; j < b.length; j++) {
        let k = 0;
        while (i + k < a.length && j + k < b.length && a[i + k] === b[j + k]) k++;
        if (k > best[2]) best = [i, j, k];
      }
    const [i, j, k] = best;
    if (!k) return 0;
    return k + matches(a.slice(0, i), b.slice(0, j)) + matches(a.slice(i + k), b.slice(j + k));
  }
  const ratio = (a, b) => (2 * matches(a, b)) / (a.length + b.length);

  function matchKeyword(word) {
    if (word.length < 3) return null;
    for (const kw in KEYWORDS) {
      if (word === kw || word.startsWith(kw)) return KEYWORDS[kw];
      if (ratio(word, kw) >= SIMILARITY) return KEYWORDS[kw];
    }
    return null;
  }

  // Returns {command, found, why}. command is null when no keyword was found.
  function spotKeywords(text) {
    const words = splitWords(text);
    const found = words.map(w => [w, matchKeyword(w)]).filter(([, c]) => c);
    const commands = [...new Set(found.map(([, c]) => c))];
    const neg = words.filter(w => NEGATIONS.includes(w)).sort()[0];
    const list = found.map(([w]) => w).join(", ");

    if (commands.includes("Register") && neg)
      return { command: "Cancel", found, why: "keyword + negation: " + list + ", " + neg };
    if (commands.length && neg)
      return { command: "Unknown", found, why: "keyword + negation: " + list + ", " + neg };
    if (commands.length && QUESTION_WORDS.includes(words[0]))
      return { command: "Help", found, why: "question about: " + list };
    if (commands.length === 1) return { command: commands[0], found, why: "keyword: " + list };
    if (commands.length > 1) return { command: "Unknown", found, why: "more than one keyword: " + list };
    return { command: null, found, why: "no keyword" };
  }

  const api = { spotKeywords, splitWords, ratio };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.VCKeywords = api;
})(this);
