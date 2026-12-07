export interface ScriptAnalysis {
  detectedLanguage: 'English' | 'Hindi';
  hasUnsupportedScript: boolean;
  unsupportedMessage?: string;
  isMixed: boolean;
  isHinglish: boolean;
  hinglishHint?: string;
  charCount: number;
  approxTokens: number;
  devanagariPct: number;
  latinPct: number;
  unsupportedPct: number;
}

// Common Hinglish stopwords
const HINGLISH_PATTERNS = [
  /\b(kaha|bolte|karega|karegi|karna|hoga|hogi|hain|nahi|nahin|bhi|aur|lekin|magar|sarkar|desh|liye|wala|wali|wale|baat|hum|aap|unhone|unka|unki|mera|meri|sabse|bohot|bahut)\b/i,
];

export function analyzeScript(text: string): ScriptAnalysis {
  const clean = text.trim();
  const charCount = clean.length;

  if (charCount === 0) {
    return {
      detectedLanguage: 'English',
      hasUnsupportedScript: false,
      isMixed: false,
      isHinglish: false,
      charCount: 0,
      approxTokens: 0,
      devanagariPct: 0,
      latinPct: 0,
      unsupportedPct: 0,
    };
  }

  let devanagariCount = 0;
  let latinCount = 0;
  let unsupportedCount = 0;
  let totalLetters = 0;

  for (let i = 0; i < clean.length; i++) {
    const code = clean.charCodeAt(i);

    // Devanagari: U+0900 to U+097F
    if (code >= 0x0900 && code <= 0x097f) {
      devanagariCount++;
      totalLetters++;
    }
    // Latin: A-Z, a-z
    else if ((code >= 65 && code <= 90) || (code >= 97 && code <= 122)) {
      latinCount++;
      totalLetters++;
    }
    // Bengali: U+0980 to U+09FF
    // Tamil: U+0B80 to U+0BFF
    // Telugu: U+0C00 to U+0C7F
    else if (
      (code >= 0x0980 && code <= 0x09ff) ||
      (code >= 0x0b80 && code <= 0x0bff) ||
      (code >= 0x0c00 && code <= 0x0c7f)
    ) {
      unsupportedCount++;
      totalLetters++;
    }
  }

  const effectiveTotal = totalLetters || 1;
  const devanagariPct = (devanagariCount / effectiveTotal) * 100;
  const latinPct = (latinCount / effectiveTotal) * 100;
  const unsupportedPct = (unsupportedCount / effectiveTotal) * 100;

  // Rule: If >20% of letters are Bengali, Tamil or Telugu -> block
  const hasUnsupportedScript = unsupportedPct > 20;
  const unsupportedMessage = hasUnsupportedScript
    ? 'VARTA currently supports English and Hindi. Support for other Indian languages is planned.'
    : undefined;

  // Language auto-detect
  const detectedLanguage: 'English' | 'Hindi' = devanagariPct > 35 ? 'Hindi' : 'English';

  // Mixed-script check: substantial presence of both Devanagari and Latin
  const isMixed = devanagariPct >= 15 && latinPct >= 15;

  // Hinglish check: predominantly Latin script with Hinglish markers
  let isHinglish = false;
  if (latinPct > 60 && devanagariPct < 10) {
    let matches = 0;
    for (const pattern of HINGLISH_PATTERNS) {
      if (pattern.test(clean)) matches++;
    }
    isHinglish = matches >= 1;
  }

  // Token approximation (~4 chars/token in English, ~2.5 in Devanagari)
  const approxTokens = Math.ceil(
    detectedLanguage === 'Hindi' ? charCount / 2.5 : charCount / 4
  );

  return {
    detectedLanguage,
    hasUnsupportedScript,
    unsupportedMessage,
    isMixed,
    isHinglish,
    hinglishHint: isHinglish ? 'Hindi works best in Devanagari script.' : undefined,
    charCount,
    approxTokens,
    devanagariPct,
    latinPct,
    unsupportedPct,
  };
}
